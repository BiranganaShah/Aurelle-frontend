import type { IOrder } from "../types/order";
import { formatMoney } from "./format";

const esc = (v: unknown) =>
    String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c] as string));

const money = formatMoney;
const date = (iso?: string | null) => (iso ? new Date(iso).toLocaleDateString("en-US", { dateStyle: "medium" }) : "-");

// mode "invoice": with prices (for the customer / your records)
// mode "packing": no prices (goes inside the parcel)
export const printOrderDocument = (order: Omit<IOrder, "user_id">, mode: "invoice" | "packing") => {
    const a = order.shipping_address;
    const id = `#${order._id.slice(-6).toUpperCase()}`;
    const invoice = mode === "invoice";

    const rows = order.items
        .map(
            (i) => `<tr>
                <td>${esc(i.product_name)}<br><span class="muted">${esc([i.color, i.size && i.size !== "One Size" ? i.size : ""].filter(Boolean).join(" / "))}</span></td>
                <td class="r">${i.quantity}</td>
                ${invoice ? `<td class="r">${money(i.price)}</td><td class="r">${money(i.price * i.quantity)}</td>` : ""}
            </tr>`
        )
        .join("");

    const totals = invoice
        ? `<table class="totals">
            <tr><td>Subtotal</td><td class="r">${money(order.subtotal)}</td></tr>
            ${order.discount_amount ? `<tr><td>Coupon${order.coupon_code ? ` (${esc(order.coupon_code)})` : ""}</td><td class="r">-${money(order.discount_amount)}</td></tr>` : ""}
            <tr><td>Shipping</td><td class="r">${money(order.shipping_charge)}</td></tr>
            <tr class="grand"><td>Total</td><td class="r">${money(order.total_amount)}</td></tr>
            ${order.refunded_amount ? `<tr><td>Refunded</td><td class="r">-${money(order.refunded_amount)}</td></tr>` : ""}
        </table>`
        : "";

    const html = `<!doctype html><html><head><meta charset="utf-8"><title>${invoice ? "Invoice" : "Packing slip"} ${id}</title>
<style>
 body{font-family:Helvetica,Arial,sans-serif;color:#171515;margin:40px;font-size:13px}
 h1{font-family:Georgia,serif;letter-spacing:6px;font-weight:normal;margin:0}
 .top{display:flex;justify-content:space-between;align-items:flex-start;border-bottom:1px solid #ccc;padding-bottom:16px;margin-bottom:20px}
 .muted{color:#777;font-size:12px} .r{text-align:right}
 .cols{display:flex;gap:40px;margin-bottom:20px} .cols div{flex:1}
 table{width:100%;border-collapse:collapse} th{text-align:left;border-bottom:1px solid #ccc;padding:8px 0;font-size:11px;text-transform:uppercase;letter-spacing:1px}
 td{padding:10px 0;border-bottom:1px solid #eee;vertical-align:top}
 .totals{width:280px;margin:16px 0 0 auto} .totals td{border:0;padding:4px 0} .grand td{border-top:1px solid #171515;font-weight:bold;font-size:15px;padding-top:8px}
 @media print{body{margin:16px}}
</style></head><body>
 <div class="top"><div><h1>AURELLE</h1><p class="muted">${invoice ? "Invoice" : "Packing slip"}</p></div>
 <div class="r"><b>Order ${id}</b><br><span class="muted">Placed ${date(order.createdAt)}</span>${invoice ? `<br><span class="muted">Payment: ${esc(order.payment_status)}</span>` : ""}</div></div>
 <div class="cols">
  <div><b>Ship to</b><br>${esc(a.full_name)}<br>${esc(a.address)}<br>${esc(a.city)}${a.postal_code ? ", " + esc(a.postal_code) : ""}<br>${esc(a.country ?? a.country_code)}<br>${esc(a.phone)}</div>
  <div><b>Contact</b><br>${esc(a.email)}${order.courier_name ? `<br><br><b>Courier</b><br>${esc(order.courier_name)} ${esc(order.tracking_number)}` : ""}</div>
 </div>
 <table><thead><tr><th>Item</th><th class="r">Qty</th>${invoice ? '<th class="r">Price</th><th class="r">Total</th>' : ""}</tr></thead><tbody>${rows}</tbody></table>
 ${totals}
 <p class="muted" style="margin-top:40px;text-align:center">Thank you for shopping with AURELLE.</p>
 <script>window.onload=function(){window.print()}</script>
</body></html>`;

    const w = window.open("", "_blank");
    if (!w) return false; // pop-up blocked
    w.document.open();
    w.document.write(html);
    w.document.close();
    return true;
};
