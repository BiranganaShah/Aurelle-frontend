import { useEffect, useMemo, useState, type ReactNode } from "react";
import { ArrowUpDown, Ban, CalendarDays, Download, Eye, Inbox, Pencil, RefreshCw, TriangleAlert, UserCheck, UserPlus, UserX, Users, X } from "lucide-react";
import toast from "react-hot-toast";
import type { AxiosError } from "axios";
import { useCustomerDetail, useCustomerList, useUpdateCustomer } from "../../../hook/api/useAdminCustomerList";
import { adminCustomerService, type CustomerFilters, type CustomerStatus, type ICustomerRow } from "../../../services/adminCustomerService";
import { Pagination, SearchBox, StatCard, StatGrid } from "../../../components/admin/kit";
import { Badge, Card, Modal, PageTitle, buttonClass, dangerButtonClass, ghostButtonClass, inputClass, shortId } from "../../../components/admin/ui";
import { formatMoney } from "../../../utils/format";
import type { ApiError } from "../../../types/error";

// Customers page for the Aurelle admin panel, using real data from GET /admin/customers.
// Needs the backend files from the "backend" folder (blocking, notes, sorting, status, CSV).
// Replace src/app/dashboard/customers/AdminCustomersPage.tsx with this file.

type TabKey = "all" | "active" | "inactive" | "blocked";

const TABS: { key: TabKey; label: string }[] = [
    { key: "all", label: "All" },
    { key: "active", label: "Active" },
    { key: "inactive", label: "Inactive" },
    { key: "blocked", label: "Blocked" },
];
const SORTS = [
    { key: "newest", label: "Newest" },
    { key: "orders", label: "Most orders" },
    { key: "spent", label: "Highest spending" },
    { key: "oldest", label: "Oldest" },
];
const JOINED = [
    { key: "all", label: "All time" },
    { key: "30d", label: "Last 30 days" },
    { key: "90d", label: "Last 90 days" },
    { key: "year", label: "This year" },
];

const STATUS_STYLE: Record<CustomerStatus, string> = {
    ACTIVE: "bg-green-50 text-green-700",
    INACTIVE: "bg-amber-50 text-amber-700",
    BLOCKED: "bg-red-50 text-red-600",
};
const STATUS_LABEL: Record<CustomerStatus, string> = { ACTIVE: "Active", INACTIVE: "Inactive", BLOCKED: "Blocked" };

// ---------- helpers ----------

const TZ = "Asia/Kathmandu";
const DAY = 24 * 60 * 60 * 1000;
const dateText = (time: number) => new Date(time).toLocaleDateString("en-CA", { timeZone: TZ });
const shortDate = (value?: string | null) =>
    value ? new Date(value).toLocaleDateString("en-US", { month: "short", day: "2-digit", year: "numeric", timeZone: TZ }) : "-";

const joinedDates = (key: string): { from?: string; to?: string } => {
    const to = dateText(Date.now());
    if (key === "30d") return { from: dateText(Date.now() - 29 * DAY), to };
    if (key === "90d") return { from: dateText(Date.now() - 89 * DAY), to };
    if (key === "year") return { from: `${to.slice(0, 4)}-01-01`, to };
    return {};
};

const growth = (now: number, before: number) => (before > 0 ? Math.round(((now - before) / before) * 1000) / 10 : null);

// buttons are the same as on every other admin page
const primaryBtn = `${buttonClass} inline-flex items-center justify-center gap-2`;
const outlineBtn = `${ghostButtonClass} inline-flex items-center justify-center gap-2`;
const iconBtn = "rounded-md p-1.5 text-[#766D66] transition-colors hover:bg-[#F1E4DA] hover:text-[#A8757B]";

const Avatar = ({ c, size = 32 }: { c: Pick<ICustomerRow, "name" | "imageUrl">; size?: number }) =>
    c.imageUrl ? (
        <img src={c.imageUrl} alt="" style={{ width: size, height: size }} className="shrink-0 rounded-full bg-[#EADFD5] object-cover" />
    ) : (
        <span style={{ width: size, height: size }} className="flex shrink-0 items-center justify-center rounded-full bg-[#EADFD5] text-xs font-medium text-[#8A5A60]">
            {c.name.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2)}
        </span>
    );

const StatusBadge = ({ status }: { status: CustomerStatus }) => (
    <span className={`inline-block whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-medium ${STATUS_STYLE[status]}`}>{STATUS_LABEL[status]}</span>
);

const Skeleton = ({ className }: { className: string }) => <div className={`animate-pulse rounded-md bg-[#EADBD0] ${className}`} />;

const InfoBox = ({ label, children }: { label: string; children: ReactNode }) => (
    <div className="rounded-lg border border-[#E3D5CA] bg-white px-3 py-2">
        <p className="text-xs text-[#766D66]">{label}</p>
        <p className="mt-0.5 text-base font-semibold">{children}</p>
    </div>
);

const Field = ({ label, children }: { label: string; children: ReactNode }) => (
    <div className="min-w-0">
        <p className="text-xs text-[#766D66]">{label}</p>
        <p className="mt-0.5 break-words text-xs">{children || "-"}</p>
    </div>
);

// ---------- customer drawer ----------

const CustomerDrawer = ({ row, onClose, onBlock, onUnblock }: { row: ICustomerRow; onClose: () => void; onBlock: (c: ICustomerRow) => void; onUnblock: (c: ICustomerRow) => void }) => {
    const { data, isLoading } = useCustomerDetail(row._id);
    const update = useUpdateCustomer();
    const c = data?.customer ?? row;
    const orders = data?.orders ?? [];

    const [shown, setShown] = useState(false);
    const [notes, setNotes] = useState(row.adminNotes ?? "");
    const [editing, setEditing] = useState(false);
    const [name, setName] = useState(row.name);
    const [phone, setPhone] = useState(row.phoneNumber ?? "");

    useEffect(() => {
        const frame = requestAnimationFrame(() => setShown(true));
        const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
        document.addEventListener("keydown", onKey);
        return () => {
            cancelAnimationFrame(frame);
            document.removeEventListener("keydown", onKey);
        };
    }, [onClose]);

    // fill the boxes once the full customer has loaded
    useEffect(() => {
        if (!data) return;
        setNotes(data.customer.adminNotes ?? "");
        setName(data.customer.name);
        setPhone(data.customer.phoneNumber ?? "");
    }, [data]);

    const saveNotes = () => update.mutate({ id: c._id, payload: { adminNotes: notes } }, { onSuccess: () => toast.success("Notes saved") });
    const saveProfile = () =>
        update.mutate({ id: c._id, payload: { name, phoneNumber: phone } }, { onSuccess: () => { toast.success("Profile saved"); setEditing(false); } });

    const latest = orders[0]?.shipping_address;
    const delivery = c.address?.delevaryAddress || (latest ? [latest.address, latest.city, latest.country].filter(Boolean).join(", ") : "");
    const averageOrder = c.paid_orders > 0 ? c.spent / c.paid_orders : 0;

    return (
        <div className="fixed inset-0 z-50" role="dialog" aria-modal="true" aria-label={`Customer ${c.name}`}>
            <div className="absolute inset-0 bg-[#30202B]/30" onClick={onClose} />
            <aside className={`absolute inset-y-0 right-0 flex w-full flex-col border-l border-[#E3D5CA] bg-[#FFFCF9] shadow-xl transition-transform duration-300 sm:w-[400px] ${shown ? "translate-x-0" : "translate-x-full"}`}>
                <div className="flex-1 overflow-y-auto px-5 py-4">
                    <div className="flex items-start gap-3">
                        <Avatar c={c} size={52} />
                        <div className="min-w-0 flex-1">
                            <h2 className="truncate text-lg font-semibold">{c.name}</h2>
                            <p className="text-xs text-[#766D66]">Customer since {new Date(c.createdAt).toLocaleDateString("en-US", { month: "short", year: "numeric", timeZone: TZ })} • ID: {shortId(c._id)}</p>
                            <div className="mt-1"><StatusBadge status={c.status} /></div>
                        </div>
                        <button type="button" onClick={onClose} aria-label="Close" className={iconBtn}><X size={18} /></button>
                    </div>

                    <div className="mt-4 grid grid-cols-2 gap-2">
                        <button type="button" onClick={() => setEditing((v) => !v)} className={primaryBtn}><Pencil size={14} aria-hidden="true" /> Edit Profile</button>
                        {c.status === "BLOCKED" ? (
                            <button type="button" onClick={() => onUnblock(c)} className={outlineBtn}>Unblock Customer</button>
                        ) : (
                            <button type="button" onClick={() => onBlock(c)} className={outlineBtn}><Ban size={14} aria-hidden="true" /> Block Customer</button>
                        )}
                    </div>

                    {editing && (
                        <div className="mt-3 space-y-2 rounded-lg border border-[#E3D5CA] bg-white p-3">
                            <label className="block text-xs text-[#766D66]">Name<input value={name} onChange={(e) => setName(e.target.value)} className={`${inputClass} mt-1`} /></label>
                            <label className="block text-xs text-[#766D66]">Phone<input value={phone} onChange={(e) => setPhone(e.target.value)} className={`${inputClass} mt-1`} /></label>
                            <div className="flex justify-end gap-2">
                                <button type="button" onClick={() => setEditing(false)} className={outlineBtn}>Cancel</button>
                                <button type="button" onClick={saveProfile} disabled={update.isPending || name.trim().length < 2} className={primaryBtn}>Save</button>
                            </div>
                        </div>
                    )}

                    <div className="mt-4 grid grid-cols-2 gap-2">
                        <InfoBox label="Total Orders">{c.orders}</InfoBox>
                        <InfoBox label="Total Spent">{formatMoney(c.spent)}</InfoBox>
                        <InfoBox label="Avg. Order Value">{formatMoney(averageOrder)}</InfoBox>
                        <InfoBox label="Last Order">{shortDate(c.last_order_at)}</InfoBox>
                    </div>

                    <hr className="my-4 border-[#EEE3DA]" />
                    <div className="grid grid-cols-2 gap-x-4 gap-y-3">
                        <Field label="Email">{c.email}</Field>
                        <Field label="Phone">{c.phoneNumber}</Field>
                        <Field label="Delivery address">{delivery}</Field>
                        <Field label="Permanent address">{c.address?.permanentAddress}</Field>
                    </div>

                    <hr className="my-4 border-[#EEE3DA]" />
                    <p className="mb-2 text-xs uppercase tracking-[0.12em] text-[#766D66]">Recent Orders</p>
                    {isLoading ? (
                        <div className="space-y-2">{[0, 1, 2].map((i) => <Skeleton key={i} className="h-9" />)}</div>
                    ) : orders.length === 0 ? (
                        <p className="text-xs text-[#766D66]">This customer has not placed any order yet.</p>
                    ) : (
                        <ul className="space-y-2.5">
                            {orders.slice(0, 4).map((o) => (
                                <li key={o._id} className="flex items-center justify-between gap-3 text-xs">
                                    <div className="min-w-0">
                                        <p><span className="font-medium">{shortId(o._id)}</span> <span className="text-[#766D66]">• {shortDate(o.createdAt)}</span></p>
                                        <p className="text-xs text-[#766D66]">{o.items.reduce((n, i) => n + i.quantity, 0)} items • {formatMoney(o.total_amount)}</p>
                                    </div>
                                    <Badge value={o.order_status} />
                                </li>
                            ))}
                        </ul>
                    )}

                    <hr className="my-4 border-[#EEE3DA]" />
                    <label htmlFor="admin-notes" className="mb-2 block text-xs uppercase tracking-[0.12em] text-[#766D66]">Admin Notes</label>
                    <textarea id="admin-notes" rows={4} maxLength={1000} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Only admins can see these notes." className={inputClass} />
                    <p className="mt-1 text-right text-xs text-[#766D66]">{notes.length}/1000</p>
                </div>

                <div className="grid grid-cols-2 gap-2 border-t border-[#E3D5CA] bg-[#FFFCF9] px-5 py-3">
                    <button type="button" onClick={saveNotes} disabled={update.isPending || notes === (c.adminNotes ?? "")} className={primaryBtn}>Save Notes</button>
                    <button type="button" onClick={onClose} className={outlineBtn}>Close</button>
                </div>
            </aside>
        </div>
    );
};

// ---------- page ----------

const AdminCustomersPage = () => {
    const [tab, setTab] = useState<TabKey>("all");
    const [search, setSearch] = useState("");
    const [debounced, setDebounced] = useState("");
    const [joined, setJoined] = useState("all");
    const [sort, setSort] = useState("newest");
    const [page, setPage] = useState(1);
    const [selected, setSelected] = useState<Set<string>>(new Set());
    const [openRow, setOpenRow] = useState<ICustomerRow | null>(null);
    const [confirm, setConfirm] = useState<ICustomerRow[] | null>(null);
    const [bulkOpen, setBulkOpen] = useState(false);
    const [exporting, setExporting] = useState(false);

    const update = useUpdateCustomer();

    useEffect(() => {
        const t = setTimeout(() => { setDebounced(search.trim()); setPage(1); setSelected(new Set()); }, 300);
        return () => clearTimeout(t);
    }, [search]);

    const filters: CustomerFilters = useMemo(
        () => ({ page, search: debounced || undefined, status: tab === "all" ? undefined : tab, sort, ...joinedDates(joined) }),
        [page, debounced, tab, sort, joined],
    );
    const { data, isLoading, isFetching, isError, error, refetch } = useCustomerList(filters);
    const customers = data?.customers ?? [];
    const counts = data?.counts;
    const serverMessage = (error as AxiosError<ApiError> | null)?.response?.data?.message;

    const resetPaging = () => { setPage(1); setSelected(new Set()); };
    const selectedRows = customers.filter((c) => selected.has(c._id));
    const allSelected = customers.length > 0 && selectedRows.length === customers.length;

    const toggle = (id: string) => setSelected((prev) => { const next = new Set(prev); if (next.has(id)) next.delete(id); else next.add(id); return next; });
    const toggleAll = () => setSelected(allSelected ? new Set() : new Set(customers.map((c) => c._id)));

    // block or unblock one or many customers
    const setBlocked = async (rows: ICustomerRow[], isBlocked: boolean) => {
        try {
            await Promise.all(rows.map((c) => update.mutateAsync({ id: c._id, payload: { isBlocked } })));
            toast.success(rows.length === 1 ? (isBlocked ? "Customer blocked" : "Customer unblocked") : `${rows.length} customers ${isBlocked ? "blocked" : "unblocked"}`);
            setSelected(new Set());
            setConfirm(null);
            setOpenRow(null);
        } catch {
            setConfirm(null); // the error message is already shown
        }
    };

    const saveBlob = (blob: Blob, name: string) => {
        const link = document.createElement("a");
        link.href = URL.createObjectURL(blob);
        link.download = name;
        link.click();
        URL.revokeObjectURL(link.href);
    };

    const exportAll = async () => {
        setExporting(true);
        try {
            const { page: _page, ...rest } = filters; // eslint-disable-line @typescript-eslint/no-unused-vars
            saveBlob(await adminCustomerService.exportCsv(rest), "aurelle-customers.csv");
        } catch {
            toast.error("Could not download the customers");
        } finally {
            setExporting(false);
        }
    };

    const exportSelected = () => {
        const cell = (v: unknown) => `"${String(v ?? "").replace(/"/g, '""')}"`;
        const lines = [["name", "email", "phone", "city", "orders", "total_spent", "joined", "status"], ...selectedRows.map((c) => [c.name, c.email, c.phoneNumber, c.city, c.orders, c.spent.toFixed(2), shortDate(c.createdAt), STATUS_LABEL[c.status]])];
        saveBlob(new Blob([`\uFEFF${lines.map((l) => l.map(cell).join(",")).join("\n")}`], { type: "text/csv" }), "aurelle-selected-customers.csv");
    };

    // stat cards
    const total = counts?.all ?? 0;
    const totalGrowth = data ? growth(total, data.summary.before_this_month) : null;
    const newGrowth = data ? growth(data.summary.new_this_month, data.summary.new_last_month) : null;
    const pct = (n: number | null) => (n === null ? "No earlier data" : `${n > 0 ? "+" : ""}${n}% vs last month`);
    const tone = (n: number | null) => (n === null ? "muted" : n >= 0 ? "good" : "bad");

    const from = (page - 1) * 10 + 1;
    const hasFilters = Boolean(debounced) || tab !== "all" || joined !== "all";

    return (
        <div>

            <PageTitle title="Customers" text="Manage and understand your customer base" />

            {/* summary */}
            <StatGrid>
                <StatCard icon={Users} label="Total Customers" value={data ? total.toLocaleString("en-US") : "-"} note={pct(totalGrowth)} noteTone={tone(totalGrowth)} />
                <StatCard icon={UserPlus} label="New This Month" value={data ? data.summary.new_this_month.toLocaleString("en-US") : "-"} note={pct(newGrowth)} noteTone={tone(newGrowth)} />
                <StatCard icon={UserCheck} label="Active Customers" value={counts ? counts.active.toLocaleString("en-US") : "-"} note={total > 0 && counts ? `${Math.round((counts.active / total) * 100)}% active` : "-"} />
                <StatCard icon={UserX} label="Blocked" value={counts ? counts.blocked.toLocaleString("en-US") : "-"} note={counts && counts.blocked > 0 ? "Needs review" : "No one is blocked"} noteTone={counts && counts.blocked > 0 ? "bad" : "muted"} />
            </StatGrid>

            {/* tabs */}
            <div className="mb-3 flex gap-6 overflow-x-auto border-b border-[#E3D5CA]" role="tablist">
                {TABS.map((t) => (
                    <button
                        key={t.key}
                        type="button"
                        role="tab"
                        aria-selected={tab === t.key}
                        onClick={() => { setTab(t.key); resetPaging(); }}
                        className={`-mb-px whitespace-nowrap border-b-2 px-0.5 pb-2.5 pt-1 text-sm font-medium transition-colors ${tab === t.key ? "border-[#A8757B] text-[#A8757B]" : "border-transparent text-[#766D66] hover:text-[#171515]"}`}
                    >
                        {t.label}{counts ? ` (${counts[t.key].toLocaleString("en-US")})` : ""}
                    </button>
                ))}
            </div>

            {/* filters */}
            <div className="mb-3 flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center">
                <SearchBox value={search} onChange={setSearch} placeholder="Search name, email, phone..." />
                <label className="relative">
                    <span className="sr-only">Joined date</span>
                    <CalendarDays size={14} className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-[#766D66]" aria-hidden="true" />
                    <select value={joined} onChange={(e) => { setJoined(e.target.value); resetPaging(); }} className={`${inputClass} !w-auto pl-8`}>
                        {JOINED.map((j) => <option key={j.key} value={j.key}>Joined: {j.label}</option>)}
                    </select>
                </label>
                <label className="relative">
                    <span className="sr-only">Sort by</span>
                    <ArrowUpDown size={14} className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-[#766D66]" aria-hidden="true" />
                    <select value={sort} onChange={(e) => { setSort(e.target.value); resetPaging(); }} className={`${inputClass} !w-auto pl-8`}>
                        {SORTS.map((s) => <option key={s.key} value={s.key}>Sort: {s.label}</option>)}
                    </select>
                </label>
                <div className="relative ml-auto flex gap-2">
                    <button type="button" onClick={() => setBulkOpen((v) => !v)} disabled={selected.size === 0} aria-haspopup="menu" aria-expanded={bulkOpen} className={outlineBtn}>Bulk Actions</button>
                    {bulkOpen && selected.size > 0 && (
                        <>
                            <div className="fixed inset-0 z-10" onClick={() => setBulkOpen(false)} />
                            <div role="menu" className="absolute right-0 top-full z-20 mt-1 w-44 overflow-hidden rounded-lg border border-[#E3D5CA] bg-[#FFFCF9] py-1 text-xs shadow-lg">
                                <button type="button" role="menuitem" onClick={() => { exportSelected(); setBulkOpen(false); }} className="block w-full px-3 py-1.5 text-left hover:bg-[#F5EFE8]">Export selected</button>
                                <button type="button" role="menuitem" onClick={() => { setBulkOpen(false); setBlocked(selectedRows.filter((c) => c.status === "BLOCKED"), false); }} className="block w-full px-3 py-1.5 text-left hover:bg-[#F5EFE8]">Unblock selected</button>
                                <button type="button" role="menuitem" onClick={() => { setBulkOpen(false); setConfirm(selectedRows.filter((c) => c.status !== "BLOCKED")); }} className="block w-full px-3 py-1.5 text-left text-red-600 hover:bg-[#F5EFE8]">Block selected</button>
                            </div>
                        </>
                    )}
                    <button type="button" onClick={exportAll} disabled={exporting || !data || customers.length === 0} className={primaryBtn}><Download size={14} aria-hidden="true" /> {exporting ? "Preparing…" : "Export CSV"}</button>
                </div>
            </div>

            {/* table */}
            <Card className={`overflow-hidden transition-opacity ${isFetching && !isLoading ? "opacity-70" : ""}`}>
                {isLoading ? (
                    <div className="space-y-3 p-4" aria-busy="true" aria-label="Loading customers">{[0, 1, 2, 3, 4, 5].map((i) => <Skeleton key={i} className="h-10" />)}</div>
                ) : isError ? (
                    <div className="flex flex-col items-center gap-3 px-6 py-14 text-center">
                        <TriangleAlert size={30} className="text-red-600" aria-hidden="true" />
                        <p className="text-base font-semibold">We couldn’t load the customers</p>
                        <p className="max-w-sm text-xs text-[#766D66]">{serverMessage || "Check your connection and try again."}</p>
                        <button type="button" onClick={() => refetch()} className={primaryBtn}><RefreshCw size={14} aria-hidden="true" /> Try again</button>
                    </div>
                ) : customers.length === 0 ? (
                    <div className="flex flex-col items-center gap-2 px-6 py-14 text-center">
                        <Inbox size={30} className="text-[#A8757B]" aria-hidden="true" />
                        <p className="text-base font-semibold">{hasFilters ? "No customers found" : "No customers yet"}</p>
                        <p className="text-xs text-[#766D66]">{hasFilters ? "Try a different search" : "Customers appear here after they register."}</p>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[960px] text-left text-sm">
                            <thead className="border-b border-[#E3D5CA] bg-[#F5EFE8] text-xs uppercase tracking-[0.1em] text-[#766D66]">
                                <tr>
                                    <th scope="col" className="w-10 px-3 py-2.5"><input type="checkbox" checked={allSelected} onChange={toggleAll} aria-label="Select all customers on this page" className="accent-[#A8757B]" /></th>
                                    <th scope="col" className="px-3 py-2.5 font-medium">Customer</th>
                                    <th scope="col" className="px-3 py-2.5 font-medium">Phone</th>
                                    <th scope="col" className="px-3 py-2.5 font-medium">City</th>
                                    <th scope="col" className="px-3 py-2.5 font-medium">Orders</th>
                                    <th scope="col" className="px-3 py-2.5 font-medium">Total Spent</th>
                                    <th scope="col" className="px-3 py-2.5 font-medium">Joined</th>
                                    <th scope="col" className="px-3 py-2.5 font-medium">Status</th>
                                    <th scope="col" className="px-3 py-2.5 font-medium">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-[#EEE3DA]">
                                {customers.map((c) => (
                                    <tr key={c._id} onClick={() => setOpenRow(c)} className={`cursor-pointer transition-colors hover:bg-[#F5EFE8] ${selected.has(c._id) ? "bg-[#F5EFE8]" : ""}`}>
                                        <td className="px-3 py-2" onClick={(e) => e.stopPropagation()}>
                                            <input type="checkbox" checked={selected.has(c._id)} onChange={() => toggle(c._id)} aria-label={`Select ${c.name}`} className="accent-[#A8757B]" />
                                        </td>
                                        <td className="px-3 py-2">
                                            <div className="flex items-center gap-2.5">
                                                <Avatar c={c} />
                                                <div className="min-w-0">
                                                    <p className="truncate font-medium">{c.name}</p>
                                                    <p className="truncate text-xs text-[#766D66]">{c.email}</p>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="whitespace-nowrap px-3 py-2">{c.phoneNumber || "-"}</td>
                                        <td className="px-3 py-2">{c.city || "-"}</td>
                                        <td className="px-3 py-2">{c.orders}</td>
                                        <td className="whitespace-nowrap px-3 py-2 font-medium">{formatMoney(c.spent)}</td>
                                        <td className="whitespace-nowrap px-3 py-2 text-[#766D66]">{shortDate(c.createdAt)}</td>
                                        <td className="px-3 py-2"><StatusBadge status={c.status} /></td>
                                        <td className="px-3 py-2" onClick={(e) => e.stopPropagation()}>
                                            <div className="flex items-center gap-0.5">
                                                <button type="button" onClick={() => setOpenRow(c)} aria-label={`View ${c.name}`} className={iconBtn}><Eye size={16} /></button>
                                                <button type="button" onClick={() => setOpenRow(c)} aria-label={`Edit ${c.name}`} className={iconBtn}><Pencil size={16} /></button>
                                                <button type="button" onClick={() => (c.status === "BLOCKED" ? setBlocked([c], false) : setConfirm([c]))} aria-label={c.status === "BLOCKED" ? `Unblock ${c.name}` : `Block ${c.name}`} className={iconBtn}><Ban size={16} /></button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}

                {data && customers.length > 0 && (
                    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E3D5CA] px-4 py-2.5 text-xs text-[#766D66]">
                        <span>
                            {selected.size > 0 ? (
                                <>Selected: {selected.size} customer{selected.size === 1 ? "" : "s"} <button type="button" onClick={() => setSelected(new Set())} className="ml-2 text-[#A8757B] hover:underline">Clear</button></>
                            ) : (
                                "Select rows to use bulk actions"
                            )}
                        </span>
                        <Pagination
                            className="flex-1"
                            page={page}
                            pages={data.pages}
                            onPage={(n) => { setPage(n); setSelected(new Set()); }}
                            summary={<>Showing {from}–{from + customers.length - 1} of {data.total.toLocaleString("en-US")} customers</>}
                        />
                    </div>
                )}
            </Card>

            {openRow && <CustomerDrawer row={openRow} onClose={() => setOpenRow(null)} onBlock={(c) => setConfirm([c])} onUnblock={(c) => setBlocked([c], false)} />}

            {/* confirm before blocking */}
            {confirm && confirm.length > 0 && (
                <Modal title={confirm.length === 1 ? "Block this customer?" : `Block ${confirm.length} customers?`} onClose={() => setConfirm(null)}>
                    <p className="text-xs text-[#766D66]">
                        {confirm.length === 1 ? <><span className="font-medium text-[#171515]">{confirm[0].name}</span> will be logged out and cannot sign in or order</> : "These customers will be logged out and cannot sign in or order"} until you unblock {confirm.length === 1 ? "them" : "them"}. Their past orders stay as they are.
                    </p>
                    <div className="mt-5 flex justify-end gap-2">
                        <button type="button" onClick={() => setConfirm(null)} className={outlineBtn}>Cancel</button>
                        <button type="button" onClick={() => setBlocked(confirm, true)} disabled={update.isPending} className={`${dangerButtonClass} inline-flex items-center gap-2`}>Block</button>
                    </div>
                </Modal>
            )}
        </div>
    );
};

export default AdminCustomersPage;
