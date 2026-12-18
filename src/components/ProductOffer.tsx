import { Copy, Tag } from "lucide-react";
import toast from "react-hot-toast";
import { useProductOffers } from "../hook/api/useCoupon";
import { formatMoney, formatShortDate } from "../utils/format";

interface Props {
    productId: string;
    price: number; // the price the customer pays now
    size?: "card" | "page";
}

const copy = async (code: string) => {
    try {
        await navigator.clipboard.writeText(code);
        toast.success("Code copied");
    } catch {
        toast(`Your code: ${code}`);
    }
};

// Shows "use code X" on a product while the admin has a running offer for it. Shows nothing on normal days.
const ProductOffer = ({ productId, price, size = "card" }: Props) => {
    const { data: offers } = useProductOffers();

    const offer = offers?.find((o) => o.product_ids.includes(productId));
    if (!offer) return null;

    const isPercent = offer.discount_type === "PERCENT";
    const text = isPercent ? `${offer.discount_value}% off` : `${formatMoney(offer.discount_value)} off`;
    // a fixed amount is taken from the whole bag, so a price is shown only for a percent offer
    const withCode = isPercent ? Math.max(price * (1 - offer.discount_value / 100), 0) : null;

    if (size === "card") {
        return (
            <p className="mt-1.5 inline-flex items-center gap-1 rounded-sm bg-[#F1E4DA] px-2 py-0.5 text-[11px] font-medium text-[#8A5A60]">
                <Tag size={11} /> {text} with code {offer.code}
            </p>
        );
    }

    return (
        <div className="mt-4 border border-dashed border-[#A8757B] bg-[#F9EFEA] p-4">
            <p className="flex items-center gap-2 text-sm font-semibold text-[#8A5A60]">
                <Tag size={15} /> Special offer: {text}
                {withCode !== null && <span className="font-normal text-[#171515]">· pay {formatMoney(withCode)}</span>}
            </p>
            <p className="mt-1 text-xs text-[#766D66]">
                Use this code at checkout
                {offer.min_order_amount > 0 && ` on ${formatMoney(offer.min_order_amount)} or more of these products`}
                {offer.expires_at && `. Offer ends ${formatShortDate(offer.expires_at)}`}.
            </p>
            <button
                type="button"
                onClick={() => copy(offer.code)}
                className="mt-3 inline-flex items-center gap-2 bg-[#171515] px-3 py-1.5 text-sm font-semibold tracking-widest text-white hover:bg-[#A8757B]"
            >
                {offer.code} <Copy size={13} />
            </button>
        </div>
    );
};

export default ProductOffer;
