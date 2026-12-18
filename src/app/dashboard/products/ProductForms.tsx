import { useState } from "react";
import { Plus, Star, Trash2 } from "lucide-react";
import {
    useCategories,
    useCreateCategory,
    useCreateProduct,
    useImageActions,
    useUpdateProduct,
    useVariantActions,
} from "../../../hook/api/useAdmin";
import { Field, Modal, buttonClass, ghostButtonClass, inputClass } from "../../../components/admin/ui";
import DeleteProductModal from "./DeleteProductModal";
import type { IAdminProduct, VariantInput } from "../../../types/admin";

export const emptyVariant = (): VariantInput => ({ color_name: "", color_code: "#000000", size: "", stock_quantity: 0 });

// a titled box of the form
const Section = ({ title, children }: { title: string; children: React.ReactNode }) => (
    <section className="rounded-lg border border-[#E3D5CA] bg-white p-4">
        <h3 className="mb-3 text-sm font-semibold">{title}</h3>
        {children}
    </section>
);

// ---------- category select with a small "new category" box ----------
const CategoryPicker = ({ value, onChange }: { value: string; onChange: (id: string) => void }) => {
    const { data: categories = [] } = useCategories();
    const create = useCreateCategory();
    const [name, setName] = useState("");
    const [adding, setAdding] = useState(false);

    const add = () => {
        if (!name.trim()) return;
        create.mutate({ name: name.trim() }, {
            onSuccess: (category) => {
                onChange(category._id);
                setName("");
                setAdding(false);
            },
        });
    };

    return (
        <div>
            <select value={value} onChange={(e) => onChange(e.target.value)} className={inputClass} required>
                <option value="">Choose a category</option>
                {categories.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
            </select>
            {adding ? (
                <div className="mt-2 flex gap-2">
                    <input value={name} onChange={(e) => setName(e.target.value)} placeholder="New category name" className={inputClass} />
                    <button type="button" onClick={add} disabled={create.isPending} className={buttonClass}>Add</button>
                    <button type="button" onClick={() => setAdding(false)} className={ghostButtonClass}>Cancel</button>
                </div>
            ) : (
                <button type="button" onClick={() => setAdding(true)} className="mt-1.5 text-xs text-[#A8757B] hover:underline">+ New category</button>
            )}
        </div>
    );
};

// ---------- add a new product ----------
export const CreateProduct = ({ onClose }: { onClose: () => void }) => {
    const create = useCreateProduct();
    const [f, setF] = useState({ name: "", category_id: "", description: "", price: "", discount_price: "", keywords: "", sku: "", stock_quantity: "0" });
    const [variants, setVariants] = useState<VariantInput[]>([]);
    const [files, setFiles] = useState<File[]>([]);
    const [error, setError] = useState("");

    const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setF((p) => ({ ...p, [k]: e.target.value }));
    const setVariant = (i: number, patch: Partial<VariantInput>) => setVariants((v) => v.map((x, idx) => (idx === i ? { ...x, ...patch } : x)));

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        setError("");
        if (files.length === 0) return setError("Please choose at least one photo.");
        if (f.discount_price && Number(f.discount_price) >= Number(f.price)) return setError("The sale price must be lower than the regular price.");

        const form = new FormData();
        form.append("name", f.name);
        form.append("category_id", f.category_id);
        form.append("description", f.description);
        form.append("price", f.price);
        form.append("discount_price", f.discount_price);
        form.append("keywords", f.keywords);
        form.append("stock_quantity", variants.length ? "0" : f.stock_quantity || "0");
        if (f.sku.trim()) form.append("sku", f.sku.trim());
        if (variants.length) form.append("variants", JSON.stringify(variants));
        files.forEach((file) => form.append("images", file));

        create.mutate(form, { onSuccess: onClose });
    };

    return (
        <Modal title="Add new product" onClose={onClose} wide="xl">
            <form onSubmit={submit} className="grid gap-4 lg:grid-cols-[1.3fr_1fr]">
                {/* left */}
                <div className="space-y-4">
                    <Section title="Basic information">
                        <div className="space-y-3">
                            <Field label="Product name"><input required value={f.name} onChange={set("name")} className={inputClass} /></Field>
                            <Field label="Description"><textarea required rows={4} value={f.description} onChange={set("description")} className={inputClass} /></Field>
                            <Field label="Category"><CategoryPicker value={f.category_id} onChange={(id) => setF((p) => ({ ...p, category_id: id }))} /></Field>
                            <Field label="Search keywords" hint="Separate with commas, e.g. top, lace, party wear. Customers find the product with these words."><input value={f.keywords} onChange={set("keywords")} className={inputClass} /></Field>
                        </div>
                    </Section>

                    <Section title="Photos">
                        <Field label="Up to 5 photos" hint="JPG, PNG or WEBP, max 5 MB each. The first photo is the main one.">
                            <input type="file" accept="image/jpeg,image/png,image/webp" multiple onChange={(e) => setFiles(Array.from(e.target.files ?? []).slice(0, 5))} className="block w-full text-sm file:mr-3 file:rounded-md file:border-0 file:bg-[#171515] file:px-4 file:py-2 file:text-sm file:text-white" />
                        </Field>
                        {files.length > 0 && (
                            <div className="mt-3 flex flex-wrap gap-2">
                                {files.map((file) => <img key={file.name + file.size} src={URL.createObjectURL(file)} alt="" className="h-20 w-16 rounded object-cover" />)}
                            </div>
                        )}
                    </Section>
                </div>

                {/* right */}
                <div className="space-y-4">
                    <Section title="Pricing">
                        <div className="grid grid-cols-2 gap-3">
                            <Field label="Price ($)"><input required type="number" min="0.01" step="0.01" value={f.price} onChange={set("price")} placeholder="59.00" className={inputClass} /></Field>
                            <Field label="Sale price ($)" hint="Empty = not on sale."><input type="number" min="0.01" step="0.01" value={f.discount_price} onChange={set("discount_price")} className={inputClass} /></Field>
                        </div>
                        <div className="mt-3"><Field label="SKU (optional)"><input value={f.sku} onChange={set("sku")} className={inputClass} /></Field></div>
                    </Section>

                    <Section title="Stock and variants">
                        {variants.length === 0 ? (
                            <div className="space-y-3">
                                <Field label="Stock quantity"><input type="number" min="0" value={f.stock_quantity} onChange={set("stock_quantity")} className={inputClass} /></Field>
                                <button type="button" onClick={() => setVariants([emptyVariant()])} className="text-sm text-[#A8757B] hover:underline">This product has colours / sizes</button>
                            </div>
                        ) : (
                            <div className="space-y-2">
                                <div className="grid grid-cols-[1fr_44px_60px_64px_28px] gap-2 text-xs uppercase tracking-wider text-[#766D66]">
                                    <span>Colour</span><span /><span>Size</span><span>Stock</span><span />
                                </div>
                                {variants.map((v, i) => (
                                    <div key={i} className="grid grid-cols-[1fr_44px_60px_64px_28px] items-center gap-2">
                                        <input required value={v.color_name} onChange={(e) => setVariant(i, { color_name: e.target.value })} aria-label="Colour name" className={inputClass} />
                                        <input type="color" value={v.color_code} onChange={(e) => setVariant(i, { color_code: e.target.value })} aria-label="Colour" className="h-9 w-full cursor-pointer rounded-md border border-[#DDCCC0] bg-white p-1" />
                                        <input required value={v.size} onChange={(e) => setVariant(i, { size: e.target.value })} aria-label="Size" className={inputClass} />
                                        <input required type="number" min="0" value={v.stock_quantity} onChange={(e) => setVariant(i, { stock_quantity: Number(e.target.value) })} aria-label="Stock" className={inputClass} />
                                        <button type="button" onClick={() => setVariants((all) => all.filter((_, idx) => idx !== i))} aria-label="Remove" className="text-[#766D66] hover:text-red-600"><Trash2 size={16} /></button>
                                    </div>
                                ))}
                                <button type="button" onClick={() => setVariants((v) => [...v, emptyVariant()])} className="text-sm text-[#A8757B] hover:underline">+ Add another</button>
                            </div>
                        )}
                    </Section>
                </div>

                {error && <p className="text-sm text-red-600 lg:col-span-2">{error}</p>}
                <div className="flex justify-end gap-2 border-t border-[#E3D5CA] pt-4 lg:col-span-2">
                    <button type="button" onClick={onClose} className={ghostButtonClass}>Cancel</button>
                    <button type="submit" disabled={create.isPending} className={buttonClass}>{create.isPending ? "Uploading..." : "Save product"}</button>
                </div>
            </form>
        </Modal>
    );
};

// ---------- photos of an existing product ----------
const PhotoManager = ({ product }: { product: IAdminProduct }) => {
    const actions = useImageActions();
    const [removeId, setRemoveId] = useState<string | null>(null);
    const images = product.images ?? [];
    const room = 5 - images.length;
    const busy = actions.add.isPending || actions.remove.isPending || actions.main.isPending;

    const upload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const files = Array.from(e.target.files ?? []).slice(0, room);
        e.target.value = "";
        if (files.length) actions.add.mutate({ id: product._id, files });
    };

    return (
        <div>
            <p className="mb-2 text-xs font-medium uppercase tracking-wider text-[#766D66]">Photos ({images.length}/5)</p>
            <div className="flex flex-wrap gap-3">
                {images.map((img, i) => (
                    <div key={img._id ?? img.url} className="w-24">
                        <div className="relative overflow-hidden rounded border border-[#DDCCC0] bg-[#EADFD5]">
                            <img src={img.url} alt="" className="h-32 w-full object-cover" />
                            {i === 0 && <span className="absolute left-1 top-1 rounded bg-[#171515] px-1.5 py-0.5 text-xs text-white">Main</span>}
                        </div>
                        {removeId === img._id ? (
                            <div className="mt-1.5 flex gap-1">
                                <button type="button" disabled={busy} onClick={() => actions.remove.mutate({ id: product._id, imageId: img._id as string }, { onSuccess: () => setRemoveId(null) })} className="flex-1 rounded bg-red-600 py-1 text-xs text-white">Remove</button>
                                <button type="button" onClick={() => setRemoveId(null)} className="flex-1 rounded border border-[#DDCCC0] py-1 text-xs">No</button>
                            </div>
                        ) : (
                            <div className="mt-1.5 flex items-center justify-between text-xs">
                                {i > 0 ? (
                                    <button type="button" disabled={busy} onClick={() => actions.main.mutate({ id: product._id, imageId: img._id as string })} className="flex items-center gap-1 text-[#A8757B] hover:underline"><Star size={12} /> Main</button>
                                ) : <span />}
                                {images.length > 1 && (
                                    <button type="button" onClick={() => setRemoveId(img._id ?? null)} aria-label="Remove photo" className="text-[#766D66] hover:text-red-600"><Trash2 size={14} /></button>
                                )}
                            </div>
                        )}
                    </div>
                ))}
                {room > 0 && (
                    <label className={`flex h-32 w-24 cursor-pointer flex-col items-center justify-center gap-1 rounded border border-dashed border-[#DDCCC0] text-xs text-[#766D66] hover:border-[#A8757B] hover:text-[#A8757B] ${busy ? "pointer-events-none opacity-50" : ""}`}>
                        <Plus size={18} />
                        {actions.add.isPending ? "Uploading..." : "Add photo"}
                        <input type="file" accept="image/jpeg,image/png,image/webp" multiple onChange={upload} className="hidden" />
                    </label>
                )}
            </div>
            <p className="mt-2 text-xs text-[#766D66]">The main photo is shown first in the shop. JPG, PNG or WEBP, max 5 MB each.</p>
        </div>
    );
};

// ---------- edit a product ----------
export const EditProduct = ({ product, onClose }: { product: IAdminProduct; onClose: () => void }) => {
    const update = useUpdateProduct();
    const variantActions = useVariantActions();
    const [confirmDelete, setConfirmDelete] = useState(false);
    const [f, setF] = useState({
        name: product.name,
        category_id: product.category_id?._id ?? "",
        description: product.description,
        price: String(product.price),
        discount_price: product.discount_price != null ? String(product.discount_price) : "",
        keywords: (product.keywords ?? []).join(", "),
    });
    const [stocks, setStocks] = useState<Record<string, string>>({});
    const [newVariant, setNewVariant] = useState<VariantInput | null>(null);
    const [removeId, setRemoveId] = useState<string | null>(null);
    const [error, setError] = useState("");

    const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setF((p) => ({ ...p, [k]: e.target.value }));

    const save = (e: React.FormEvent) => {
        e.preventDefault();
        setError("");
        if (f.discount_price && Number(f.discount_price) >= Number(f.price)) return setError("The sale price must be lower than the regular price.");
        update.mutate(
            {
                id: product._id,
                payload: {
                    name: f.name,
                    category_id: f.category_id,
                    description: f.description,
                    price: Number(f.price),
                    discount_price: f.discount_price ? Number(f.discount_price) : null,
                    keywords: f.keywords,
                },
            },
            { onSuccess: onClose }
        );
    };

    return (
        <Modal title="Edit product" onClose={onClose} wide="xl">
            <div className="grid gap-4 lg:grid-cols-[1.3fr_1fr]">
                {/* left: photos, basic information, pricing */}
                <div className="space-y-4">
                    <Section title="Photos"><PhotoManager product={product} /></Section>

                    <form onSubmit={save} className="space-y-4">
                        <Section title="Basic information">
                            <div className="space-y-3">
                                <Field label="Product name"><input required value={f.name} onChange={set("name")} className={inputClass} /></Field>
                                <Field label="Description"><textarea required rows={4} value={f.description} onChange={set("description")} className={inputClass} /></Field>
                                <Field label="Category"><CategoryPicker value={f.category_id} onChange={(id) => setF((p) => ({ ...p, category_id: id }))} /></Field>
                                <Field label="Search keywords" hint="Separate with commas."><input value={f.keywords} onChange={set("keywords")} className={inputClass} /></Field>
                            </div>
                        </Section>

                        <Section title="Pricing">
                            <div className="grid grid-cols-2 gap-3">
                                <Field label="Price ($)"><input required type="number" min="0.01" step="0.01" value={f.price} onChange={set("price")} className={inputClass} /></Field>
                                <Field label="Sale price ($)" hint="Empty = not on sale."><input type="number" min="0.01" step="0.01" value={f.discount_price} onChange={set("discount_price")} className={inputClass} /></Field>
                            </div>
                        </Section>

                        {error && <p className="text-sm text-red-600">{error}</p>}
                        <div className="flex justify-end gap-2">
                            <button type="button" onClick={onClose} className={ghostButtonClass}>Cancel</button>
                            <button type="submit" disabled={update.isPending} className={buttonClass}>{update.isPending ? "Saving..." : "Save changes"}</button>
                        </div>
                    </form>
                </div>

                {/* right: stock, status, delete */}
                <div className="space-y-4">
            {/* stock */}
            <Section title="Stock and variants">
                {product.variants?.length ? (
                    <div className="space-y-2">
                        {product.variants.map((v) => {
                            const value = stocks[v._id] ?? String(v.stock_quantity);
                            const changed = value !== String(v.stock_quantity);
                            return (
                                <div key={v._id} className="flex flex-wrap items-center gap-3 text-sm">
                                    <span className="h-5 w-5 rounded-full border border-[#DDCCC0]" style={{ background: v.color_code }} />
                                    <span className="w-40">{v.color_name} · {v.size}</span>
                                    <input type="number" min="0" value={value} onChange={(e) => setStocks((s) => ({ ...s, [v._id]: e.target.value }))} aria-label={`Stock ${v.color_name} ${v.size}`} className={`${inputClass} w-24`} />
                                    {changed && (
                                        <button type="button" disabled={variantActions.setStock.isPending} onClick={() => variantActions.setStock.mutate({ id: product._id, variantId: v._id, stock: Number(value) }, { onSuccess: () => setStocks((s) => { const n = { ...s }; delete n[v._id]; return n; }) })} className={buttonClass}>Save</button>
                                    )}
                                    {removeId === v._id ? (
                                        <span className="flex items-center gap-2">
                                            <button type="button" onClick={() => variantActions.remove.mutate({ id: product._id, variantId: v._id }, { onSuccess: () => setRemoveId(null) })} className="rounded-md bg-red-600 px-3 py-1.5 text-white">Remove</button>
                                            <button type="button" onClick={() => setRemoveId(null)} className={ghostButtonClass}>No</button>
                                        </span>
                                    ) : (
                                        <button type="button" onClick={() => setRemoveId(v._id)} aria-label="Remove variant" className="text-[#766D66] hover:text-red-600"><Trash2 size={16} /></button>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                ) : (
                    <p className="text-sm text-[#766D66]">This product has no colours or sizes. Current stock: {product.stock_quantity}. Add a colour / size below to manage stock per variant.</p>
                )}

                {newVariant ? (
                    <div className="mt-3 grid grid-cols-[1fr_52px_1fr_90px] items-center gap-2">
                        <input value={newVariant.color_name} onChange={(e) => setNewVariant({ ...newVariant, color_name: e.target.value })} placeholder="Colour" aria-label="Colour name" className={inputClass} />
                        <input type="color" value={newVariant.color_code} onChange={(e) => setNewVariant({ ...newVariant, color_code: e.target.value })} aria-label="Colour" className="h-10 w-full rounded-md border border-[#DDCCC0] bg-white p-1" />
                        <input value={newVariant.size} onChange={(e) => setNewVariant({ ...newVariant, size: e.target.value })} placeholder="Size" aria-label="Size" className={inputClass} />
                        <input type="number" min="0" value={newVariant.stock_quantity} onChange={(e) => setNewVariant({ ...newVariant, stock_quantity: Number(e.target.value) })} aria-label="Stock" className={inputClass} />
                        <div className="col-span-4 flex gap-2">
                            <button type="button" disabled={variantActions.add.isPending || !newVariant.color_name.trim() || !newVariant.size.trim()} onClick={() => variantActions.add.mutate({ id: product._id, variant: newVariant }, { onSuccess: () => setNewVariant(null) })} className={buttonClass}>Add variant</button>
                            <button type="button" onClick={() => setNewVariant(null)} className={ghostButtonClass}>Cancel</button>
                        </div>
                    </div>
                ) : (
                    <button type="button" onClick={() => setNewVariant(emptyVariant())} className="mt-3 text-sm text-[#A8757B] hover:underline">+ Add colour / size</button>
                )}
            </Section>

                    <Section title="Status">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                            <div>
                                <p className="text-sm font-medium">{product.is_active ? "Visible in the shop" : "Hidden from the shop"}</p>
                                <p className="mt-0.5 text-xs text-[#766D66]">{product.is_active ? "Hide it to stop customers from seeing or buying it. Old orders are not affected." : "Customers cannot see this product right now."}</p>
                            </div>
                            <button type="button" disabled={update.isPending} onClick={() => update.mutate({ id: product._id, payload: { is_active: !product.is_active } }, { onSuccess: onClose })} className={ghostButtonClass}>
                                {product.is_active ? "Hide product" : "Show product"}
                            </button>
                        </div>
                    </Section>

                    <section className="rounded-lg border border-red-200 bg-red-50/60 p-4">
                        <h3 className="mb-1 text-sm font-semibold text-red-700">Delete product</h3>
                        <p className="mb-3 text-xs text-red-700/80">Removes it from the shop, carts and wishlists. Old orders are not affected. If you may want it back, hide it instead.</p>
                        <button type="button" onClick={() => setConfirmDelete(true)} className="flex items-center gap-1.5 rounded-lg border border-red-300 bg-white px-3 py-1.5 text-sm text-red-600 hover:bg-red-50">
                            <Trash2 size={14} /> Delete this product
                        </button>
                    </section>
                </div>
            </div>

            {confirmDelete && <DeleteProductModal products={[product]} onClose={() => setConfirmDelete(false)} onDeleted={onClose} />}
        </Modal>
    );
};
