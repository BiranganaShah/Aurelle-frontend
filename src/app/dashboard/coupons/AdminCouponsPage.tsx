import { useState, type ReactNode } from "react";
import toast from "react-hot-toast";
import { BadgeCheck, CalendarX, ChartColumn, Copy, Mail, Plus, Ticket, Trash2 } from "lucide-react";
import ProductPicker, { type PickedProduct } from "../../../components/admin/ProductPicker";
import { Drawer, FilterSelect, ListState, Pill, SearchBox, Segmented, StatCard, StatGrid, Tabs, Toggle, ToggleRow } from "../../../components/admin/kit";
import { Card, Field, PageTitle, buttonClass, ghostButtonClass, inputClass } from "../../../components/admin/ui";
import { useAdminCoupons, useCouponActions, useCouponSummary } from "../../../hook/api/useAdmin";
import type { CouponPayload, ICoupon } from "../../../types/admin";
import { couponSentence, couponTerms, discountLabel, generateCode } from "../../../utils/coupon";
import { formatMoney, formatShortDate } from "../../../utils/format";

const empty: CouponPayload = {
    code: "", discount_type: "PERCENT", discount_value: 10, max_discount: "", min_order_amount: 0,
    max_uses: "", per_customer_limit: 1, starts_at: "", expires_at: "", description: "", show_on_site: false, subscribers_only: false,
};

type State = "active" | "inactive" | "expired";
type Tab = "all" | State;
type Sort = "newest" | "oldest" | "used" | "expiring";

const stateOf = (c: ICoupon): State => (c.expires_at && new Date(c.expires_at) < new Date() ? "expired" : c.is_active ? "active" : "inactive");
const STATE_PILL = { active: { tone: "green", text: "Active" }, inactive: { tone: "amber", text: "Inactive" }, expired: { tone: "gray", text: "Expired" } } as const;

const SORT: Record<Sort, (a: ICoupon, b: ICoupon) => number> = {
    newest: (a, b) => (b.createdAt ?? "").localeCompare(a.createdAt ?? ""),
    oldest: (a, b) => (a.createdAt ?? "").localeCompare(b.createdAt ?? ""),
    used: (a, b) => b.used_count - a.used_count,
    expiring: (a, b) => (a.expires_at ?? "9999").localeCompare(b.expires_at ?? "9999"),
};

// an input with a small sign inside ("%" or "$")
const Affix = ({ prefix, suffix, children }: { prefix?: string; suffix?: string; children: ReactNode }) => (
    <div className="relative">
        {prefix && <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#766D66]">{prefix}</span>}
        {children}
        {suffix && <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[#766D66]">{suffix}</span>}
    </div>
);

const AdminCouponsPage = () => {
    const { data: coupons = [], isLoading, isError } = useAdminCoupons();
    const { data: summary } = useCouponSummary();
    const { create, update, remove, email, bulk } = useCouponActions();

    const [tab, setTab] = useState<Tab>("all");
    const [search, setSearch] = useState("");
    const [type, setType] = useState<"all" | "PERCENT" | "FIXED">("all");
    const [sort, setSort] = useState<Sort>("newest");
    const [selected, setSelected] = useState<Set<string>>(new Set());

    const [open, setOpen] = useState(false);
    const [form, setForm] = useState<CouponPayload>(empty);
    const [onlySelected, setOnlySelected] = useState(false);
    const [products, setProducts] = useState<PickedProduct[]>([]);

    const set = <K extends keyof CouponPayload>(key: K, value: CouponPayload[K]) => setForm({ ...form, [key]: value });
    const percent = form.discount_type === "PERCENT";

    // ---------- numbers ----------
    const count = (s: State) => coupons.filter((c) => stateOf(c) === s).length;
    const thisMonth = new Date().toISOString().slice(0, 7);
    const newThisMonth = coupons.filter((c) => c.createdAt?.startsWith(thisMonth)).length;
    const timesUsed = coupons.reduce((sum, c) => sum + c.used_count, 0);

    // ---------- list ----------
    const text = search.trim().toLowerCase();
    const rows = coupons
        .filter((c) => (tab === "all" || stateOf(c) === tab) && (type === "all" || c.discount_type === type))
        .filter((c) => !text || c.code.toLowerCase().includes(text) || (c.description ?? "").toLowerCase().includes(text))
        .sort(SORT[sort]);

    const allTicked = rows.length > 0 && rows.every((c) => selected.has(c._id));
    const tick = (id: string) => setSelected((prev) => { const next = new Set(prev); if (!next.delete(id)) next.add(id); return next; });
    const runBulk = (action: "on" | "off" | "delete") => {
        if (action === "delete" && !window.confirm(`Delete ${selected.size} coupon(s)?`)) return;
        bulk.mutate({ ids: [...selected], action }, { onSuccess: () => setSelected(new Set()) });
    };

    const copyCode = async (code: string) => {
        try {
            await navigator.clipboard.writeText(code);
            toast.success("Code copied");
        } catch {
            toast(`Your code: ${code}`);
        }
    };

    // ---------- create ----------
    const openForm = () => {
        setForm(empty);
        setOnlySelected(false);
        setProducts([]);
        setOpen(true);
    };

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        if (percent && Number(form.discount_value) > 90) return toast.error("Percent discount cannot be more than 90.");
        if (form.starts_at && form.expires_at && form.expires_at < form.starts_at) return toast.error("The expiry date must be after the start date.");
        if (onlySelected && products.length === 0) return toast.error("Choose at least one product, or select all products.");

        create.mutate({ ...form, max_discount: percent ? form.max_discount : "", product_ids: onlySelected ? products.map((p) => p._id) : [] }, { onSuccess: () => setOpen(false) });
    };

    const outline = "inline-flex items-center justify-center gap-1.5 rounded-lg border border-[#DDCCC0] bg-white px-3 py-1.5 text-sm font-medium transition-colors hover:border-[#A8757B] hover:text-[#A8757B] disabled:opacity-40";

    return (
        <div>
            <PageTitle
                title="Coupons"
                text={`(${coupons.length} total coupons)`}
                action={<button type="button" onClick={openForm} className={`${buttonClass} flex items-center gap-2`}><Plus size={15} /> Create Coupon</button>}
            />

            <StatGrid>
                <StatCard icon={Ticket} label="Total Coupons" value={coupons.length} note={`+${newThisMonth} new this month`} />
                <StatCard icon={BadgeCheck} label="Active Coupons" value={count("active")} note="Generating sales" />
                <StatCard icon={CalendarX} label="Expired" value={count("expired")} note="Campaigns concluded" />
                <StatCard icon={ChartColumn} label="Total Times Used" value={`${timesUsed.toLocaleString("en-US")} times`} note={summary ? `${formatMoney(summary.saved)} saved` : undefined} />
            </StatGrid>

            <Tabs
                value={tab}
                onChange={setTab}
                tabs={[
                    { value: "all", label: "All", count: coupons.length },
                    { value: "active", label: "Active", count: count("active") },
                    { value: "inactive", label: "Inactive", count: count("inactive") },
                    { value: "expired", label: "Expired", count: count("expired") },
                ]}
            />

            <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center">
                <SearchBox value={search} onChange={setSearch} placeholder="Search by coupon code..." />
                <FilterSelect label="Type" value={type} onChange={setType} options={[{ value: "all", label: "All Types" }, { value: "PERCENT", label: "Percentage" }, { value: "FIXED", label: "Fixed Amount" }]} />
                <FilterSelect label="Sort" value={sort} onChange={setSort} options={[{ value: "newest", label: "Newest First" }, { value: "oldest", label: "Oldest First" }, { value: "used", label: "Most Used" }, { value: "expiring", label: "Expiring Soon" }]} />
            </div>

            <Card className="overflow-hidden">
                <div className="flex flex-wrap items-center gap-4 border-b border-[#E3D5CA] bg-[#F5EFE8] px-4 py-3 text-xs font-medium text-[#766D66]">
                    <label className="flex items-center gap-3">
                        <input type="checkbox" checked={allTicked} onChange={() => setSelected(allTicked ? new Set() : new Set(rows.map((c) => c._id)))} aria-label="Select all coupons" />
                        Coupon
                    </label>
                    {selected.size > 0 && (
                        <div className="ml-auto flex flex-wrap items-center gap-3 text-sm">
                            <span className="text-[#171515]">{selected.size} selected</span>
                            <button type="button" disabled={bulk.isPending} onClick={() => runBulk("on")} className="text-[#A8757B] hover:underline">Turn on</button>
                            <button type="button" disabled={bulk.isPending} onClick={() => runBulk("off")} className="text-[#A8757B] hover:underline">Turn off</button>
                            <button type="button" disabled={bulk.isPending} onClick={() => runBulk("delete")} className="text-red-600 hover:underline">Delete</button>
                        </div>
                    )}
                </div>

                <ListState isLoading={isLoading} isError={isError} isEmpty={rows.length === 0} name="coupons" emptyText={coupons.length === 0 ? "No coupons yet." : "No coupons match your search."}>
                    <ul className="divide-y divide-[#EEE3DA]">
                        {rows.map((c) => {
                            const state = stateOf(c);
                            const pill = STATE_PILL[state];
                            const expired = state === "expired";
                            const pct = c.max_uses ? Math.min(100, (c.used_count / c.max_uses) * 100) : 0;
                            const terms = couponTerms(c);

                            return (
                                <li key={c._id} className={`flex flex-wrap items-center gap-x-5 gap-y-3 p-4 ${selected.has(c._id) ? "bg-[#FBF1EE]" : ""}`}>
                                    <input type="checkbox" checked={selected.has(c._id)} onChange={() => tick(c._id)} aria-label={`Select ${c.code}`} />

                                    <div className="min-w-[260px] flex-1">
                                        <div className="flex flex-wrap items-center gap-2">
                                            <span className="inline-flex items-center gap-2 rounded-md border border-dashed border-[#C9969C] bg-[#FBF1EE] px-2.5 py-1 text-sm font-semibold">
                                                <Ticket size={14} className="text-[#A8757B]" /> {c.code}
                                                <button type="button" onClick={() => copyCode(c.code)} aria-label={`Copy ${c.code}`} className="text-[#766D66] hover:text-[#A8757B]"><Copy size={13} /></button>
                                            </span>
                                            {c.subscribers_only && <Pill tone="sky">Subscribers only</Pill>}
                                        </div>

                                        <p className="mt-2 text-sm text-[#4A423D]">
                                            <span className="font-medium text-[#171515]">{discountLabel(c)}</span>
                                            {[...terms, c.product_ids?.length ? `${c.product_ids.length} product${c.product_ids.length === 1 ? "" : "s"}` : ""].filter(Boolean).map((t) => <span key={t}> · {t}</span>)}
                                        </p>

                                        <div className="mt-2 flex items-center gap-3">
                                            <div className="h-1.5 w-40 overflow-hidden rounded-full bg-[#EADFD5]"><div className="h-full rounded-full bg-[#A8757B]" style={{ width: `${pct}%` }} /></div>
                                            <span className="text-xs text-[#766D66]">{c.used_count.toLocaleString("en-US")} / {c.max_uses ? c.max_uses.toLocaleString("en-US") : "Unlimited"} used</span>
                                        </div>

                                        <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-[#766D66]">
                                            <span>{expired ? `Expired ${formatShortDate(c.expires_at as string)}` : `Valid: ${c.starts_at ? `${formatShortDate(c.starts_at)} - ` : ""}${c.expires_at ? formatShortDate(c.expires_at) : "Ongoing"}`}</span>
                                            <Pill tone={pill.tone}>{pill.text}</Pill>
                                        </div>
                                    </div>

                                    <div className="flex flex-col gap-2.5">
                                        <div className="flex gap-6">
                                            <div className="flex w-36 flex-col gap-2.5">
                                                <ToggleRow label="Active" checked={c.is_active} disabled={expired} onChange={(v) => update.mutate({ id: c._id, payload: { is_active: v } })} />
                                                <ToggleRow label="Show on website" checked={Boolean(c.show_on_site)} disabled={c.subscribers_only} title={c.subscribers_only ? "Subscribers-only codes are never shown on the website" : undefined} onChange={(v) => update.mutate({ id: c._id, payload: { show_on_site: v } })} />
                                            </div>
                                            <div className="flex flex-col gap-2">
                                                <button
                                                    type="button"
                                                    disabled={email.isPending || !c.is_active || expired}
                                                    onClick={() => window.confirm(`Email code ${c.code} to all subscribers now?${c.emailed_at ? " It was already emailed before." : ""}`) && email.mutate(c._id)}
                                                    title={c.emailed_at ? `Last emailed to ${c.emailed_count} subscribers` : "Email this code to all subscribers"}
                                                    className={outline}
                                                >
                                                    <Mail size={14} /> {c.emailed_at ? "Email again" : "Email to subscribers"}
                                                </button>
                                                <button type="button" onClick={() => window.confirm(`Delete coupon ${c.code}?`) && remove.mutate(c._id)} className={`${outline} hover:!border-red-300 hover:!text-red-600`}><Trash2 size={14} /> Delete</button>
                                            </div>
                                        </div>
                                    </div>
                                </li>
                            );
                        })}
                    </ul>
                </ListState>
            </Card>

            {open && (
                <Drawer
                    title="Create Coupon"
                    onClose={() => setOpen(false)}
                    footer={
                        <>
                            <button type="button" onClick={() => setOpen(false)} className={ghostButtonClass}>Cancel</button>
                            <button type="submit" form="coupon-form" disabled={create.isPending} className={buttonClass}>{create.isPending ? "Saving..." : "Create Coupon"}</button>
                        </>
                    }
                >
                    <form id="coupon-form" onSubmit={submit} className="space-y-4">
                        <Field label="Code" plain>
                            <div className="flex gap-2">
                                <input required value={form.code} onChange={(e) => set("code", e.target.value.toUpperCase())} placeholder="WELCOME10" maxLength={20} aria-label="Code" className={inputClass} />
                                <button type="button" onClick={() => set("code", generateCode())} className={`${ghostButtonClass} shrink-0`}>Generate Code</button>
                            </div>
                        </Field>

                        <Field label="Discount Type" plain>
                            <Segmented value={form.discount_type} onChange={(v) => set("discount_type", v)} options={[{ value: "PERCENT", label: "Percentage" }, { value: "FIXED", label: "Fixed Amount" }]} />
                        </Field>

                        <div className="grid grid-cols-2 gap-3">
                            <Field label="Discount Value">
                                <Affix prefix={percent ? undefined : "$"} suffix={percent ? "%" : undefined}>
                                    <input required type="number" min="0.01" max={percent ? 90 : undefined} step="0.01" value={form.discount_value} onChange={(e) => set("discount_value", e.target.value)} className={`${inputClass} ${percent ? "pr-8" : "pl-7"}`} />
                                </Affix>
                            </Field>
                            {percent ? (
                                <Field label="Maximum Discount Cap" hint="Empty = no cap">
                                    <Affix prefix="$"><input type="number" min="0.01" step="0.01" value={form.max_discount} onChange={(e) => set("max_discount", e.target.value)} className={`${inputClass} pl-7`} /></Affix>
                                </Field>
                            ) : <div />}
                        </div>

                        <Field label="Minimum Order Amount">
                            <Affix prefix="$"><input type="number" min="0" step="0.01" value={form.min_order_amount} onChange={(e) => set("min_order_amount", e.target.value)} className={`${inputClass} pl-7`} /></Affix>
                        </Field>

                        <div className="grid grid-cols-2 gap-3">
                            <Field label="Usage Limit (Total)" hint="Empty = unlimited"><input type="number" min="1" value={form.max_uses} onChange={(e) => set("max_uses", e.target.value)} className={inputClass} /></Field>
                            <Field label="Usage Limit Per Customer" hint="Empty = unlimited"><input type="number" min="1" value={form.per_customer_limit} onChange={(e) => set("per_customer_limit", e.target.value)} className={inputClass} /></Field>
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                            <Field label="Start Date" hint="Empty = works from today"><input type="date" value={form.starts_at} onChange={(e) => set("starts_at", e.target.value)} className={inputClass} /></Field>
                            <Field label="Expiry Date"><input type="date" min={form.starts_at} value={form.expires_at} onChange={(e) => set("expires_at", e.target.value)} className={inputClass} /></Field>
                        </div>

                        <Field label="Visibility" plain>
                            <ToggleRow label="Show on website" checked={Boolean(form.show_on_site)} disabled={form.subscribers_only} onChange={(v) => set("show_on_site", v)} />
                        </Field>

                        <details className="rounded-lg border border-[#E3D5CA] p-3">
                            <summary className="cursor-pointer text-sm font-medium">More options</summary>
                            <div className="mt-3 space-y-4">
                                <Field label="Note for yourself (optional)"><input value={form.description} onChange={(e) => set("description", e.target.value)} className={inputClass} /></Field>

                                <Field label="Discount applies to">
                                    <select value={onlySelected ? "selected" : "all"} onChange={(e) => setOnlySelected(e.target.value === "selected")} className={inputClass}>
                                        <option value="all">All products in the bag</option>
                                        <option value="selected">Only selected products</option>
                                    </select>
                                </Field>
                                {onlySelected && (
                                    <div>
                                        <ProductPicker value={products} onChange={setProducts} />
                                        <p className="mt-2 text-xs text-[#766D66]">These products show “use code {form.code || "..."}” on the website while this coupon is running.</p>
                                    </div>
                                )}

                                <div className="flex items-start gap-3">
                                    <Toggle checked={Boolean(form.subscribers_only)} onChange={(v) => setForm({ ...form, subscribers_only: v, show_on_site: v ? false : form.show_on_site })} label="Only for newsletter subscribers" />
                                    <span>
                                        Only for newsletter subscribers
                                        <span className="block text-xs text-[#766D66]">Sent in the welcome email of every new subscriber and only they can use it. It is never shown on the website.</span>
                                    </span>
                                </div>
                            </div>
                        </details>

                        <div>
                            <p className="mb-1.5 text-xs font-medium text-[#4A423D]">Live Shop Preview</p>
                            <p className="flex items-start gap-2 rounded-lg border border-dashed border-[#C9969C] bg-[#FBF1EE] p-3 text-sm"><Ticket size={16} className="mt-0.5 shrink-0 text-[#A8757B]" /> {couponSentence(form.code, form)}</p>
                        </div>
                    </form>
                </Drawer>
            )}
        </div>
    );
};

export default AdminCouponsPage;
