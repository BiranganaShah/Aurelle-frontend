import { useEffect, useMemo, useState, type ReactNode } from "react";
import { useSearchParams } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import { Ban, CalendarDays, Check, CheckCircle2, Clock, Download, Eye, Inbox, Pencil, RefreshCw, ShoppingBag, TriangleAlert, Wallet, X, XCircle } from "lucide-react";
import toast from "react-hot-toast";
import type { AxiosError } from "axios";
import { useAdminStats, useCheckPayment, useClearCancelledOrders, useDeleteOrder, useUpdateOrder } from "../../../hook/api/useAdmin";
import { useOrderList } from "../../../hook/api/useAdminOrderList";
import { adminService } from "../../../services/adminService";
import RefundItemsBox from "../../../components/admin/RefundItemsBox";
import { Pagination, SearchBox, StatCard, StatGrid } from "../../../components/admin/kit";
import { Badge, Card, Field, Modal, ORDER_STATUSES, PAYMENT_STATUSES, buttonClass, dangerButtonClass, ghostButtonClass, inputClass, label, shortId } from "../../../components/admin/ui";
import { COUNTRIES } from "../../../constants/countries";
import { formatMoney } from "../../../utils/format";
import { printOrderDocument } from "../../../utils/printInvoice";
import type { IAdminOrder, OrderStatus, UpdateOrderPayload } from "../../../types/admin";
import type { ApiError } from "../../../types/error";

// Orders page for the Aurelle admin panel, using the real orders from GET /admin/orders.
// Replace src/app/dashboard/orders/AdminOrdersPage.tsx with this file.
// The date range filter needs the small change in backend adminService.listOrders (see the message).

const CANCELLABLE: OrderStatus[] = ["PLACED", "CONFIRMED", "PROCESSING", "SHIPPED", "OUT_FOR_DELIVERY"];
const FLOW: OrderStatus[] = ["PLACED", "CONFIRMED", "PROCESSING", "SHIPPED", "OUT_FOR_DELIVERY", "DELIVERED"];
const BULK_STATUSES: OrderStatus[] = ["CONFIRMED", "PROCESSING", "SHIPPED", "OUT_FOR_DELIVERY", "DELIVERED"];

const RANGES = [
    { key: "all", label: "All time" },
    { key: "today", label: "Today" },
    { key: "7d", label: "Last 7 days" },
    { key: "30d", label: "Last 30 days" },
    { key: "month", label: "This month" },
    { key: "year", label: "This year" },
    { key: "custom", label: "Custom" },
];

// ---------- helpers ----------

const TZ = "Asia/Kathmandu";
const DAY = 24 * 60 * 60 * 1000;
const dateText = (time: number) => new Date(time).toLocaleDateString("en-CA", { timeZone: TZ });
const shortDate = (value?: string | null) =>
    value ? new Date(value).toLocaleDateString("en-US", { month: "short", day: "2-digit", year: "numeric", timeZone: TZ }) : "-";
const timeText = (value: string) => new Date(value).toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", timeZone: TZ });
const stamp = (value: string) => `${shortDate(value)}, ${timeText(value)}`;

const rangeDates = (key: string, custom: { from: string; to: string }): { from?: string; to?: string } => {
    const today = dateText(Date.now());
    if (key === "today") return { from: today, to: today };
    if (key === "7d") return { from: dateText(Date.now() - 6 * DAY), to: today };
    if (key === "30d") return { from: dateText(Date.now() - 29 * DAY), to: today };
    if (key === "month") return { from: `${today.slice(0, 7)}-01`, to: today };
    if (key === "year") return { from: `${today.slice(0, 4)}-01-01`, to: today };
    if (key === "custom") return custom;
    return {};
};

const itemCount = (o: IAdminOrder) => o.items.reduce((n, i) => n + i.quantity, 0);

// buttons are the same as on every other admin page
const primaryBtn = `${buttonClass} inline-flex items-center justify-center gap-2`;
const outlineBtn = `${ghostButtonClass} inline-flex items-center justify-center gap-2`;
const dangerBtn = `${dangerButtonClass} inline-flex items-center justify-center gap-2`;
const iconBtn = "rounded-md p-1.5 text-[#766D66] transition-colors hover:bg-[#F1E4DA] hover:text-[#A8757B] disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-[#766D66]";

const Skeleton = ({ className }: { className: string }) => <div className={`animate-pulse rounded-md bg-[#EADBD0] ${className}`} />;

const Block = ({ title, children }: { title: string; children: ReactNode }) => (
    <div className="min-w-0">
        <p className="mb-1 text-xs uppercase tracking-[0.12em] text-[#766D66]">{title}</p>
        <div className="text-xs leading-5">{children}</div>
    </div>
);

const MoneyRow = ({ name, value, tone }: { name: string; value: string; tone?: "red" }) => (
    <div className="flex justify-between py-0.5 text-xs"><span className="text-[#766D66]">{name}</span><span className={tone === "red" ? "text-red-600" : ""}>{value}</span></div>
);

// ---------- order timeline ----------

const Timeline = ({ order }: { order: IAdminOrder }) => {
    const history = order.status_history ?? [];
    const entry = (s: OrderStatus) => [...history].reverse().find((h) => h.status === s);
    const cancelled = order.order_status === "CANCELLED";
    const steps: OrderStatus[] = cancelled ? history.map((h) => h.status).filter((s, i, all) => all.indexOf(s) === i) : FLOW;

    return (
        <ol>
            {steps.map((s, i) => {
                const h = entry(s);
                const when = h?.updated_at ?? (s === "PLACED" ? order.createdAt : undefined);
                const done = Boolean(when);
                const current = s === order.order_status;
                const last = i === steps.length - 1;
                const bad = s === "CANCELLED";
                const nextDone = !last && Boolean(entry(steps[i + 1]));

                return (
                    <li key={s} className="relative pb-4 pl-7 last:pb-0">
                        {!last && <span aria-hidden="true" className={`absolute left-[7px] top-4 bottom-0 w-px ${nextDone ? "bg-[#A8757B]" : "bg-[#E3D5CA]"}`} />}
                        <span
                            aria-hidden="true"
                            className={`absolute left-0 top-0.5 flex h-4 w-4 items-center justify-center rounded-full ${bad ? "bg-red-500 text-white" : current && !done ? "border-2 border-[#A8757B] bg-white" : done && !current ? "bg-[#A8757B] text-white" : current ? "border-2 border-[#A8757B] bg-white" : "bg-[#E3D5CA] scale-50"}`}
                        >
                            {bad ? <X size={10} /> : done && !current ? <Check size={10} /> : null}
                        </span>
                        <p className={`text-xs ${done || current ? "font-medium" : "text-[#766D66]"}`}>{label(s)}</p>
                        {when ? (
                            <p className="text-xs text-[#766D66]">{stamp(when)}</p>
                        ) : s === "DELIVERED" && order.estimated_delivery_date ? (
                            <p className="text-xs text-[#766D66]">Estimated {shortDate(order.estimated_delivery_date)}</p>
                        ) : null}
                        {h?.note && <p className="text-xs text-[#766D66]">{h.note}</p>}
                        {s === "SHIPPED" && done && (order.courier_name || order.tracking_number) && (
                            <p className="text-xs text-[#766D66]">{[order.courier_name, order.tracking_number].filter(Boolean).join(" · ")}</p>
                        )}
                    </li>
                );
            })}
        </ol>
    );
};

// ---------- order drawer ----------

const OrderDrawer = ({ order, startEditing, onClose, onCancel }: { order: IAdminOrder; startEditing: boolean; onClose: () => void; onCancel: (o: IAdminOrder) => void }) => {
    const update = useUpdateOrder();
    const del = useDeleteOrder();
    const check = useCheckPayment();

    const currentIndex = ORDER_STATUSES.indexOf(order.order_status);
    const nextOptions = ORDER_STATUSES.filter((s) => s !== "CANCELLED" && s !== "PLACED" && ORDER_STATUSES.indexOf(s) > currentIndex);

    const [shown, setShown] = useState(false);
    const [editing, setEditing] = useState(startEditing);
    const [status, setStatus] = useState<string>(nextOptions[0] ?? "");
    const [courier, setCourier] = useState(order.courier_name ?? "");
    const [tracking, setTracking] = useState(order.tracking_number ?? "");
    const [eta, setEta] = useState(order.estimated_delivery_date?.slice(0, 10) ?? "");
    const [note, setNote] = useState("");
    const [confirmDelete, setConfirmDelete] = useState(false);

    useEffect(() => {
        const frame = requestAnimationFrame(() => setShown(true));
        const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
        document.addEventListener("keydown", onKey);
        return () => {
            cancelAnimationFrame(frame);
            document.removeEventListener("keydown", onKey);
        };
    }, [onClose]);

    const closed = order.order_status === "DELIVERED" || order.order_status === "CANCELLED";
    const unpaid = order.payment_status !== "PAID";
    const canCancel = CANCELLABLE.includes(order.order_status);
    // only a cancelled order that was never paid can be deleted (paid / refunded orders are money records)
    const canDelete = order.order_status === "CANCELLED" && (order.payment_status === "PENDING" || order.payment_status === "FAILED");
    const a = order.shipping_address;

    const save = () => {
        const payload: UpdateOrderPayload = {
            order_status: status as UpdateOrderPayload["order_status"],
            note: note.trim() || undefined,
            courier_name: courier.trim() || undefined,
            tracking_number: tracking.trim() || undefined,
            estimated_delivery_date: eta || undefined,
        };
        update.mutate({ id: order._id, payload }, { onSuccess: onClose });
    };

    const actions = (
        <div className="grid grid-cols-2 gap-2">
            <button type="button" onClick={() => setEditing((v) => !v)} className={primaryBtn}>Update Status</button>
            <button type="button" onClick={() => printOrderDocument(order, "invoice")} className={outlineBtn}>Print Invoice</button>
        </div>
    );

    return (
        <div className="fixed inset-0 z-50" role="dialog" aria-modal="true" aria-label={`Order ${shortId(order._id)}`}>
            <div className="absolute inset-0 bg-[#30202B]/30" onClick={onClose} />
            <aside className={`absolute inset-y-0 right-0 flex w-full flex-col border-l border-[#E3D5CA] bg-[#FFFCF9] shadow-xl transition-transform duration-300 sm:w-[420px] ${shown ? "translate-x-0" : "translate-x-full"}`}>
                <div className="flex items-start justify-between gap-3 border-b border-[#E3D5CA] px-5 py-3">
                    <div>
                        <h2 className="text-lg font-semibold">Order {shortId(order._id)}</h2>
                        <p className="text-xs text-[#766D66]">Placed {stamp(order.createdAt)}</p>
                        <div className="mt-1 flex gap-1.5"><Badge value={order.order_status} /><Badge value={order.payment_status} kind="payment" /></div>
                    </div>
                    <button type="button" onClick={onClose} aria-label="Close" className={iconBtn}><X size={18} /></button>
                </div>

                <div className="flex-1 space-y-4 overflow-y-auto px-5 py-4">
                    {actions}

                    {editing && (
                        <div className="rounded-lg border border-[#E3D5CA] bg-[#F5EFE8] p-3">
                            {closed ? (
                                <p className="text-xs text-[#766D66]">This order is {label(order.order_status).toLowerCase()} and cannot be changed anymore.</p>
                            ) : unpaid ? (
                                <div className="space-y-2 text-xs text-[#766D66]">
                                    <p>This order is not paid yet, so it cannot be processed. {canCancel ? "You can still cancel it." : ""}</p>
                                    {order.payment_status === "PENDING" && (
                                        <button type="button" disabled={check.isPending} onClick={() => check.mutate(order._id)} className={outlineBtn}>{check.isPending ? "Checking..." : "Check payment with Stripe"}</button>
                                    )}
                                </div>
                            ) : (
                                <div className="grid gap-2.5 sm:grid-cols-2">
                                    <Field label="New status">
                                        <select value={status} onChange={(e) => setStatus(e.target.value)} className={inputClass}>
                                            {nextOptions.map((s) => <option key={s} value={s}>{label(s)}</option>)}
                                        </select>
                                    </Field>
                                    <Field label="Estimated delivery"><input type="date" value={eta} onChange={(e) => setEta(e.target.value)} className={inputClass} /></Field>
                                    <Field label="Courier"><input value={courier} onChange={(e) => setCourier(e.target.value)} placeholder="e.g. DHL" className={inputClass} /></Field>
                                    <Field label="Tracking number"><input value={tracking} onChange={(e) => setTracking(e.target.value)} className={inputClass} /></Field>
                                    <div className="sm:col-span-2"><Field label="Note for the customer (optional)"><input value={note} onChange={(e) => setNote(e.target.value)} className={inputClass} /></Field></div>
                                    <div className="sm:col-span-2">
                                        <button type="button" disabled={update.isPending || !status} onClick={save} className={`${primaryBtn} w-full`}>{update.isPending ? "Saving..." : "Update and email customer"}</button>
                                    </div>
                                </div>
                            )}
                        </div>
                    )}

                    <Block title="Order Timeline"><Timeline order={order} /></Block>

                    <hr className="border-[#EEE3DA]" />
                    <div className="grid grid-cols-2 gap-4">
                        <Block title="Customer Info">
                            <p className="font-medium">{a.full_name}</p>
                            <p className="break-words text-[#766D66]">{a.email}</p>
                            <p className="text-[#766D66]">{a.phone}</p>
                        </Block>
                        <Block title="Shipping Address">
                            <p>{a.address}</p>
                            <p>{a.city}{a.postal_code ? `, ${a.postal_code}` : ""}</p>
                            <p>{a.country ?? a.country_code}</p>
                        </Block>
                    </div>

                    <hr className="border-[#EEE3DA]" />
                    <Block title="Items / Products">
                        <ul className="space-y-2.5">
                            {order.items.map((item, i) => (
                                <li key={i} className="flex items-center gap-3">
                                    <img src={item.product_image} alt="" className="h-11 w-11 shrink-0 rounded-md bg-[#EADFD5] object-cover" />
                                    <div className="min-w-0">
                                        <p className="truncate font-medium">{item.product_name}</p>
                                        <p className="text-xs text-[#766D66]">
                                            {[item.color, item.size && item.size !== "One Size" ? item.size : ""].filter(Boolean).join(" · ")}{item.color || (item.size && item.size !== "One Size") ? " · " : ""}Qty: {item.quantity} · {formatMoney(item.price * item.quantity)}
                                            {item.refunded_quantity ? <span className="text-amber-700"> · {item.refunded_quantity} refunded</span> : null}
                                        </p>
                                    </div>
                                </li>
                            ))}
                        </ul>
                    </Block>

                    {order.payment_status === "PAID" && order.order_status !== "CANCELLED" && (
                        // a new key puts the boxes back to 0 after every refund
                        <RefundItemsBox key={`${order._id}-${order.refunded_amount ?? 0}`} order={order} />
                    )}

                    <hr className="border-[#EEE3DA]" />
                    <div className="grid grid-cols-2 gap-4">
                        <Block title="Payment Method"><p>Online (Stripe)</p></Block>
                        <Block title="Status"><Badge value={order.payment_status} kind="payment" /></Block>
                    </div>

                    <hr className="border-[#EEE3DA]" />
                    <div>
                        <MoneyRow name="Subtotal" value={formatMoney(order.subtotal)} />
                        <MoneyRow name="Delivery Charge" value={formatMoney(order.shipping_charge)} />
                        {order.discount_amount ? <MoneyRow name={`Discount${order.coupon_code ? ` (${order.coupon_code})` : ""}`} value={`-${formatMoney(order.discount_amount)}`} tone="red" /> : null}
                        <div className="mt-1 flex justify-between border-t border-[#E3D5CA] pt-2 text-base font-semibold"><span>Total</span><span>{formatMoney(order.total_amount)}</span></div>
                        {order.refunded_amount ? <MoneyRow name="Refunded" value={`-${formatMoney(order.refunded_amount)}`} tone="red" /> : null}
                    </div>

                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs">
                        <button type="button" onClick={() => printOrderDocument(order, "packing")} className="text-[#A8757B] hover:underline">Print packing slip</button>
                        {canCancel && <button type="button" onClick={() => onCancel(order)} className="text-red-600 hover:underline">Cancel order</button>}
                        {canDelete && !confirmDelete && <button type="button" onClick={() => setConfirmDelete(true)} className="text-red-600 hover:underline">Delete this order</button>}
                        {canDelete && confirmDelete && (
                            <span className="flex flex-wrap items-center gap-2">
                                <span className="text-red-600">This cannot be undone. Sure?</span>
                                <button type="button" disabled={del.isPending} onClick={() => del.mutate(order._id, { onSuccess: onClose })} className={`${dangerBtn} px-2 py-1 text-xs`}>Yes, delete</button>
                                <button type="button" onClick={() => setConfirmDelete(false)} className={`${outlineBtn} px-2 py-1 text-xs`}>No</button>
                            </span>
                        )}
                    </div>
                </div>

                <div className="border-t border-[#E3D5CA] px-5 py-3">{actions}</div>
            </aside>
        </div>
    );
};

// ---------- page ----------

const AdminOrdersPage = () => {
    const qc = useQueryClient();
    const [params, setParams] = useSearchParams();
    const status = params.get("status") ?? "";
    const payment = params.get("payment") ?? "";
    const country = params.get("country") ?? "";
    const urlSearch = params.get("search");

    const [page, setPage] = useState(1);
    const [search, setSearch] = useState(urlSearch ?? "");
    const [debounced, setDebounced] = useState(urlSearch ?? "");
    const [range, setRange] = useState("all");
    const [custom, setCustom] = useState(() => ({ from: dateText(Date.now() - 13 * DAY), to: dateText(Date.now()) }));
    const [selected, setSelected] = useState<Set<string>>(new Set());
    const [openId, setOpenId] = useState<string | null>(null);
    const [openEditing, setOpenEditing] = useState(false);
    const [cancelOrder, setCancelOrder] = useState<IAdminOrder | null>(null);
    const [bulkTarget, setBulkTarget] = useState<OrderStatus | null>(null);
    const [bulkOpen, setBulkOpen] = useState(false);
    const [working, setWorking] = useState(false);
    const [exporting, setExporting] = useState(false);

    const update = useUpdateOrder();
    const clearCancelled = useClearCancelledOrders();
    const { data: stats } = useAdminStats();

    // the search box in the header opens this page with ?search=...
    useEffect(() => {
        if (urlSearch !== null) {
            setSearch(urlSearch);
            setDebounced(urlSearch);
            setPage(1);
        }
    }, [urlSearch]);

    useEffect(() => {
        const t = setTimeout(() => { setDebounced(search.trim()); setPage(1); setSelected(new Set()); }, 300);
        return () => clearTimeout(t);
    }, [search]);

    const dates = rangeDates(range, custom);
    const filters = useMemo(
        () => ({ page, status, payment, country, search: debounced, from: dates.from, to: dates.to }),
        // eslint-disable-next-line react-hooks/exhaustive-deps
        [page, status, payment, country, debounced, range, custom.from, custom.to],
    );
    const { data, isLoading, isFetching, isError, error, refetch } = useOrderList(filters);
    const orders = data?.orders ?? [];
    const open = orders.find((o) => o._id === openId) ?? null;
    const serverMessage = (error as AxiosError<ApiError> | null)?.response?.data?.message;

    const setFilter = (key: string, value: string) => {
        const next = new URLSearchParams(params);
        if (value) next.set(key, value); else next.delete(key);
        setParams(next, { replace: true });
        setPage(1);
        setSelected(new Set());
    };

    // numbers for the cards and the tabs (all orders, not only the filtered ones)
    const byStatus = stats?.orders_by_status ?? {};
    const totalOrders = Object.values(byStatus).reduce((n, v) => n + (v ?? 0), 0);
    const percent = (n: number) => (totalOrders > 0 ? `${Math.round((n / totalOrders) * 1000) / 10}% of orders` : "-");

    const selectedOrders = orders.filter((o) => selected.has(o._id));
    const allSelected = orders.length > 0 && selectedOrders.length === orders.length;
    const toggle = (id: string) => setSelected((prev) => { const next = new Set(prev); if (next.has(id)) next.delete(id); else next.add(id); return next; });
    const toggleAll = () => setSelected(allSelected ? new Set() : new Set(orders.map((o) => o._id)));

    const canMove = (o: IAdminOrder, target: OrderStatus) =>
        o.payment_status === "PAID" && o.order_status !== "CANCELLED" && o.order_status !== "DELIVERED" && ORDER_STATUSES.indexOf(target) > ORDER_STATUSES.indexOf(o.order_status);
    const movable = bulkTarget ? selectedOrders.filter((o) => canMove(o, bulkTarget)) : [];

    const applyBulk = async () => {
        if (!bulkTarget) return;
        setWorking(true);
        const results = await Promise.allSettled(movable.map((o) => adminService.updateOrder(o._id, { order_status: bulkTarget as UpdateOrderPayload["order_status"] })));
        const ok = results.filter((r) => r.status === "fulfilled").length;
        const failed = results.length - ok;
        if (ok > 0) toast.success(`${ok} order${ok === 1 ? "" : "s"} updated. The customers have been emailed.`);
        if (failed > 0) toast.error(`${failed} order${failed === 1 ? "" : "s"} could not be updated`);
        qc.invalidateQueries({ queryKey: ["admin"] });
        setWorking(false);
        setBulkTarget(null);
        setSelected(new Set());
    };

    const saveBlob = (blob: Blob, name: string) => {
        const link = document.createElement("a");
        link.href = URL.createObjectURL(blob);
        link.download = name;
        link.click();
        URL.revokeObjectURL(link.href);
    };

    // the server makes the CSV of the orders placed in the dates (All time = the last 12 months)
    const exportCsv = async () => {
        const from = dates.from ?? dateText(Date.now() - 364 * DAY);
        const to = dates.to ?? dateText(Date.now());
        if (from > to) return toast.error("The start date must be before the end date");
        setExporting(true);
        try {
            saveBlob(await adminService.exportReport({ from, to }), `aurelle-orders-${from}-to-${to}.csv`);
        } catch {
            toast.error("Could not download the orders");
        } finally {
            setExporting(false);
        }
    };

    const exportSelected = () => {
        const cell = (v: unknown) => `"${String(v ?? "").replace(/"/g, '""')}"`;
        const rows = [["order", "date", "customer", "email", "items", "total", "payment", "status"], ...selectedOrders.map((o) => [shortId(o._id), stamp(o.createdAt), o.shipping_address.full_name, o.shipping_address.email, itemCount(o), o.total_amount.toFixed(2), label(o.payment_status), label(o.order_status)])];
        saveBlob(new Blob([`\uFEFF${rows.map((r) => r.map(cell).join(",")).join("\n")}`], { type: "text/csv" }), "aurelle-selected-orders.csv");
    };

    const from = (page - 1) * 10 + 1;
    const hasFilters = Boolean(debounced || status || payment || country || range !== "all");
    const tabActive = (value: string) => status === value;
    const countryName = COUNTRIES.find((c) => c.code === country)?.name ?? country;

    return (
        <div>

            <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
                <div>
                    <h1 className="text-2xl font-semibold tracking-tight">Orders</h1>
                    <p className="mt-1 text-sm text-[#766D66]">Manage and track customer orders</p>
                </div>
                <button
                    type="button"
                    disabled={clearCancelled.isPending}
                    onClick={() => { if (window.confirm("Delete all cancelled orders that were never paid? This cannot be undone.")) clearCancelled.mutate(); }}
                    className={outlineBtn}
                >
                    {clearCancelled.isPending ? "Deleting..." : "Delete cancelled (unpaid)"}
                </button>
            </div>

            {/* summary */}
            <StatGrid cols={5}>
                <StatCard icon={ShoppingBag} label="Total Orders" value={stats ? totalOrders.toLocaleString("en-US") : "-"} note="All time" />
                <StatCard icon={Clock} label="To Process" value={stats ? stats.orders_to_process.toLocaleString("en-US") : "-"} note={stats && stats.orders_to_process > 0 ? "Paid, needs attention" : "Nothing waiting"} noteTone={stats && stats.orders_to_process > 0 ? "alert" : "muted"} onClick={() => setFilter("status", "PLACED")} />
                <StatCard icon={CheckCircle2} label="Delivered" value={stats ? (byStatus.DELIVERED ?? 0).toLocaleString("en-US") : "-"} note={percent(byStatus.DELIVERED ?? 0)} noteTone="good" />
                <StatCard icon={XCircle} label="Cancelled" value={stats ? (byStatus.CANCELLED ?? 0).toLocaleString("en-US") : "-"} note={percent(byStatus.CANCELLED ?? 0)} noteTone={(byStatus.CANCELLED ?? 0) > 0 ? "bad" : "muted"} />
                <StatCard icon={Wallet} label="Revenue" value={stats ? formatMoney(stats.revenue) : "-"} note={stats ? `From ${stats.paid_orders.toLocaleString("en-US")} paid orders` : "-"} />
            </StatGrid>

            {/* status tabs */}
            <div className="mb-3 flex gap-6 overflow-x-auto border-b border-[#E3D5CA]" role="tablist">
                <button type="button" role="tab" aria-selected={tabActive("")} onClick={() => setFilter("status", "")} className={`-mb-px whitespace-nowrap border-b-2 px-0.5 pb-2.5 pt-1 text-sm font-medium transition-colors ${tabActive("") ? "border-[#A8757B] text-[#A8757B]" : "border-transparent text-[#766D66] hover:text-[#171515]"}`}>
                    All{stats ? ` (${totalOrders.toLocaleString("en-US")})` : ""}
                </button>
                {ORDER_STATUSES.map((s) => (
                    <button key={s} type="button" role="tab" aria-selected={tabActive(s)} onClick={() => setFilter("status", s)} className={`-mb-px whitespace-nowrap border-b-2 px-0.5 pb-2.5 pt-1 text-sm font-medium transition-colors ${tabActive(s) ? "border-[#A8757B] text-[#A8757B]" : "border-transparent text-[#766D66] hover:text-[#171515]"}`}>
                        {label(s)}{stats ? ` (${(byStatus[s] ?? 0).toLocaleString("en-US")})` : ""}
                    </button>
                ))}
            </div>

            {/* filters */}
            <div className="mb-3 flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center">
                <SearchBox value={search} onChange={setSearch} placeholder="Search order ID, customer..." />
                <label className="relative">
                    <span className="sr-only">Date range</span>
                    <CalendarDays size={14} className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-[#766D66]" aria-hidden="true" />
                    <select value={range} onChange={(e) => { setRange(e.target.value); setPage(1); setSelected(new Set()); }} className={`${inputClass} !w-auto pl-8`}>
                        {RANGES.map((r) => <option key={r.key} value={r.key}>{r.key === "all" ? "Date: All time" : r.label}</option>)}
                    </select>
                </label>
                {range === "custom" && (
                    <span className="flex items-center gap-1.5">
                        <input type="date" value={custom.from} max={custom.to} onChange={(e) => setCustom((c) => ({ ...c, from: e.target.value }))} aria-label="From date" className={`${inputClass} !w-auto`} />
                        <span className="text-xs text-[#766D66]">to</span>
                        <input type="date" value={custom.to} min={custom.from} onChange={(e) => setCustom((c) => ({ ...c, to: e.target.value }))} aria-label="To date" className={`${inputClass} !w-auto`} />
                    </span>
                )}
                <select value={payment} onChange={(e) => setFilter("payment", e.target.value)} aria-label="Payment status" className={`${inputClass} !w-auto`}>
                    <option value="">Payment: All</option>
                    {PAYMENT_STATUSES.map((s) => <option key={s} value={s}>Payment: {label(s)}</option>)}
                </select>
                {country && (
                    <button type="button" onClick={() => setFilter("country", "")} className="inline-flex items-center gap-1 rounded-full bg-[#F1E4DA] px-2.5 py-1 text-xs text-[#8A5A60]" aria-label={`Remove country filter ${countryName}`}>
                        {countryName} <X size={12} />
                    </button>
                )}
                <div className="relative ml-auto flex gap-2">
                    <button type="button" onClick={() => setBulkOpen((v) => !v)} disabled={selected.size === 0} aria-haspopup="menu" aria-expanded={bulkOpen} className={outlineBtn}>Bulk Actions</button>
                    {bulkOpen && selected.size > 0 && (
                        <>
                            <div className="fixed inset-0 z-10" onClick={() => setBulkOpen(false)} />
                            <div role="menu" className="absolute right-0 top-full z-20 mt-1 w-44 overflow-hidden rounded-lg border border-[#E3D5CA] bg-[#FFFCF9] py-1 text-xs shadow-lg">
                                <button type="button" role="menuitem" onClick={() => { exportSelected(); setBulkOpen(false); }} className="block w-full px-3 py-1.5 text-left hover:bg-[#F5EFE8]">Export selected</button>
                                <button type="button" role="menuitem" onClick={() => { setSelected(new Set()); setBulkOpen(false); }} className="block w-full px-3 py-1.5 text-left hover:bg-[#F5EFE8]">Clear selection</button>
                            </div>
                        </>
                    )}
                    <button type="button" onClick={exportCsv} disabled={exporting} title="Orders placed in the chosen dates (All time = last 12 months)" className={primaryBtn}><Download size={14} aria-hidden="true" /> {exporting ? "Preparing…" : "Export CSV"}</button>
                </div>
            </div>

            {/* table */}
            <Card className={`overflow-hidden transition-opacity ${isFetching && !isLoading ? "opacity-70" : ""}`}>
                {isLoading ? (
                    <div className="space-y-3 p-4" aria-busy="true" aria-label="Loading orders">{[0, 1, 2, 3, 4, 5].map((i) => <Skeleton key={i} className="h-10" />)}</div>
                ) : isError ? (
                    <div className="flex flex-col items-center gap-3 px-6 py-14 text-center">
                        <TriangleAlert size={30} className="text-red-600" aria-hidden="true" />
                        <p className="text-base font-semibold">We couldn’t load the orders</p>
                        <p className="max-w-sm text-xs text-[#766D66]">{serverMessage || "Check your connection and try again."}</p>
                        <button type="button" onClick={() => refetch()} className={primaryBtn}><RefreshCw size={14} aria-hidden="true" /> Try again</button>
                    </div>
                ) : orders.length === 0 ? (
                    <div className="flex flex-col items-center gap-2 px-6 py-14 text-center">
                        <Inbox size={30} className="text-[#A8757B]" aria-hidden="true" />
                        <p className="text-base font-semibold">{hasFilters ? "No orders found" : "No orders yet"}</p>
                        <p className="text-xs text-[#766D66]">{hasFilters ? "Try a different search" : "Orders appear here when customers check out."}</p>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[980px] text-left text-sm">
                            <thead className="border-b border-[#E3D5CA] bg-[#F5EFE8] text-xs uppercase tracking-[0.1em] text-[#766D66]">
                                <tr>
                                    <th scope="col" className="w-10 px-3 py-2.5"><input type="checkbox" checked={allSelected} onChange={toggleAll} aria-label="Select all orders on this page" className="accent-[#A8757B]" /></th>
                                    <th scope="col" className="px-3 py-2.5 font-medium">Order ID</th>
                                    <th scope="col" className="px-3 py-2.5 font-medium">Customer</th>
                                    <th scope="col" className="px-3 py-2.5 font-medium">Date</th>
                                    <th scope="col" className="px-3 py-2.5 font-medium">Items</th>
                                    <th scope="col" className="px-3 py-2.5 font-medium">Total</th>
                                    <th scope="col" className="px-3 py-2.5 font-medium">Payment</th>
                                    <th scope="col" className="px-3 py-2.5 font-medium">Order Status</th>
                                    <th scope="col" className="px-3 py-2.5 font-medium">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-[#EEE3DA]">
                                {orders.map((o) => (
                                    <tr key={o._id} onClick={() => { setOpenEditing(false); setOpenId(o._id); }} className={`cursor-pointer transition-colors hover:bg-[#F5EFE8] ${selected.has(o._id) ? "bg-[#F5EFE8]" : ""}`}>
                                        <td className="px-3 py-2" onClick={(e) => e.stopPropagation()}>
                                            <input type="checkbox" checked={selected.has(o._id)} onChange={() => toggle(o._id)} aria-label={`Select order ${shortId(o._id)}`} className="accent-[#A8757B]" />
                                        </td>
                                        <td className="whitespace-nowrap px-3 py-2 font-medium">{shortId(o._id)}</td>
                                        <td className="px-3 py-2"><p className="font-medium">{o.shipping_address.full_name}</p><p className="text-xs text-[#766D66]">{o.shipping_address.email}</p></td>
                                        <td className="whitespace-nowrap px-3 py-2"><p>{shortDate(o.createdAt)}</p><p className="text-xs text-[#766D66]">{timeText(o.createdAt)}</p></td>
                                        <td className="whitespace-nowrap px-3 py-2">{itemCount(o)} item{itemCount(o) === 1 ? "" : "s"}</td>
                                        <td className="whitespace-nowrap px-3 py-2 font-medium">{formatMoney(o.total_amount)}</td>
                                        <td className="px-3 py-2"><Badge value={o.payment_status} kind="payment" /></td>
                                        <td className="px-3 py-2"><Badge value={o.order_status} /></td>
                                        <td className="px-3 py-2" onClick={(e) => e.stopPropagation()}>
                                            <div className="flex items-center gap-0.5">
                                                <button type="button" onClick={() => { setOpenEditing(false); setOpenId(o._id); }} aria-label={`View order ${shortId(o._id)}`} className={iconBtn}><Eye size={16} /></button>
                                                <button type="button" onClick={() => { setOpenEditing(true); setOpenId(o._id); }} aria-label={`Update status of order ${shortId(o._id)}`} className={iconBtn}><Pencil size={16} /></button>
                                                <button type="button" disabled={!CANCELLABLE.includes(o.order_status)} onClick={() => setCancelOrder(o)} aria-label={`Cancel order ${shortId(o._id)}`} className={iconBtn}><Ban size={16} /></button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}

                {data && orders.length > 0 && (
                    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E3D5CA] px-4 py-2.5 text-xs text-[#766D66]">
                        <span className="flex items-center gap-2">
                            {selected.size > 0 ? `${selected.size} item${selected.size === 1 ? "" : "s"} selected` : "Select rows for bulk status"}
                            <select
                                value=""
                                disabled={selected.size === 0}
                                onChange={(e) => e.target.value && setBulkTarget(e.target.value as OrderStatus)}
                                aria-label="Bulk status"
                                className={`${inputClass} !w-auto`}
                            >
                                <option value="">Bulk status</option>
                                {BULK_STATUSES.map((s) => <option key={s} value={s}>Mark as {label(s)}</option>)}
                            </select>
                        </span>
                        <Pagination
                            className="flex-1"
                            page={page}
                            pages={data.pages}
                            onPage={(n) => { setPage(n); setSelected(new Set()); }}
                            summary={<>Showing {from}–{from + orders.length - 1} of {data.total.toLocaleString("en-US")} orders</>}
                        />
                    </div>
                )}
            </Card>

            {open && <OrderDrawer key={open._id + open.updatedAt} order={open} startEditing={openEditing} onClose={() => setOpenId(null)} onCancel={setCancelOrder} />}

            {/* confirm before cancelling */}
            {cancelOrder && (
                <Modal title={`Cancel order ${shortId(cancelOrder._id)}?`} onClose={() => setCancelOrder(null)}>
                    <p className="text-xs text-[#766D66]">
                        {cancelOrder.payment_status === "PAID" ? "The customer will be refunded and emailed. " : "The customer will be emailed. "}This cannot be undone.
                    </p>
                    <div className="mt-5 flex justify-end gap-2">
                        <button type="button" onClick={() => setCancelOrder(null)} className={outlineBtn}>Keep order</button>
                        <button
                            type="button"
                            disabled={update.isPending}
                            onClick={() => update.mutate({ id: cancelOrder._id, payload: { order_status: "CANCELLED" } }, { onSuccess: () => { setCancelOrder(null); setOpenId(null); } })}
                            className={dangerBtn}
                        >
                            {update.isPending ? "Cancelling..." : "Yes, cancel order"}
                        </button>
                    </div>
                </Modal>
            )}

            {/* confirm before a bulk status update */}
            {bulkTarget && (
                <Modal title={`Mark as ${label(bulkTarget)}?`} onClose={() => setBulkTarget(null)}>
                    <p className="text-xs text-[#766D66]">
                        {movable.length} of {selectedOrders.length} selected order{selectedOrders.length === 1 ? "" : "s"} will be updated and each customer will be emailed.
                        {selectedOrders.length - movable.length > 0 ? " The others are skipped (unpaid, cancelled, delivered or already past this step)." : ""}
                    </p>
                    <div className="mt-5 flex justify-end gap-2">
                        <button type="button" onClick={() => setBulkTarget(null)} className={outlineBtn}>Cancel</button>
                        <button type="button" disabled={working || movable.length === 0} onClick={applyBulk} className={primaryBtn}>{working ? "Updating..." : `Update ${movable.length} order${movable.length === 1 ? "" : "s"}`}</button>
                    </div>
                </Modal>
            )}
        </div>
    );
};

export default AdminOrdersPage;
