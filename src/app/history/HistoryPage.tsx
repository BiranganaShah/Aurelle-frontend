import { useState } from "react";
import { Link } from "react-router-dom";
import { useMyOrders } from "../../hook/queries/useMyOrders";
import { usePayOrder } from "../../hook/api/useOrder";
import { formatMoney, formatShortDate, formatTime, formatStatus } from "../../utils/format";
import Navbar from "../../components/layout/user/Navbar";

const PER_PAGE = 5;
const STATUSES = ["ALL", "PLACED", "CONFIRMED", "PROCESSING", "SHIPPED", "OUT_FOR_DELIVERY", "DELIVERED", "CANCELLED"];
const badge = (status: string) =>
    status === "DELIVERED" ? "bg-green-100 text-green-800"
    : status === "CANCELLED" ? "bg-red-100 text-red-700"
    : status === "SHIPPED" || status === "OUT_FOR_DELIVERY" ? "bg-blue-100 text-blue-800"
    : "bg-amber-100 text-amber-800";

const control =
    "rounded-md border border-[#DDCCC0] bg-white/50 px-3 py-2 text-sm outline-none focus:border-[#A8757B]";
const actionButton =
    "rounded-md border border-[#DDCCC0] px-3 py-1.5 text-xs font-medium hover:border-[#171515]";

const HistoryPage = () => {
    const { data: orders = [], isLoading, isError } = useMyOrders();
    const payOrder = usePayOrder();
    const [searchTerm, setSearchTerm] = useState("");
    const [statusFilter, setStatusFilter] = useState("ALL");
    const [period, setPeriod] = useState("ALL");
    const [sort, setSort] = useState("NEWEST");
    const [page, setPage] = useState(1);
    const [openId, setOpenId] = useState<string | null>(null);

    if (isLoading) {
        return (
            <div className="flex min-h-screen items-center justify-center bg-[#F5EFE8]">
                <p className="text-[#171515]">Loading your history...</p>
            </div>
        );
    }

    if (isError) {
        return (
            <div className="flex min-h-screen items-center justify-center bg-[#F5EFE8]">
                <p className="text-red-600">Unable to load your history.</p>
            </div>
        );
    }

    const cutoff = new Date();
    if (period === "30D") cutoff.setDate(cutoff.getDate() - 30);
    if (period === "6M") cutoff.setMonth(cutoff.getMonth() - 6);
    if (period === "YEAR") cutoff.setMonth(0, 1);
    cutoff.setHours(0, 0, 0, 0);

    const term = searchTerm.trim().toLowerCase();

    const filteredOrders = orders
        .filter((order) => {
            const matchesSearch =
                order._id.toLowerCase().includes(term) ||
                order.items.some((item) => item.product_name.toLowerCase().includes(term));
            const matchesStatus = statusFilter === "ALL" || order.order_status === statusFilter;
            const matchesPeriod = period === "ALL" || new Date(order.createdAt) >= cutoff;
            return matchesSearch && matchesStatus && matchesPeriod;
        })
        .sort((a, b) => {
            if (sort === "HIGHEST") return b.total_amount - a.total_amount;
            const diff = new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
            return sort === "NEWEST" ? diff : -diff;
        });

    const totalPages = Math.max(1, Math.ceil(filteredOrders.length / PER_PAGE));
    const currentPage = Math.min(page, totalPages);
    const start = (currentPage - 1) * PER_PAGE;
    const visibleOrders = filteredOrders.slice(start, start + PER_PAGE);

    const activeOrders = orders.filter((order) => order.order_status !== "CANCELLED");
    const sum = (status: string) =>
        activeOrders
            .filter((order) => order.payment_status === status)
            .reduce((total, order) => total + order.total_amount, 0);
    const totalItems = activeOrders.reduce(
        (total, order) => total + order.items.reduce((n, item) => n + item.quantity, 0),
        0
    );
    const lastOrder = orders.reduce<(typeof orders)[number] | undefined>(
        (latest, order) =>
            !latest || new Date(order.createdAt) > new Date(latest.createdAt) ? order : latest,
        undefined
    );

    const cards = [
        { title: "Total Amount Spent", value: formatMoney(sum("PAID")), note: `Pending payment: ${formatMoney(sum("PENDING"))}` },
        { title: "Total Orders", value: `${orders.length} ${orders.length === 1 ? "Order" : "Orders"}`, note: "All-time history" },
        { title: "Total Items Bought", value: `${totalItems} ${totalItems === 1 ? "Item" : "Items"}`, note: "Excluding cancelled orders" },
        {
            title: "Last Order Date",
            value: lastOrder ? formatShortDate(lastOrder.createdAt) : "-",
            note: lastOrder ? `Nepal Time • ${formatTime(lastOrder.createdAt)}` : "No orders yet",
        },
    ];

    return (
        <div className="min-h-screen bg-[#F5EFE8] text-[#171515]">
            <Navbar/>

            <main className="mx-auto max-w-5xl px-5 py-7">
                <p className="text-[12px] uppercase tracking-wide text-[#8A7C72]">Account / Shopping History</p>
                <h1 className="mt-4 font-serif text-3xl md:text-4xl">My Shopping History</h1>
                <p className="mt-1 text-sm text-[#766D66]">Track and manage your curated orders</p>
                <div className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
                    {cards.map((card) => (
                        <div key={card.title} className="rounded-md border border-[#DDCCC0] bg-[#EFE1D7] p-3 md:p-4">
                            <p className="text-[12px] uppercase text-[#766D66]">{card.title}</p>
                            <p className="mt-2 font-serif text-xl">{card.value}</p>
                            <p className="mt-1 text-[12px] text-[#766D66]">{card.note}</p>
                        </div>
                    ))}
                </div>
                <div className="mt-5 flex flex-wrap gap-2">
                    {STATUSES.map((status) => {
                        const count = status === "ALL"
                            ? orders.length
                            : orders.filter((order) => order.order_status === status).length;
                        return (
                            <button
                                key={status}
                                type="button"
                                onClick={() => { setStatusFilter(status); setPage(1); }}
                                className={`rounded-full border px-3 py-1.5 text-xs ${
                                    statusFilter === status
                                        ? "border-[#171515] bg-[#171515] text-white"
                                        : "border-[#DDCCC0] hover:border-[#171515]"
                                }`}
                            >
                                {formatStatus(status)} ({count})
                            </button>
                        );
                    })}
                </div>

                <div className="mt-3 flex flex-col gap-3 sm:flex-row">
                    <input
                        type="search"
                        value={searchTerm}
                        onChange={(e) => { setSearchTerm(e.target.value); setPage(1); }}
                        placeholder="Search by product or Order ID..."
                        aria-label="Search orders"
                        className={`${control} flex-1`}
                    />
                    <select value={period} onChange={(e) => { setPeriod(e.target.value); setPage(1); }} aria-label="Time period" className={control}>
                        <option value="ALL">All Time</option>
                        <option value="30D">Last 30 Days</option>
                        <option value="6M">Last 6 Months</option>
                        <option value="YEAR">This Year</option>
                    </select>
                    <select value={sort} onChange={(e) => { setSort(e.target.value); setPage(1); }} aria-label="Sort orders" className={control}>
                        <option value="NEWEST">Newest First</option>
                        <option value="OLDEST">Oldest First</option>
                        <option value="HIGHEST">Highest Amount</option>
                    </select>
                </div>
                {filteredOrders.length === 0 ? (
                    <div className="mt-4 rounded-lg border border-[#DDCCC0] p-10 text-center">
                        <h2 className="font-serif text-2xl">
                            {orders.length === 0 ? "No shopping history yet" : "No matching orders"}
                        </h2>
                        <p className="mt-2 text-sm text-[#766D66]">
                            {orders.length === 0
                                ? "Your orders will appear here once you make a purchase."
                                : "Try a different search or filter."}
                        </p>
                        {orders.length === 0 && (
                            <Link to="/" className="mt-5 inline-block rounded-md bg-[#171515] px-5 py-2 text-sm text-white">
                                Start Shopping
                            </Link>
                        )}
                    </div>
                ) : (
                    <div className="mt-4 space-y-4">
                        {visibleOrders.map((order) => (
                            <article key={order._id} className="overflow-hidden rounded-lg border border-[#DDCCC0]">
                                <div className="flex flex-wrap items-center justify-between gap-2 bg-[#EFE1D7] px-4 py-2.5">
                                    <p className="break-all text-xs">
                                        Order #{order._id.slice(-8).toUpperCase()} • Placed {formatShortDate(order.createdAt)},{" "}
                                        {formatTime(order.createdAt)} • Payment: Online ({order.payment_status === "PENDING" ? "Pending" : order.payment_status.charAt(0) + order.payment_status.slice(1).toLowerCase()})
                                    </p>
                                    <span className={`rounded-full px-3 py-1 text-[11px] font-semibold ${badge(order.order_status)}`}>
                                        {formatStatus(order.order_status)}
                                    </span>
                                </div>

                                <div className="p-3 md:p-4">
                                    <div className="grid gap-4 md:grid-cols-[1fr_180px_190px]">
                                        <div className="grid content-start gap-3 lg:grid-cols-2">
                                            {order.items.map((item, index) => (
                                                <div key={`${item.product_id}-${index}`} className="flex gap-3">
                                                    <img
                                                        src={item.product_image}
                                                        alt={item.product_name}
                                                        className="h-16 w-14 shrink-0 rounded-md border border-[#DDCCC0] object-cover"
                                                    />
                                                    <div className="min-w-0">
                                                        <h3 className="text-sm font-semibold">{item.product_name}</h3>
                                                        <p className="mt-1 text-[12px] text-[#766D66]">
                                                            Size: {item.size} • Color: {item.color || "N/A"} • Qty: {item.quantity}
                                                        </p>
                                                        <p className="mt-1 text-sm font-semibold">{formatMoney(item.price)}</p>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>

                                        <div className="text-[12px] text-[#766D66]">
                                            <p className="font-semibold text-[#171515]">Delivery:</p>
                                            <p className="text-[#171515]">{order.shipping_address.full_name}</p>
                                            <p>{order.shipping_address.address}, {order.shipping_address.city}</p>
                                            {order.delivered_at ? (
                                                <p className="mt-2">Delivered: {formatShortDate(order.delivered_at)}, {formatTime(order.delivered_at)}</p>
                                            ) : order.estimated_delivery_date && order.order_status !== "CANCELLED" ? (
                                                <p className="mt-2">Expected: {formatShortDate(order.estimated_delivery_date)}</p>
                                            ) : null}
                                        </div>

                                        <dl className="space-y-1.5 border-[#DDCCC0] text-[12px] md:border-l md:pl-3">
                                            <div className="flex justify-between">
                                                <dt className="text-[#766D66]">Subtotal:</dt>
                                                <dd>{formatMoney(order.subtotal)}</dd>
                                            </div>
                                            <div className="flex justify-between">
                                                <dt className="text-[#766D66]">Delivery:</dt>
                                                <dd>{formatMoney(order.shipping_charge)}</dd>
                                            </div>
                                            {!!order.discount_amount && (
                                                <div className="flex justify-between">
                                                    <dt className="text-[#766D66]">Discount:</dt>
                                                    <dd>-{formatMoney(order.discount_amount)}</dd>
                                                </div>
                                            )}
                                            <div className="flex justify-between border-t border-[#DDCCC0] pt-2 text-sm font-semibold">
                                                <dt>Total:</dt>
                                                <dd>{formatMoney(order.total_amount)}</dd>
                                            </div>
                                        </dl>
                                    </div>

                                    <div className="mt-3 flex flex-wrap gap-2 border-t border-[#DDCCC0] pt-3">
                                        <button
                                            type="button"
                                            onClick={() => setOpenId(openId === order._id ? null : order._id)}
                                            aria-expanded={openId === order._id}
                                            className={actionButton}
                                        >
                                            {openId === order._id ? "Hide Details" : "View Details"}
                                        </button>
                                        <Link to="/" className={actionButton}>Shop Again</Link>
                                        {order.payment_status === "PENDING" &&
                                            order.order_status === "PLACED" && (
                                                <button
                                                    type="button"
                                                    disabled={payOrder.isPending}
                                                    onClick={() =>
                                                        payOrder.mutate(order._id, {
                                                            onSuccess: ({ checkout_url }) => {
                                                                window.location.href = checkout_url;
                                                            },
                                                        })
                                                    }
                                                    className="rounded-md bg-[#171515] px-3 py-1.5 text-xs font-medium text-white hover:bg-[#A8757B] disabled:opacity-50"
                                                >
                                                    Pay Now
                                                </button>
                                            )}
                                    </div>

                                    {openId === order._id && (
                                        <div className="mt-3 grid gap-2 break-all text-xs sm:grid-cols-3">
                                            <p><span className="text-[#766D66]">Full Order ID:</span> {order._id}</p>
                                            <p><span className="text-[#766D66]">Phone:</span> {order.shipping_address.phone}</p>
                                            <p><span className="text-[#766D66]">Email:</span> {order.shipping_address.email}</p>
                                            {order.courier_name && <p><span className="text-[#766D66]">Courier:</span> {order.courier_name}</p>}
                                            {order.tracking_number && <p><span className="text-[#766D66]">Tracking:</span> {order.tracking_number}</p>}
                                        </div>
                                    )}
                                </div>
                            </article>
                        ))}

                        <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
                            <p className="text-[#766D66]">
                                Showing {start + 1}–{start + visibleOrders.length} of {filteredOrders.length} orders
                            </p>
                            <div className="flex items-center gap-3">
                                <button type="button" disabled={currentPage === 1} onClick={() => setPage(currentPage - 1)} className="disabled:opacity-40">
                                    Prev
                                </button>
                                <span className="font-semibold">{currentPage} / {totalPages}</span>
                                <button type="button" disabled={currentPage === totalPages} onClick={() => setPage(currentPage + 1)} className="disabled:opacity-40">
                                    Next
                                </button>
                            </div>
                        </div>
                    </div>
                )}
            </main>
        </div>
    );
};

export default HistoryPage;

