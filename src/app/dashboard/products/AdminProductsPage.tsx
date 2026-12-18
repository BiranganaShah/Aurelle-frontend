import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { AlertTriangle, CheckCircle2, Eye, EyeOff, ExternalLink, LayoutGrid, List, Package, Pencil, Percent, Plus, Search, Trash2, XCircle } from "lucide-react";
import { useAdminProducts, useCategories } from "../../../hook/api/useAdmin";
import { adminService } from "../../../services/adminService";
import { Pagination, StatCard, StatGrid } from "../../../components/admin/kit";
import { Card, PageTitle, buttonClass, ghostButtonClass, inputClass } from "../../../components/admin/ui";
import BulkDiscountModal from "../../../components/admin/BulkDiscountModal";
import { formatMoney } from "../../../utils/format";
import type { IAdminProduct } from "../../../types/admin";
import { CreateProduct, EditProduct } from "./ProductForms";
import DeleteProductModal from "./DeleteProductModal";

const LOW_STOCK = 5; // this many or fewer left = low stock
const PER_PAGE = 10;

const TABS = [
    { key: "all", label: "All" },
    { key: "visible", label: "Visible" },
    { key: "hidden", label: "Hidden" },
    { key: "out", label: "Out of stock" },
] as const;
type TabKey = (typeof TABS)[number]["key"];

const stockOf = (p: IAdminProduct) => (p.variants?.length ? p.variants.reduce((n, v) => n + v.stock_quantity, 0) : p.stock_quantity);
const onSale = (p: IAdminProduct) => p.discount_price != null && p.discount_price < p.price;
const percentOff = (p: IAdminProduct) => (onSale(p) ? Math.round((1 - (p.discount_price as number) / p.price) * 100) : 0);

const SORTS = [
    { key: "newest", label: "Newest first" },
    { key: "name", label: "Name A to Z" },
    { key: "price_low", label: "Price: low to high" },
    { key: "price_high", label: "Price: high to low" },
    { key: "stock_low", label: "Stock: lowest first" },
] as const;

// ---------- small parts ----------
const StockLabel = ({ stock }: { stock: number }) =>
    stock === 0 ? (
        <span className="inline-flex rounded-full bg-red-50 px-2.5 py-0.5 text-xs font-medium text-red-600">Out of stock</span>
    ) : stock <= LOW_STOCK ? (
        <span className="inline-flex rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-medium text-amber-700">Low stock</span>
    ) : null;

const StatusBadge = ({ product }: { product: IAdminProduct }) => (
    <span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${product.is_active ? "bg-green-50 text-green-700" : "bg-gray-100 text-gray-600"}`}>
        {product.is_active ? "Visible" : "Hidden"}
    </span>
);

const Price = ({ product }: { product: IAdminProduct }) =>
    onSale(product) ? (
        <>
            <span className="font-medium">{formatMoney(product.discount_price as number)}</span>{" "}
            <s className="text-xs text-[#766D66]">{formatMoney(product.price)}</s>
        </>
    ) : (
        <span className="font-medium">{formatMoney(product.price)}</span>
    );

interface RowActions {
    onEdit: (p: IAdminProduct) => void;
    onToggle: (p: IAdminProduct) => void;
    onDelete: (p: IAdminProduct) => void;
}

const iconButton = "rounded-md p-1.5 text-[#766D66] transition-colors hover:bg-black/5 hover:text-[#171515]";

const Actions = ({ product, onEdit, onToggle, onDelete }: RowActions & { product: IAdminProduct }) => (
    <div className="flex items-center justify-end gap-0.5">
        <Link to={`/product/${product._id}`} target="_blank" title="View in shop" aria-label="View in shop" className={iconButton}><ExternalLink size={16} /></Link>
        <button type="button" onClick={() => onEdit(product)} title="Edit" aria-label="Edit" className={iconButton}><Pencil size={16} /></button>
        <button type="button" onClick={() => onToggle(product)} title={product.is_active ? "Hide from shop" : "Show in shop"} aria-label={product.is_active ? "Hide from shop" : "Show in shop"} className={iconButton}>
            {product.is_active ? <EyeOff size={16} /> : <Eye size={16} />}
        </button>
        <button type="button" onClick={() => onDelete(product)} title="Delete" aria-label="Delete" className={`${iconButton} hover:text-red-600`}><Trash2 size={16} /></button>
    </div>
);

// ---------- the page ----------
const AdminProductsPage = () => {
    const qc = useQueryClient();
    const { data: products = [], isLoading, isError } = useAdminProducts({});
    const { data: categories = [] } = useCategories();

    const [view, setView] = useState<"table" | "grid">("table");
    const [tab, setTab] = useState<TabKey>("all");
    const [search, setSearch] = useState("");
    const [categoryId, setCategoryId] = useState("");
    const [minPrice, setMinPrice] = useState("");
    const [maxPrice, setMaxPrice] = useState("");
    const [stockFilter, setStockFilter] = useState<"" | "in" | "low" | "out">("");
    const [sort, setSort] = useState<(typeof SORTS)[number]["key"]>("newest");
    const [page, setPage] = useState(1);
    const [selected, setSelected] = useState<string[]>([]);

    const [adding, setAdding] = useState(false);
    const [bulk, setBulk] = useState(false);
    const [editId, setEditId] = useState<string | null>(null);
    const [deleting, setDeleting] = useState<IAdminProduct[] | null>(null);

    const editing = useMemo(() => products.find((p) => p._id === editId) ?? null, [products, editId]);

    // numbers on the cards and tabs always use all products
    const stats = useMemo(() => {
        const out = products.filter((p) => stockOf(p) === 0).length;
        const low = products.filter((p) => stockOf(p) > 0 && stockOf(p) <= LOW_STOCK).length;
        const visible = products.filter((p) => p.is_active).length;
        return { total: products.length, visible, hidden: products.length - visible, low, out };
    }, [products]);

    const filtered = useMemo(() => {
        const q = search.trim().toLowerCase();
        const min = minPrice === "" ? null : Number(minPrice);
        const max = maxPrice === "" ? null : Number(maxPrice);

        const list = products.filter((p) => {
            const stock = stockOf(p);
            const price = onSale(p) ? (p.discount_price as number) : p.price;

            if (tab === "visible" && !p.is_active) return false;
            if (tab === "hidden" && p.is_active) return false;
            if (tab === "out" && stock !== 0) return false;
            if (categoryId && p.category_id?._id !== categoryId) return false;
            if (min !== null && price < min) return false;
            if (max !== null && price > max) return false;
            if (stockFilter === "in" && stock === 0) return false;
            if (stockFilter === "low" && !(stock > 0 && stock <= LOW_STOCK)) return false;
            if (stockFilter === "out" && stock !== 0) return false;
            if (q) {
                const text = [p.name, p.sku, p.category_id?.name, ...(p.keywords ?? [])].join(" ").toLowerCase();
                if (!text.includes(q)) return false;
            }
            return true;
        });

        const priceOf = (p: IAdminProduct) => (onSale(p) ? (p.discount_price as number) : p.price);
        return [...list].sort((a, b) =>
            sort === "name" ? a.name.localeCompare(b.name)
            : sort === "price_low" ? priceOf(a) - priceOf(b)
            : sort === "price_high" ? priceOf(b) - priceOf(a)
            : sort === "stock_low" ? stockOf(a) - stockOf(b)
            : new Date(b.createdAt ?? 0).getTime() - new Date(a.createdAt ?? 0).getTime()
        );
    }, [products, tab, search, categoryId, minPrice, maxPrice, stockFilter, sort]);

    const totalPages = Math.max(1, Math.ceil(filtered.length / PER_PAGE));
    const currentPage = Math.min(page, totalPages);
    const start = (currentPage - 1) * PER_PAGE;
    const visible = filtered.slice(start, start + PER_PAGE);

    const filtersOn = Boolean(search || categoryId || minPrice || maxPrice || stockFilter || tab !== "all");
    const clearFilters = () => {
        setSearch(""); setCategoryId(""); setMinPrice(""); setMaxPrice(""); setStockFilter(""); setTab("all"); setPage(1);
    };

    // any change of a filter goes back to page 1
    const change = <T,>(setter: (v: T) => void) => (v: T) => { setter(v); setPage(1); };

    // ----- selecting rows -----
    const allOnPageSelected = visible.length > 0 && visible.every((p) => selected.includes(p._id));
    const toggleOne = (id: string) => setSelected((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));
    const togglePage = () =>
        setSelected((s) => (allOnPageSelected ? s.filter((id) => !visible.some((p) => p._id === id)) : [...new Set([...s, ...visible.map((p) => p._id)])]));
    const selectedProducts = products.filter((p) => selected.includes(p._id));

    // ----- hide / show (one or many) -----
    const refresh = () => ["admin", "products", "product"].forEach((key) => qc.invalidateQueries({ queryKey: [key] }));

    const setActive = async (list: IAdminProduct[], is_active: boolean) => {
        const results = await Promise.allSettled(list.map((p) => adminService.updateProduct(p._id, { is_active })));
        const failed = results.filter((r) => r.status === "rejected").length;
        const done = results.length - failed;

        refresh();
        if (done > 0) toast.success(`${done} product${done === 1 ? "" : "s"} ${is_active ? "shown in" : "hidden from"} the shop`);
        if (failed > 0) toast.error(`${failed} could not be updated`);
        setSelected([]);
    };

    const rowActions: RowActions = {
        onEdit: (p) => setEditId(p._id),
        onToggle: (p) => setActive([p], !p.is_active),
        onDelete: (p) => setDeleting([p]),
    };

    const cards = [
        { icon: Package, tone: "bg-violet-50 text-violet-600", title: "Total products", value: stats.total, note: "In your catalogue", onClick: () => { clearFilters(); } },
        { icon: CheckCircle2, tone: "bg-emerald-50 text-emerald-600", title: "Visible products", value: stats.visible, note: `${stats.hidden} hidden`, onClick: () => { clearFilters(); setTab("visible"); } },
        { icon: AlertTriangle, tone: "bg-amber-50 text-amber-600", title: "Low stock", value: stats.low, note: `${LOW_STOCK} or fewer left`, onClick: () => { clearFilters(); setStockFilter("low"); } },
        { icon: XCircle, tone: "bg-red-50 text-red-600", title: "Out of stock", value: stats.out, note: "Restock needed", onClick: () => { clearFilters(); setTab("out"); } },
    ];

    return (
        <div>
            <PageTitle
                title="Products"
                text="Manage your catalogue and stock. Prices are in US dollars ($)."
                action={
                    <div className="flex flex-wrap gap-2">
                        <button type="button" onClick={() => setBulk(true)} className={`${ghostButtonClass} flex items-center gap-2`}><Percent size={15} /> Bulk discount</button>
                        <button type="button" onClick={() => setAdding(true)} className={`${buttonClass} flex items-center gap-2`}><Plus size={16} /> Add product</button>
                    </div>
                }
            />

            {/* numbers */}
            <StatGrid>
                {cards.map((c) => <StatCard key={c.title} icon={c.icon} label={c.title} value={c.value} note={c.note} onClick={c.onClick} />)}
            </StatGrid>

            {/* tabs */}
            <div className="mb-3 flex flex-wrap gap-1 border-b border-[#E3D5CA]">
                {TABS.map((t) => {
                    const count = t.key === "all" ? stats.total : t.key === "visible" ? stats.visible : t.key === "hidden" ? stats.hidden : stats.out;
                    return (
                        <button
                            key={t.key}
                            type="button"
                            onClick={() => { setTab(t.key); setPage(1); }}
                            className={`-mb-px border-b-2 px-3 py-2 text-sm transition-colors ${tab === t.key ? "border-[#A8757B] font-medium text-[#171515]" : "border-transparent text-[#766D66] hover:text-[#171515]"}`}
                        >
                            {t.label} <span className="text-xs text-[#766D66]">({count})</span>
                        </button>
                    );
                })}
            </div>

            {/* filters */}
            <Card className="mb-4 p-3">
                <div className="flex flex-wrap items-center gap-2">
                    <div className="relative min-w-[200px] flex-1">
                        <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#766D66]" />
                        <input value={search} onChange={(e) => change(setSearch)(e.target.value)} placeholder="Search by name, SKU or keyword" aria-label="Search products" className={`${inputClass} pl-9`} />
                    </div>

                    <select value={categoryId} onChange={(e) => change(setCategoryId)(e.target.value)} aria-label="Category" className={`${inputClass} !w-auto`}>
                        <option value="">All categories</option>
                        {categories.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
                    </select>

                    <div className="flex items-center gap-1">
                        <input type="number" min="0" value={minPrice} onChange={(e) => change(setMinPrice)(e.target.value)} placeholder="Min $" aria-label="Minimum price" className={`${inputClass} !w-20`} />
                        <span className="text-[#766D66]">-</span>
                        <input type="number" min="0" value={maxPrice} onChange={(e) => change(setMaxPrice)(e.target.value)} placeholder="Max $" aria-label="Maximum price" className={`${inputClass} !w-20`} />
                    </div>

                    <select value={stockFilter} onChange={(e) => change(setStockFilter)(e.target.value as typeof stockFilter)} aria-label="Stock status" className={`${inputClass} !w-auto`}>
                        <option value="">Any stock</option>
                        <option value="in">In stock</option>
                        <option value="low">Low stock</option>
                        <option value="out">Out of stock</option>
                    </select>

                    <select value={sort} onChange={(e) => change(setSort)(e.target.value as typeof sort)} aria-label="Sort products" className={`${inputClass} !w-auto`}>
                        {SORTS.map((s) => <option key={s.key} value={s.key}>{s.label}</option>)}
                    </select>

                    {/* table or grid */}
                    <div className="flex overflow-hidden rounded-lg border border-[#DDCCC0] bg-white">
                        <button type="button" onClick={() => setView("table")} aria-label="Table view" aria-pressed={view === "table"} className={`p-2 ${view === "table" ? "bg-[#171515] text-white" : "text-[#766D66] hover:text-[#171515]"}`}><List size={16} /></button>
                        <button type="button" onClick={() => setView("grid")} aria-label="Grid view" aria-pressed={view === "grid"} className={`p-2 ${view === "grid" ? "bg-[#171515] text-white" : "text-[#766D66] hover:text-[#171515]"}`}><LayoutGrid size={16} /></button>
                    </div>
                </div>

                {filtersOn && (
                    <p className="mt-2 text-xs text-[#766D66]">
                        {filtered.length} of {products.length} products match.{" "}
                        <button type="button" onClick={clearFilters} className="text-[#A8757B] hover:underline">Clear filters</button>
                    </p>
                )}
            </Card>

            {/* selected rows */}
            {selected.length > 0 && (
                <div className="mb-3 flex flex-wrap items-center gap-3 rounded-lg border border-[#A8757B]/40 bg-[#F1E4DA] px-4 py-2.5 text-sm">
                    <span className="font-medium">{selected.length} selected</span>
                    <button type="button" onClick={() => setActive(selectedProducts, false)} className="flex items-center gap-1.5 text-[#171515] hover:text-[#A8757B]"><EyeOff size={15} /> Hide</button>
                    <button type="button" onClick={() => setActive(selectedProducts, true)} className="flex items-center gap-1.5 text-[#171515] hover:text-[#A8757B]"><Eye size={15} /> Show</button>
                    <button type="button" onClick={() => setDeleting(selectedProducts)} className="flex items-center gap-1.5 text-red-600 hover:underline"><Trash2 size={15} /> Delete</button>
                    <button type="button" onClick={() => setSelected([])} className="ml-auto text-[#766D66] hover:underline">Clear</button>
                </div>
            )}

            {/* list */}
            {isLoading ? (
                <Card className="p-6 text-sm text-[#766D66]">Loading products...</Card>
            ) : isError ? (
                <Card className="p-6 text-sm text-red-600">Could not load products.</Card>
            ) : filtered.length === 0 ? (
                <Card className="p-10 text-center text-sm text-[#766D66]">No products found.</Card>
            ) : view === "table" ? (
                <Card className="overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[860px] text-left text-sm">
                            <thead className="border-b border-[#E3D5CA] bg-[#F5EFE8] text-xs uppercase tracking-wider text-[#766D66]">
                                <tr>
                                    <th className="w-10 px-4 py-3"><input type="checkbox" checked={allOnPageSelected} onChange={togglePage} aria-label="Select all on this page" className="accent-[#A8757B]" /></th>
                                    <th className="px-2 py-3 font-medium">Product</th>
                                    <th className="px-3 py-3 font-medium">Category</th>
                                    <th className="px-3 py-3 font-medium">Price</th>
                                    <th className="px-3 py-3 font-medium">Discount</th>
                                    <th className="px-3 py-3 font-medium">Stock</th>
                                    <th className="px-3 py-3 font-medium">Status</th>
                                    <th className="px-4 py-3 text-right font-medium">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-[#EEE3DA]">
                                {visible.map((p) => {
                                    const stock = stockOf(p);
                                    return (
                                        <tr key={p._id} className={`transition-colors hover:bg-[#F5EFE8] ${selected.includes(p._id) ? "bg-[#F1E4DA]/60" : ""}`}>
                                            <td className="px-4 py-3"><input type="checkbox" checked={selected.includes(p._id)} onChange={() => toggleOne(p._id)} aria-label={`Select ${p.name}`} className="accent-[#A8757B]" /></td>
                                            <td className="px-2 py-3">
                                                <button type="button" onClick={() => setEditId(p._id)} className="flex items-center gap-3 text-left">
                                                    <img src={p.images?.[0]?.url} alt="" className="h-14 w-11 rounded bg-[#EADFD5] object-cover" />
                                                    <span>
                                                        <span className="block font-medium hover:text-[#A8757B]">{p.name}</span>
                                                        {p.sku && <span className="block text-xs text-[#766D66]">SKU: {p.sku}</span>}
                                                    </span>
                                                </button>
                                            </td>
                                            <td className="px-3 py-3 text-[#766D66]">{p.category_id?.name ?? "-"}</td>
                                            <td className="px-3 py-3"><Price product={p} /></td>
                                            <td className="px-3 py-3">{onSale(p) ? <span className="text-[#A8757B]">{percentOff(p)}% off</span> : <span className="text-[#766D66]">-</span>}</td>
                                            <td className="px-3 py-3">
                                                <p className={stock === 0 ? "text-red-600" : ""}>{stock === 0 ? "0 in stock" : `${stock} in stock`}</p>
                                                <StockLabel stock={stock} />
                                            </td>
                                            <td className="px-3 py-3"><StatusBadge product={p} /></td>
                                            <td className="px-4 py-3"><Actions product={p} {...rowActions} /></td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                </Card>
            ) : (
                <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-4">
                    {visible.map((p) => {
                        const stock = stockOf(p);
                        return (
                            <Card key={p._id} className={`overflow-hidden ${selected.includes(p._id) ? "ring-2 ring-[#A8757B]" : ""}`}>
                                <div className="relative">
                                    <button type="button" onClick={() => setEditId(p._id)} className="block w-full" aria-label={`Edit ${p.name}`}>
                                        <img src={p.images?.[0]?.url} alt="" className="aspect-[4/5] w-full bg-[#EADFD5] object-cover" />
                                    </button>
                                    <span className={`absolute left-2 top-2 rounded px-2 py-0.5 text-xs font-semibold ${!p.is_active ? "bg-gray-800 text-white" : stock === 0 ? "bg-red-600 text-white" : stock <= LOW_STOCK ? "bg-amber-500 text-white" : "bg-green-600 text-white"}`}>
                                        {!p.is_active ? "Hidden" : stock === 0 ? "Out of stock" : stock <= LOW_STOCK ? `Low stock (${stock})` : "In stock"}
                                    </span>
                                    <input type="checkbox" checked={selected.includes(p._id)} onChange={() => toggleOne(p._id)} aria-label={`Select ${p.name}`} className="absolute right-2 top-2 h-4 w-4 accent-[#A8757B]" />
                                </div>
                                <div className="p-3">
                                    <p className="truncate text-sm font-medium">{p.name}</p>
                                    <p className="mt-0.5 text-xs text-[#766D66]">{p.category_id?.name ?? "-"}{stock > 0 && ` · ${stock} in stock`}</p>
                                    <p className="mt-1 text-sm">
                                        <Price product={p} />
                                        {onSale(p) && <span className="ml-1.5 text-xs text-[#A8757B]">{percentOff(p)}% off</span>}
                                    </p>
                                    <div className="mt-2 border-t border-[#EEE3DA] pt-2"><Actions product={p} {...rowActions} /></div>
                                </div>
                            </Card>
                        );
                    })}
                </div>
            )}

            {/* pagination */}
            {!isLoading && filtered.length > 0 && (
                <Pagination className="mt-4" page={currentPage} pages={totalPages} onPage={setPage} summary={<>Showing {start + 1}-{start + visible.length} of {filtered.length} products</>} />
            )}

            {adding && <CreateProduct onClose={() => setAdding(false)} />}
            {bulk && <BulkDiscountModal onClose={() => setBulk(false)} />}
            {editing && <EditProduct key={editing._id} product={editing} onClose={() => setEditId(null)} />}
            {deleting && <DeleteProductModal products={deleting} onClose={() => setDeleting(null)} onDeleted={() => setSelected([])} />}
        </div>
    );
};

export default AdminProductsPage;
