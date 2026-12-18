import { formatMoney } from "./format";

interface Terms {
    discount_type: "PERCENT" | "FIXED";
    discount_value: number | string;
    min_order_amount?: number | string;
    max_discount?: number | string | null;
}

// "20% OFF" or "$5.00 OFF"
export const discountLabel = (c: Terms) =>
    c.discount_type === "PERCENT" ? `${Number(c.discount_value) || 0}% OFF` : `${formatMoney(c.discount_value)} OFF`;

// the conditions of a coupon, for example ["Min. Order: $35.00", "Cap: $10.00"]
export const couponTerms = (c: Terms): string[] => {
    const terms: string[] = [];
    if (Number(c.min_order_amount) > 0) terms.push(`Min. Order: ${formatMoney(c.min_order_amount)}`);
    if (c.discount_type === "PERCENT" && Number(c.max_discount) > 0) terms.push(`Cap: ${formatMoney(c.max_discount)}`);
    return terms;
};

// what the customer would read, shown while the admin creates a coupon
export const couponSentence = (code: string, c: Terms) => {
    const cap = c.discount_type === "PERCENT" && Number(c.max_discount) > 0 ? ` (up to ${formatMoney(c.max_discount)})` : "";
    const min = Number(c.min_order_amount) > 0 ? ` on orders over ${formatMoney(c.min_order_amount)}` : "";
    return `${code || "YOURCODE"} applied! ${discountLabel(c).replace(" OFF", "")} off${cap}${min}.`;
};

// letters and numbers that are easy to read out loud (no 0/O or 1/I)
export const generateCode = (prefix = "AURELLE") => {
    const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    const random = Array.from({ length: 4 }, () => chars[Math.floor(Math.random() * chars.length)]).join("");
    return `${prefix}${random}`.slice(0, 20);
};
