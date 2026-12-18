import { Link, useSearchParams } from "react-router-dom";
import { Check, Package, ArrowRight, Copy, Printer, Clock, Truck, RefreshCw } from "lucide-react";
import { useEffect, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import Navbar from "../../components/layout/user/Navbar";
import { orderService } from "../../services/orderService";
import { usePayOrder } from "../../hook/api/useOrder";
import { formatMoney, formatLongDate, formatTime } from "../../utils/format";

const STEPS = [
    { status: "PLACED", label: "Placed", Icon: Package },
    { status: "CONFIRMED", label: "Confirmed", Icon: Check },
    { status: "PROCESSING", label: "Processing", Icon: RefreshCw },
    { status: "SHIPPED", label: "Shipped", Icon: Truck },
    { status: "OUT_FOR_DELIVERY", label: "Out for Delivery", Icon: Truck },
    { status: "DELIVERED", label: "Delivered", Icon: Package },
];

const NotFoundCard = ({ title, text }: { title: string; text: string }) => (
    <div className="min-h-screen bg-[#F5EFE8]">
        <Navbar />

        <div className="mx-auto max-w-xl px-6 py-24 text-center">
            <Package className="mx-auto h-12 w-12 text-[#A8757B]" />

            <h1 className="mt-6 font-serif text-3xl text-[#171515]">{title}</h1>

            <p className="mt-3 text-sm text-gray-500">{text}</p>

            <Link
                to="/orders"
                className="mt-8 inline-flex items-center gap-2 bg-[#171515] px-7 py-3 text-xs uppercase tracking-widest text-white transition hover:bg-[#A8757B]"
            >
                View My Orders
                <ArrowRight size={16} />
            </Link>
        </div>
    </div>
);

const OrderConfirmationPage = () => {
    const [searchParams] = useSearchParams();
    const orderId = searchParams.get("order_id");
    const sessionId = searchParams.get("session_id");
    const queryClient = useQueryClient();
    const payOrder = usePayOrder();
    const [copied, setCopied] = useState(false);

    const { data: order, isLoading, isError } = useQuery({
        queryKey: ["order-confirmation", orderId],
        queryFn: () => orderService.verifyPayment(orderId as string, sessionId),
        enabled: Boolean(orderId),
        retry: 1,
        // if Stripe is a little slow, check again every 3 seconds
        refetchInterval: (query) =>
            query.state.data?.payment_status === "PENDING" ? 3000 : false,
    });

    const isPaid = order?.payment_status === "PAID";

    useEffect(() => {
        if (isPaid) {
            queryClient.invalidateQueries({ queryKey: ["my-orders"] });
            queryClient.invalidateQueries({ queryKey: ["cart"] });
        }
    }, [isPaid, queryClient]);

    if (!orderId) {
        return (
            <NotFoundCard
                title="Order Information Not Found"
                text="Please visit your orders page to view your order details."
            />
        );
    }

    if (isLoading) {
        return (
            <div className="min-h-screen bg-[#F5EFE8]">
                <Navbar />
                <div className="mx-auto max-w-xl px-6 py-24 text-center">
                    <div className="mx-auto h-9 w-9 animate-spin rounded-full border-2 border-[#DDCCC0] border-t-[#A8757B]" />
                    <p className="mt-5 text-sm text-[#766D66]">Confirming your payment...</p>
                </div>
            </div>
        );
    }

    if (isError || !order) {
        return (
            <NotFoundCard
                title="We could not check your order"
                text="If you have paid, your order will appear in your orders page shortly and we will email you."
            />
        );
    }

    const handlePayNow = () => {
        payOrder.mutate(order._id, {
            onSuccess: ({ checkout_url }) => {
                window.location.href = checkout_url;
            },
            onError: () => toast.error("This payment page has expired. Please place the order again."),
        });
    };

    const currentStep = STEPS.findIndex((step) => step.status === order.order_status);
    const firstName = order.shipping_address.full_name.trim().split(" ")[0];

    const handleCopy = async () => {
        try {
            await navigator.clipboard.writeText(order._id.slice(-8).toUpperCase());
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        } catch {
            setCopied(false);
        }
    };

    const card = "rounded-lg border border-[#DDCCC0] bg-[#FBF7F3] p-4 print:break-inside-avoid";

    return (
        <div className="min-h-screen bg-[#F5EFE8] text-[#171515] print:min-h-0 print:bg-white">
            <div className="print:hidden">
                <Navbar />
            </div>

            <main className="mx-auto max-w-3xl px-4 py-6">
                <div className="rounded-xl bg-[#F1E4DA] p-4 text-center sm:p-6 print:bg-white print:p-0">

                    <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border-2 border-[#A8757B] text-[#A8757B] print:hidden">
                        <Check size={26} />
                    </div>
                    {isPaid ? (
                        <>
                            <h1 className="mt-3 font-serif text-2xl">Thank you, {firstName}!</h1>
                            <p className="mt-1 text-xs text-[#766D66]">
                                Your payment was successful and your order has been placed.
                            </p>
                            <p className="mt-0.5 text-[12px] text-[#766D66]">
                                A confirmation email is on its way to {order.shipping_address.email}.
                            </p>
                        </>
                    ) : order.payment_status === "PENDING" && order.order_status !== "CANCELLED" ? (
                        <>
                            <h1 className="mt-3 font-serif text-2xl">Waiting for your payment</h1>
                            <p className="mt-1 text-xs text-[#766D66]">
                                We have not received your payment yet. If you have just paid, this page updates by itself.
                            </p>
                            <button
                                type="button"
                                onClick={handlePayNow}
                                disabled={payOrder.isPending}
                                className="mt-3 rounded-md bg-[#171515] px-5 py-2 text-xs font-semibold text-white hover:bg-[#A8757B] disabled:opacity-60 print:hidden"
                            >
                                {payOrder.isPending ? "Please wait..." : "Pay now"}
                            </button>
                        </>
                    ) : (
                        <>
                            <h1 className="mt-3 font-serif text-2xl">This order was not completed</h1>
                            <p className="mt-1 text-xs text-[#766D66]">
                                {order.payment_status === "REFUNDED"
                                    ? "This order was cancelled and your payment has been refunded."
                                    : "The payment was not completed, so the order was cancelled."}
                            </p>
                        </>
                    )}

                    <div className="mt-3 inline-flex max-w-full flex-wrap items-center justify-center gap-2 rounded-md border border-[#DDCCC0] bg-[#FBF7F3] px-3 py-1.5 text-xs">
                        <span className="break-all font-semibold">Order ID: #{order._id.slice(-8).toUpperCase()}</span>
                        <button type="button" onClick={handleCopy} className="flex items-center gap-1 rounded border border-[#DDCCC0] px-2 py-0.5 print:hidden">
                            <Copy size={11} /> {copied ? "Copied" : "Copy"}
                        </button>
                    </div>
                    <p className="mt-2 text-[12px] text-[#766D66]">
                        Order placed: {formatLongDate(order.createdAt)} • {formatTime(order.createdAt)}
                    </p>
                    <ol className="mt-5 flex print:hidden">
                        {STEPS.map(({ status, label, Icon }, index) => {
                            const done = index <= currentStep;
                            return (
                                <li key={status} aria-current={index === currentStep ? "step" : undefined} className="relative flex-1">
                                    {index > 0 && (
                                        <span className={`absolute right-1/2 top-3.5 w-full border-t ${done ? "border-[#A8757B]" : "border-dashed border-[#CDBBAF]"}`} />
                                    )}
                                    <span className={`relative mx-auto flex h-7 w-7 items-center justify-center rounded-full border ${done ? "border-[#A8757B] bg-[#A8757B] text-white" : "border-[#CDBBAF] bg-[#F1E4DA] text-[#8A7C72]"}`}>
                                        {done ? <Check size={13} /> : <Icon size={13} />}
                                    </span>
                                    <span className={`mt-1.5 block text-[11px] sm:text-[12px] ${done ? "text-[#A8757B]" : "text-[#8A7C72]"}`}>{label}</span>
                                </li>
                            );
                        })}
                    </ol>

                    {order.estimated_delivery_date && (
                        <p className="mt-4 inline-flex items-center gap-1.5 rounded-md border border-[#DDCCC0] px-3 py-1.5 text-[12px]">
                            <Clock size={12} /> Estimated Delivery: {formatLongDate(order.estimated_delivery_date)}
                        </p>
                    )}

                    <div className="mt-5 grid gap-4 text-left sm:grid-cols-2">
                        <section className={card}>
                            <h2 className="text-sm font-semibold">Delivery Address</h2>
                            <div className="mt-2 space-y-1 wrap-break-word text-xs">
                                <p>{order.shipping_address.full_name}</p>
                                <p>{order.shipping_address.phone} • {order.shipping_address.email}</p>
                                <p>{order.shipping_address.address}, {order.shipping_address.city}</p>
                                {order.shipping_address.postal_code && <p>Postal Code: {order.shipping_address.postal_code}</p>}
                                {order.shipping_address.country && <p>{order.shipping_address.country}</p>}
                            </div>

                            <h2 className="mt-4 border-t border-[#DDCCC0] pt-4 text-sm font-semibold">Payment Method</h2>
                            <p className="mt-2 text-xs">
                                Online Payment (Card, via Stripe)
                            </p>
                            <p className="mt-1 text-[12px] text-[#766D66]">
                                Payment status: {order.payment_status === "PENDING" ? "Pending" : order.payment_status.charAt(0) + order.payment_status.slice(1).toLowerCase()}
                            </p>
                        </section>

                        <section className={card}>
                            <h2 className="text-sm font-semibold">Ordered Items</h2>
                            <div className="mt-3 space-y-3">
                                {order.items.map((item, index) => (
                                    <div key={`${item.product_id}-${index}`} className="flex gap-3">
                                        <div className="h-12 w-11 shrink-0 overflow-hidden rounded border border-[#DDCCC0] bg-[#F5EFE8]">
                                            {item.product_image && <img src={item.product_image} alt={item.product_name} className="h-full w-full object-cover" />}
                                        </div>
                                        <div className="min-w-0 flex-1">
                                            <h3 className="text-xs font-semibold">{item.product_name}</h3>
                                            <p className="text-[12px] text-[#766D66]">Size: {item.size || "One Size"} • Color: {item.color || "—"}</p>
                                            <p className="text-[12px] text-[#766D66]">Qty: {item.quantity}</p>
                                        </div>
                                        <p className="text-xs font-semibold">{formatMoney(item.price * item.quantity)}</p>
                                    </div>
                                ))}
                            </div>

                            <dl className="mt-3 space-y-1.5 border-t border-[#DDCCC0] pt-3 text-xs">
                                <div className="flex justify-between"><dt>Subtotal</dt><dd>{formatMoney(order.subtotal)}</dd></div>
                                {(order.discount_amount ?? 0) > 0 && (
                                    <div className="flex justify-between"><dt>Product Discount</dt><dd>-{formatMoney(order.discount_amount ?? 0)}</dd></div>
                                )}
                                <div className="flex justify-between">
                                    <dt>Delivery Charge</dt>
                                    <dd>{formatMoney(order.shipping_charge)}</dd>
                                </div>
                                <div className="flex justify-between border-t border-[#DDCCC0] pt-2 text-sm font-semibold">
                                    <dt>Total Amount</dt>
                                    <dd className="text-[#A8757B]">{formatMoney(order.total_amount)}</dd>
                                </div>
                            </dl>
                        </section>
                    </div>

                    <div className="mt-5 flex flex-wrap items-center justify-center gap-3 print:hidden">
                        <Link to="/orders" className="rounded-md bg-[#171515] px-4 py-2 text-xs font-semibold text-white hover:bg-[#A8757B]">
                            View My Orders
                        </Link>
                        <Link to="/shop" className="rounded-md border border-[#171515] px-4 py-2 text-xs font-semibold hover:bg-[#EADFD5]">
                            Continue Shopping
                        </Link>
                        <button type="button" onClick={() => window.print()} className="flex items-center gap-1.5 px-2 py-2 text-xs font-semibold">
                            <Printer size={14} /> Print Receipt
                        </button>
                    </div>
                </div>
            </main>
        </div>
    );
};

export default OrderConfirmationPage;

