import { useState } from "react";
import { X } from "lucide-react";
import toast from "react-hot-toast";
import { usePromo } from "../hook/api/useCoupon";

const KEY = "aurelle_coupon_bar_closed";

// Thin bar at the top of the page with the website coupon. Click the code to copy it.
const CouponBar = () => {
    const { data: promo } = usePromo();
    const [closed, setClosed] = useState(() => {
        try {
            return sessionStorage.getItem(KEY) === "1";
        } catch {
            return false;
        }
    });

    if (!promo || closed) return null;

    const offer = promo.discount_type === "PERCENT" ? `${promo.discount_value}% off` : `$${promo.discount_value} off`;
    const scope = promo.product_scoped ? " on selected products" : "";
    const min = promo.min_order_amount > 0 ? ` on orders over $${promo.min_order_amount}` : "";

    const copy = async () => {
        try {
            await navigator.clipboard.writeText(promo.code);
            toast.success("Code copied");
        } catch {
            toast(`Your code: ${promo.code}`);
        }
    };

    const close = () => {
        try {
            sessionStorage.setItem(KEY, "1");
        } catch {
            // storage can be blocked, nothing to do
        }
        setClosed(true);
    };

    return (
        <div className="relative bg-[#171515] px-10 py-2 text-center text-xs text-white">
            <span>Get {offer}{scope}{min} with code</span>
            <button
                type="button"
                onClick={copy}
                title="Click to copy"
                className="mx-2 rounded border border-dashed border-white/60 px-2 py-0.5 font-semibold tracking-widest hover:bg-white/10"
            >
                {promo.code}
            </button>
            <button type="button" onClick={close} aria-label="Close" className="absolute right-3 top-1/2 -translate-y-1/2 text-white/70 hover:text-white">
                <X size={14} />
            </button>
        </div>
    );
};

export default CouponBar;