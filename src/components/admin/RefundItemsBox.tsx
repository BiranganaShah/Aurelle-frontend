import { useState } from "react";
import { useRefundItems } from "../../hook/api/useAdmin";
import { buttonClass, inputClass } from "./ui";
import { formatMoney } from "../../utils/format";
import type { IAdminOrder } from "../../types/admin";

// Refund only some of the products of a paid order
const RefundItemsBox = ({ order }: { order: IAdminOrder }) => {
    const refund = useRefundItems();
    const [qty, setQty] = useState<number[]>(order.items.map(() => 0));
    const [restock, setRestock] = useState(false);

    // a coupon is shared across the products, so the refund is reduced in the same way
    const ratio = order.subtotal > 0 ? (order.subtotal - (order.discount_amount ?? 0)) / order.subtotal : 1;
    const amount = Math.round(order.items.reduce((sum, item, i) => sum + item.price * (qty[i] ?? 0), 0) * ratio * 100) / 100;
    const alreadyRefunded = order.refunded_amount ?? 0;

    // everything was refunded already
    if (order.items.every((item) => item.quantity - (item.refunded_quantity ?? 0) === 0)) return null;

    const submit = () => {
        const items = qty.map((quantity, index) => ({ index, quantity })).filter((i) => i.quantity > 0);
        refund.mutate({ id: order._id, items, restock }, { onSuccess: () => setQty(order.items.map(() => 0)) });
    };

    return (
        <div className="rounded-lg border border-[#E3D5CA] p-4">
            <p className="mb-1 text-sm font-semibold">Refund some items</p>
            <p className="mb-3 text-xs text-[#766D66]">
                The money goes back to the customer&apos;s card. Delivery charge is not refunded.
                {alreadyRefunded > 0 && ` Already refunded: ${formatMoney(alreadyRefunded)}.`}
            </p>

            <div className="space-y-2">
                {order.items.map((item, i) => {
                    const left = item.quantity - (item.refunded_quantity ?? 0);
                    return (
                        <div key={i} className="flex items-center gap-3 text-sm">
                            <span className="min-w-0 flex-1 truncate">
                                {item.product_name}
                                <span className="text-xs text-[#766D66]"> · {formatMoney(item.price)} · {left} left</span>
                            </span>
                            <select
                                disabled={left === 0}
                                value={qty[i] ?? 0}
                                onChange={(e) => setQty(qty.map((q, n) => (n === i ? Number(e.target.value) : q)))}
                                aria-label={`Quantity to refund for ${item.product_name}`}
                                className={`${inputClass} w-auto py-1`}
                            >
                                {Array.from({ length: left + 1 }, (_, n) => <option key={n} value={n}>{n}</option>)}
                            </select>
                        </div>
                    );
                })}
            </div>

            <label className="mt-3 flex items-center gap-2 text-xs text-[#766D66]">
                <input type="checkbox" checked={restock} onChange={(e) => setRestock(e.target.checked)} />
                Put these items back in stock
            </label>

            <button type="button" disabled={amount <= 0 || refund.isPending} onClick={submit} className={`${buttonClass} mt-3`}>
                {refund.isPending ? "Refunding..." : `Refund ${formatMoney(amount)}`}
            </button>
        </div>
    );
};

export default RefundItemsBox;
