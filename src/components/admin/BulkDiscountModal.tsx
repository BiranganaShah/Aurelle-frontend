import { useMemo, useState } from "react";
import { Modal, Field, buttonClass, ghostButtonClass, inputClass } from "./ui";
import { useBulkDiscount, useBulkDiscountPreview, useCategories } from "../../hook/api/useAdmin";
import { formatMoney } from "../../utils/format";
import type { BulkDiscountPayload } from "../../types/admin";

// Put one percent discount on many products at once, or take all discounts away.
const BulkDiscountModal = ({ onClose }: { onClose: () => void }) => {
    const { data: categories = [] } = useCategories();
    const run = useBulkDiscount();

    const [action, setAction] = useState<"apply" | "remove">("apply");
    const [scope, setScope] = useState<"all" | "category">("category");
    const [categoryId, setCategoryId] = useState("");
    const [percent, setPercent] = useState("20");
    const [confirming, setConfirming] = useState(false);

    const pct = Number(percent);
    const pctOk = action === "remove" || (Number.isFinite(pct) && pct >= 1 && pct <= 90);
    const scopeOk = scope === "all" || Boolean(categoryId);

    const payload: BulkDiscountPayload | null = useMemo(
        () => (pctOk && scopeOk ? { action, scope, category_id: scope === "category" ? categoryId : undefined, percent: action === "apply" ? pct : undefined } : null),
        [action, scope, categoryId, pct, pctOk, scopeOk]
    );
    const { data: preview, isFetching } = useBulkDiscountPreview(payload);

    const where = scope === "all" ? "all products" : categories.find((c) => c._id === categoryId)?.name ?? "this category";
    const matched = preview?.matched ?? 0;

    const submit = () => {
        if (!payload) return;
        run.mutate(payload, { onSuccess: onClose });
    };

    return (
        <Modal title="Bulk discount" onClose={onClose}>
            <div className="space-y-4">
                <div className="flex gap-2 text-sm">
                    {(["apply", "remove"] as const).map((a) => (
                        <button key={a} type="button" onClick={() => { setAction(a); setConfirming(false); }} className={`flex-1 rounded-md border px-3 py-2 ${action === a ? "border-[#171515] bg-[#171515] text-white" : "border-[#DDCCC0] bg-white"}`}>
                            {a === "apply" ? "Add discount" : "Remove discounts"}
                        </button>
                    ))}
                </div>

                <Field label="Apply to">
                    <select value={scope} onChange={(e) => { setScope(e.target.value as "all" | "category"); setConfirming(false); }} className={inputClass}>
                        <option value="category">One category</option>
                        <option value="all">All products</option>
                    </select>
                </Field>

                {scope === "category" && (
                    <Field label="Category">
                        <select value={categoryId} onChange={(e) => { setCategoryId(e.target.value); setConfirming(false); }} className={inputClass}>
                            <option value="">Choose a category</option>
                            {categories.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
                        </select>
                    </Field>
                )}

                {action === "apply" && (
                    <Field label="Percent off" hint="Between 1 and 90. The sale price is worked out from each product's regular price, so it replaces any older discount.">
                        <input type="number" min={1} max={90} value={percent} onChange={(e) => { setPercent(e.target.value); setConfirming(false); }} className={inputClass} />
                    </Field>
                )}

                <div className="rounded-md border border-[#E3D5CA] bg-[#F5EFE8] p-3 text-sm">
                    {!payload ? (
                        <p className="text-[#766D66]">{scopeOk ? "Enter a percent between 1 and 90." : "Choose a category to see how many products change."}</p>
                    ) : isFetching ? (
                        <p className="text-[#766D66]">Checking...</p>
                    ) : action === "apply" ? (
                        <p><b>{matched}</b> product{matched === 1 ? "" : "s"} in {where} will get <b>{pct}% off</b>. Example: {formatMoney(100)} becomes {formatMoney(100 - pct)}.</p>
                    ) : (
                        <p><b>{matched}</b> product{matched === 1 ? "" : "s"} in {where} {matched === 1 ? "has" : "have"} a discount that will be removed.</p>
                    )}
                </div>

                {confirming ? (
                    <div className="rounded-md border border-red-200 bg-red-50 p-3 text-sm">
                        <p className="text-red-700">{action === "apply" ? `Apply ${pct}% off to ${matched} products?` : `Remove the discount from ${matched} products?`} Customers will see the change straight away.</p>
                        <div className="mt-3 flex gap-2">
                            <button type="button" disabled={run.isPending} onClick={submit} className="rounded-md bg-red-600 px-4 py-2 text-white disabled:opacity-50">{run.isPending ? "Working..." : "Yes, continue"}</button>
                            <button type="button" onClick={() => setConfirming(false)} className={ghostButtonClass}>Back</button>
                        </div>
                    </div>
                ) : (
                    <div className="flex justify-end gap-2">
                        <button type="button" onClick={onClose} className={ghostButtonClass}>Cancel</button>
                        <button type="button" disabled={!payload || isFetching || matched === 0} onClick={() => setConfirming(true)} className={buttonClass}>
                            {action === "apply" ? "Apply discount" : "Remove discounts"}
                        </button>
                    </div>
                )}
            </div>
        </Modal>
    );
};

export default BulkDiscountModal;