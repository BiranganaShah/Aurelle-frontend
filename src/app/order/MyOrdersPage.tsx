import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import Navbar from "../../components/layout/user/Navbar";
import toast from "react-hot-toast";
import { useMyOrders } from "../../hook/queries/useMyOrders";
import { usePayOrder } from "../../hook/api/useOrder";
import { useCancelOrder } from "../../hook/queries/useCancelOrder";
import { formatMoney, formatShortDate, formatTime, formatStatus } from "../../utils/format";

const FLOW = ["PLACED", "CONFIRMED", "PROCESSING", "SHIPPED", "OUT_FOR_DELIVERY", "DELIVERED"];
const STEPS = [
    { status: "PLACED", label: "Placed" },
    { status: "CONFIRMED", label: "Confirmed" },
    { status: "PROCESSING", label: "Processing" },
    { status: "SHIPPED", label: "Shipped" },
    { status: "OUT_FOR_DELIVERY", label: "Out for delivery" },
    { status: "DELIVERED", label: "Delivered" },
];
const TABS = ["ALL", "ACTIVE", "DELIVERED"] as const;
type Tab = (typeof TABS)[number];

const orderBadge = (status: string) =>
    status === "DELIVERED" ? "bg-green-100 text-green-800"
    : status === "CANCELLED" ? "bg-red-100 text-red-700"
    : status === "SHIPPED" || status === "OUT_FOR_DELIVERY" ? "bg-blue-100 text-blue-800"
    : "bg-[#EADFD5] text-[#80565C]";

const paymentBadge = (status: string) =>
    status === "PAID" ? "bg-green-100 text-green-800"
    : status === "REFUNDED" ? "bg-blue-100 text-blue-800"
    : status === "FAILED" ? "bg-red-100 text-red-700"
    : "bg-amber-100 text-amber-800";

const MyOrdersPage = () => {
    const { data: allOrders = [], isLoading, isError } = useMyOrders();
    const payOrder = usePayOrder();
    const cancelOrder = useCancelOrder();
    const [searchParams, setSearchParams] = useSearchParams();
    const paymentCancelled = searchParams.get("payment") === "cancelled";
    const orders = allOrders.filter((o) => o.order_status !== "CANCELLED");

    const [tab, setTab] = useState<Tab>("ALL");
    const [openId, setOpenId] = useState<string | null>(null);
    const [confirmId, setConfirmId] = useState<string | null>(null);

    const canCancel = (order: (typeof orders)[number]) =>
        order.order_status === "PLACED" || order.order_status === "CONFIRMED";

    const handleCancel = (orderId: string) => {
        setConfirmId(null);
        cancelOrder.mutate(orderId, {
            onSuccess: () => toast.success("Your order has been cancelled. If you had paid, your refund is on its way."),
            onError: (error) => {
                const { response } = error as { response?: { data?: { message?: string } } };
                toast.error(response?.data?.message ?? "Unable to cancel this order.");
            },
        });
    };

    const handlePay = (orderId: string) => {
        payOrder.mutate(orderId, {
            onSuccess: ({ checkout_url }) => {
                window.location.href = checkout_url;
            },
            onError: () =>
                toast.error("The payment time for this order has ended. Please place a new order."),
        });
    };

    if (isLoading) {
        return (
            <div className="min-h-screen bg-[#F5EFE8]">
                <Navbar />
                <div className="flex items-center justify-center py-32">
                    <p className="text-sm text-[#171515]">Loading your orders...</p>
                </div>
            </div>
        );
    }

    if (isError) {
        return (
            <div className="min-h-screen bg-[#F5EFE8]">
                <Navbar />
                <div className="flex items-center justify-center py-32">
                    <p className="text-sm text-red-600">Unable to load your orders. Please try again.</p>
                </div>
            </div>
        );
    }

    const counts: Record<Tab, number> = {
        ALL: orders.length,
        ACTIVE: orders.filter((o) => o.order_status !== "DELIVERED").length,
        DELIVERED: orders.filter((o) => o.order_status === "DELIVERED").length,
    };

    const visible = orders.filter((o) =>
        tab === "ALL" ? true
        : tab === "ACTIVE" ? o.order_status !== "DELIVERED"
        : o.order_status === tab
    );

    return (
        <div className="min-h-screen bg-[#F5EFE8]">
            <Navbar />
            <div className="px-5 py-10 md:px-12 lg:px-20">
                <div className="mx-auto max-w-4xl">
                    <div className="mb-7">
                        <h1 className="mt-1 font-serif text-3xl text-[#171515]">My Orders</h1>
                        <p className="mt-1.5 text-xs text-gray-500">
                            View and keep track of all your purchases.
                        </p>
                    </div>

                    {paymentCancelled && (
                        <div className="mb-6 flex items-start justify-between gap-4 rounded-md border border-amber-200 bg-amber-50 px-4 py-3">
                            <p className="text-xs leading-5 text-amber-800">
                                Your payment was not completed. You can finish it with the "Pay now" button on your order below. Unpaid orders are cancelled automatically after 30 minutes.
                            </p>
                            <button
                                type="button"
                                onClick={() => setSearchParams({})}
                                className="text-xs text-amber-800 underline"
                            >
                                Dismiss
                            </button>
                        </div>
                    )}

                    {orders.length > 0 && (
                        <div className="mb-6 flex flex-wrap gap-2">
                            {TABS.map((t) => (
                                <button
                                    key={t}
                                    type="button"
                                    onClick={() => setTab(t)}
                                    className={`rounded-full border px-4 py-1.5 text-xs transition ${
                                        tab === t
                                            ? "border-[#171515] bg-[#171515] text-white"
                                            : "border-[#DDCCC0] bg-transparent text-[#171515] hover:border-[#171515]"
                                    }`}
                                >
                                    {formatStatus(t)} ({counts[t]})
                                </button>
                            ))}
                        </div>
                    )}

                    {orders.length === 0 ? (
                        <div className="rounded-lg border border-[#E5D9CE] bg-[#FFFCF9] px-6 py-16 text-center">
                            <h2 className="font-serif text-xl text-[#171515]">No orders yet</h2>
                            <p className="mt-2 text-xs text-gray-500">
                                Your orders will appear here after your first purchase.
                            </p>
                            <Link
                                to="/shop"
                                className="mt-6 inline-block rounded-md bg-[#171515] px-6 py-2.5 text-xs font-medium text-white hover:bg-[#A8757B]"
                            >
                                Start Shopping
                            </Link>
                        </div>
                    ) : visible.length === 0 ? (
                        <div className="rounded-lg border border-[#E5D9CE] bg-[#FFFCF9] px-6 py-12 text-center">
                            <p className="text-sm text-gray-500">No {formatStatus(tab).toLowerCase()} orders.</p>
                        </div>
                    ) : (
                        <div className="space-y-5">
                            {visible.map((order) => {
                                const isOpen = openId === order._id;
                                const history = order.status_history || [];
                                const currentIndex = FLOW.indexOf(order.order_status);
                                const itemCount = order.items.reduce((sum, item) => sum + item.quantity, 0);

                                return (
                                    <div
                                        key={order._id}
                                        className="overflow-hidden rounded-lg border border-[#E5D9CE] bg-[#FFFCF9]"
                                    >
                                        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E8DED5] bg-[#FAF6F1] px-5 py-4">
                                            <div className="flex flex-wrap gap-x-8 gap-y-3">
                                                <div>
                                                    <p className="text-[11px] uppercase tracking-[0.16em] text-gray-400">Order</p>
                                                    <p className="mt-0.5 text-sm font-semibold text-[#171515]">
                                                        #{order._id.slice(-8).toUpperCase()}
                                                    </p>
                                                </div>
                                                <div>
                                                    <p className="text-[11px] uppercase tracking-[0.16em] text-gray-400">Placed</p>
                                                    <p className="mt-0.5 text-xs text-[#171515]">
                                                        {formatShortDate(order.createdAt)}
                                                        <span className="text-gray-400"> · {formatTime(order.createdAt)}</span>
                                                    </p>
                                                </div>
                                                <div>
                                                    <p className="text-[11px] uppercase tracking-[0.16em] text-gray-400">Total</p>
                                                    <p className="mt-0.5 text-sm font-semibold text-[#171515]">
                                                        {formatMoney(order.total_amount)}
                                                    </p>
                                                </div>
                                            </div>

                                            <div className="flex flex-wrap gap-2">
                                                <span className={`rounded-full px-3 py-1 text-[11px] font-medium uppercase tracking-wider ${orderBadge(order.order_status)}`}>
                                                    {formatStatus(order.order_status)}
                                                </span>
                                                <span className={`rounded-full px-3 py-1 text-[11px] font-medium uppercase tracking-wider ${paymentBadge(order.payment_status)}`}>
                                                    {order.payment_status === "PENDING" ? "Payment pending" : formatStatus(order.payment_status)}
                                                </span>
                                            </div>
                                        </div>

                                        <div className="px-5 py-4">
                                            <div className="divide-y divide-[#EEE7E0]">
                                                {order.items.map((item, index) => (
                                                    <div
                                                        key={`${item.product_id}-${index}`}
                                                        className="flex items-center gap-4 py-3 first:pt-0 last:pb-0"
                                                    >
                                                        <img
                                                            src={item.product_image}
                                                            alt={item.product_name}
                                                            className="h-[72px] w-14 shrink-0 rounded bg-[#F5EFE8] object-cover"
                                                        />
                                                        <div className="min-w-0 flex-1">
                                                            <p className="truncate text-sm font-medium text-[#171515]">
                                                                {item.product_name}
                                                            </p>
                                                            <p className="mt-1 text-xs text-gray-500">
                                                                {[item.color && `Color: ${item.color}`, item.size && `Size: ${item.size}`]
                                                                    .filter(Boolean)
                                                                    .join("  |  ")}
                                                            </p>
                                                            <p className="mt-0.5 text-xs text-gray-500">
                                                                Qty {item.quantity} × {formatMoney(item.price)}
                                                            </p>
                                                        </div>
                                                        <p className="text-sm font-medium text-[#171515]">
                                                            {formatMoney(item.price * item.quantity)}
                                                        </p>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>

                                        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E8DED5] px-5 py-3">
                                            <p className="text-xs text-gray-500">
                                                {itemCount} {itemCount === 1 ? "item" : "items"}
                                                {order.estimated_delivery_date && order.order_status !== "DELIVERED" && (
                                                    <> · Estimated delivery {formatShortDate(order.estimated_delivery_date)}</>
                                                )}
                                            </p>

                                            <div className="flex gap-2">
                                                {order.payment_status === "PENDING" && order.order_status === "PLACED" && (
                                                    <button
                                                        type="button"
                                                        disabled={payOrder.isPending}
                                                        onClick={() => handlePay(order._id)}
                                                        className="rounded-md bg-[#171515] px-3.5 py-1.5 text-xs font-medium text-white hover:bg-[#A8757B] disabled:opacity-60"
                                                    >
                                                        {payOrder.isPending && payOrder.variables === order._id ? "Please wait..." : "Pay now"}
                                                    </button>
                                                )}

                                                {canCancel(order) && (
                                                    <button
                                                        type="button"
                                                        disabled={cancelOrder.isPending}
                                                        onClick={() => setConfirmId(order._id)}
                                                        className="rounded-md border border-red-600 px-3.5 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50 disabled:opacity-50"
                                                    >
                                                        {cancelOrder.isPending && cancelOrder.variables === order._id ? "Cancelling..." : "Cancel order"}
                                                    </button>
                                                )}

                                                <button
                                                    type="button"
                                                    onClick={() => setOpenId(isOpen ? null : order._id)}
                                                    className="rounded-md border border-[#DDCCC0] px-3.5 py-1.5 text-xs font-medium text-[#171515] hover:border-[#171515]"
                                                >
                                                    {isOpen ? "Hide details" : "View details"}
                                                </button>
                                            </div>
                                        </div>

                                        {isOpen && (
                                            <div className="border-t border-[#E8DED5]">
                                                <div className="px-5 py-6">
                                                    <p className="mb-4 text-[11px] uppercase tracking-[0.2em] text-[#A8757B]">
                                                        Track your order
                                                    </p>
                                                    <div className="grid grid-cols-2 gap-y-5 md:grid-cols-3 lg:grid-cols-6">
                                                        {STEPS.map((step, stepIndex) => {
                                                            const entry = history.find((h) => h.status === step.status);
                                                            const done = !!entry || (currentIndex !== -1 && stepIndex <= currentIndex);

                                                            return (
                                                                <div key={step.status} className="flex items-center gap-3 md:flex-col md:gap-2">
                                                                    <div className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full border text-[12px] ${
                                                                        done
                                                                            ? "border-[#A8757B] bg-[#A8757B] text-white"
                                                                            : "border-[#D8C9BE] text-gray-400"
                                                                    }`}>
                                                                        {done ? "✓" : "○"}
                                                                    </div>
                                                                    <div className="md:text-center">
                                                                        <p className={`text-xs font-medium ${done ? "text-[#171515]" : "text-gray-400"}`}>
                                                                            {step.label}
                                                                        </p>
                                                                        {entry && (
                                                                            <p className="mt-0.5 text-[11px] text-gray-400">
                                                                                {formatShortDate(entry.updated_at)}
                                                                            </p>
                                                                        )}
                                                                    </div>
                                                                </div>
                                                            );
                                                        })}
                                                    </div>
                                                </div>

                                                <div className="grid gap-4 border-t border-[#E8DED5] px-5 py-6 md:grid-cols-2">
                                                    <div className="rounded-md border border-[#E8DED5] p-4">
                                                        <p className="mb-3 text-[11px] font-semibold uppercase tracking-wider text-[#171515]">
                                                            Courier details
                                                        </p>
                                                        <div className="space-y-2.5 text-xs">
                                                            <div className="flex justify-between gap-4">
                                                                <span className="text-gray-500">Courier</span>
                                                                <span className="text-right font-medium text-[#171515]">
                                                                    {order.courier_name || "Not assigned yet"}
                                                                </span>
                                                            </div>
                                                            <div className="flex justify-between gap-4">
                                                                <span className="text-gray-500">Tracking number</span>
                                                                <span className="text-right font-medium text-[#171515]">
                                                                    {order.tracking_number || "Not available yet"}
                                                                </span>
                                                            </div>
                                                            <div className="flex justify-between gap-4">
                                                                <span className="text-gray-500">Shipped</span>
                                                                <span className="text-right text-[#171515]">
                                                                    {order.shipped_at ? formatShortDate(order.shipped_at) : "Not shipped yet"}
                                                                </span>
                                                            </div>
                                                            <div className="flex justify-between gap-4">
                                                                <span className="text-gray-500">Delivered</span>
                                                                <span className="text-right text-[#171515]">
                                                                    {order.delivered_at ? formatShortDate(order.delivered_at) : "Not delivered yet"}
                                                                </span>
                                                            </div>
                                                        </div>
                                                    </div>

                                                    <div className="rounded-md border border-[#E8DED5] p-4">
                                                        <p className="mb-3 text-[11px] font-semibold uppercase tracking-wider text-[#171515]">
                                                            Shipping address
                                                        </p>
                                                        <p className="text-sm font-medium text-[#171515]">
                                                            {order.shipping_address.full_name}
                                                        </p>
                                                        <p className="mt-1.5 text-xs leading-5 text-gray-500">
                                                            {order.shipping_address.address}
                                                            <br />
                                                            {order.shipping_address.city}
                                                            {order.shipping_address.postal_code && `, ${order.shipping_address.postal_code}`}
                                                            {order.shipping_address.country && (
                                                                <>
                                                                    <br />
                                                                    {order.shipping_address.country}
                                                                </>
                                                            )}
                                                        </p>
                                                        <div className="mt-3 space-y-1 text-xs text-gray-500">
                                                            <p>Phone: {order.shipping_address.phone}</p>
                                                            <p>Email: {order.shipping_address.email}</p>
                                                        </div>
                                                    </div>
                                                </div>

                                                <div className="grid gap-6 border-t border-[#E8DED5] bg-[#FAF6F1] px-5 py-6 md:grid-cols-2">
                                                    <div>
                                                        <p className="mb-4 text-[11px] uppercase tracking-[0.2em] text-[#A8757B]">
                                                            Order activity
                                                        </p>
                                                        {history.length > 0 ? (
                                                            <div className="space-y-4">
                                                                {[...history].reverse().map((entry, index) => (
                                                                    <div key={`${entry.status}-${entry.updated_at}-${index}`} className="flex gap-3">
                                                                        <div className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-[#D8C9BE] bg-white text-[11px] text-[#A8757B]">
                                                                            ✓
                                                                        </div>
                                                                        <div>
                                                                            <p className="text-xs font-semibold text-[#171515]">
                                                                                {formatStatus(entry.status)}
                                                                            </p>
                                                                            {entry.note && (
                                                                                <p className="mt-0.5 text-[12px] leading-4 text-gray-500">{entry.note}</p>
                                                                            )}
                                                                            <p className="mt-0.5 text-[11px] text-gray-400">
                                                                                {formatShortDate(entry.updated_at)} · {formatTime(entry.updated_at)}
                                                                            </p>
                                                                        </div>
                                                                    </div>
                                                                ))}
                                                            </div>
                                                        ) : (
                                                            <p className="text-xs text-gray-500">No updates yet.</p>
                                                        )}
                                                    </div>

                                                    <div>
                                                        <p className="mb-4 text-[11px] uppercase tracking-[0.2em] text-[#A8757B]">
                                                            Order summary
                                                        </p>
                                                        <div className="space-y-2.5 text-xs">
                                                            <div className="flex justify-between">
                                                                <span className="text-gray-500">Subtotal</span>
                                                                <span className="text-[#171515]">{formatMoney(order.subtotal)}</span>
                                                            </div>
                                                            <div className="flex justify-between">
                                                                <span className="text-gray-500">Shipping charge</span>
                                                                <span className="text-[#171515]">{formatMoney(order.shipping_charge)}</span>
                                                            </div>
                                                            {(order.discount_amount ?? 0) > 0 && (
                                                                <div className="flex justify-between">
                                                                    <span className="text-gray-500">Discount</span>
                                                                    <span className="font-medium text-green-700">
                                                                        - {formatMoney(order.discount_amount ?? 0)}
                                                                    </span>
                                                                </div>
                                                            )}
                                                            <div className="flex items-center justify-between border-t border-[#E5D9CE] pt-3">
                                                                <span className="text-sm font-semibold text-[#171515]">Total</span>
                                                                <span className="text-base font-semibold text-[#171515]">
                                                                    {formatMoney(order.total_amount)}
                                                                </span>
                                                            </div>
                                                            <div className="flex justify-between pt-1">
                                                                <span className="text-gray-500">Payment method</span>
                                                                <span className="font-medium text-[#171515]">
                                                                    Online Payment (Card)
                                                                </span>
                                                            </div>
                                                            <div className="flex justify-between">
                                                                <span className="text-gray-500">Payment status</span>
                                                                <span className={`font-semibold ${
                                                                    order.payment_status === "PAID" ? "text-green-700"
                                                                    : order.payment_status === "FAILED" ? "text-red-600"
                                                                    : "text-amber-600"
                                                                }`}>
                                                                    {order.payment_status === "PENDING" ? "Payment pending" : formatStatus(order.payment_status)}
                                                                </span>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>
            </div>

            {confirmId && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4"
                    onClick={() => setConfirmId(null)}
                    onKeyDown={(e) => e.key === "Escape" && setConfirmId(null)}
                >
                    <div
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="cancel-title"
                        onClick={(e) => e.stopPropagation()}
                        className="w-full max-w-sm rounded-xl bg-[#F5EFE8] p-6 text-center shadow-2xl"
                    >
                        <h2 id="cancel-title" className="font-serif text-2xl">Cancel this order?</h2>
                        <p className="mt-2 text-sm text-[#766D66]">
                            {orders.find((o) => o._id === confirmId)?.payment_status === "PAID"
                                ? "Your order will be cancelled and your payment will be refunded to your card. This action cannot be undone."
                                : "Your order will be cancelled. This action cannot be undone."}
                        </p>
                        <div className="mt-6 grid grid-cols-2 gap-3">
                            <button
                                type="button"
                                autoFocus
                                onClick={() => setConfirmId(null)}
                                className="rounded-md border border-[#DDCCC0] py-2.5 text-sm font-medium hover:border-[#171515]"
                            >
                                Keep order
                            </button>
                            <button
                                type="button"
                                onClick={() => handleCancel(confirmId)}
                                className="rounded-md bg-[#171515] py-2.5 text-sm font-medium text-white hover:bg-red-700"
                            >
                                Yes, cancel
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default MyOrdersPage;

