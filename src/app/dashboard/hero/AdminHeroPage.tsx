import { useState } from "react";
import { ArrowRight, Copy, GripVertical, Pencil, Plus, Trash2 } from "lucide-react";
import ImagePicker from "../../../components/admin/ImagePicker";
import BannerPreview from "../../../components/admin/BannerPreview";
import { Drawer, ListState, Pill, Segmented, Toggle, type PillTone } from "../../../components/admin/kit";
import { Card, Field, PageTitle, buttonClass, ghostButtonClass, inputClass } from "../../../components/admin/ui";
import { useObjectUrl } from "../../../hook/useObjectUrl";
import { useDragSort } from "../../../hook/useDragSort";
import { useAdminCoupons } from "../../../hook/api/useAdmin";
import { useAdminCampaigns, useCampaignActions } from "../../../hook/api/useContent";
import { toFormData } from "../../../services/contentService";
import type { IAdminCampaign, TextColor, TextPosition } from "../../../types/content";
import { formatShortDate } from "../../../utils/format";

const empty = {
    title: "", subtitle: "", button_text: "Shop Now", button_link: "/shop", coupon_code: "",
    starts_at: "", ends_at: "", is_active: true,
    text_position: "left" as TextPosition, text_color: "light" as TextColor, overlay: 30,
};

const toInput = (iso: string | null) => (iso ? new Date(iso).toLocaleDateString("en-CA") : "");

const statusOf = (c: IAdminCampaign): { text: string; tone: PillTone } => {
    const now = new Date();
    if (c.ends_at && new Date(c.ends_at) < now) return { text: "Ended", tone: "gray" };
    if (!c.is_active) return { text: "Draft", tone: "gray" };
    if (c.starts_at && new Date(c.starts_at) > now) return { text: "Scheduled", tone: "sky" };
    return { text: "Active", tone: "rose" };
};

// the line under the title: when the banner runs
const scheduleOf = (c: IAdminCampaign, status: string) => {
    const start = c.starts_at ? formatShortDate(c.starts_at) : formatShortDate(c.createdAt);
    if (status === "Ended") return `Ended ${formatShortDate(c.ends_at as string)}`;
    if (status === "Scheduled") return `${start} - ${c.ends_at ? formatShortDate(c.ends_at) : "No end date"}`;
    if (!c.starts_at && !c.ends_at) return status === "Draft" ? "No schedule" : `Ongoing · Started ${start}`;
    return c.ends_at ? `${start} - ${formatShortDate(c.ends_at)}` : `Ongoing · Started ${start}`;
};

const AdminHeroPage = () => {
    const { data: campaigns = [], isLoading, isError } = useAdminCampaigns();
    const { data: coupons } = useAdminCoupons();
    const { save, remove, duplicate, reorder } = useCampaignActions();
    const drag = useDragSort(campaigns, (ids, rollback) => reorder.mutate(ids, { onError: rollback }));

    const [editing, setEditing] = useState<IAdminCampaign | "new" | null>(null);
    const [form, setForm] = useState(empty);
    const [ongoing, setOngoing] = useState(true);
    const [image, setImage] = useState<File | null>(null);
    const [mobileImage, setMobileImage] = useState<File | null>(null);
    const [removeMobile, setRemoveMobile] = useState(false);
    const [view, setView] = useState<"desktop" | "mobile">("desktop");

    const saved = editing && editing !== "new" ? editing : null;
    const desktopUrl = useObjectUrl(image) || saved?.image?.url || "";
    const mobileUrl = useObjectUrl(mobileImage) || (removeMobile ? "" : saved?.mobile_image?.url) || "";

    const activeCount = campaigns.filter((c) => statusOf(c).text === "Active").length;
    // the home page shows the first active banner
    const liveId = drag.items.find((c) => statusOf(c).text === "Active")?._id;

    const openForm = (campaign: IAdminCampaign | "new") => {
        setEditing(campaign);
        setImage(null);
        setMobileImage(null);
        setRemoveMobile(false);
        setView("desktop");
        setOngoing(campaign === "new" ? true : !campaign.ends_at);
        setForm(campaign === "new" ? empty : { ...empty, ...campaign, coupon_code: campaign.coupon_code ?? "", starts_at: toInput(campaign.starts_at), ends_at: toInput(campaign.ends_at) });
    };

    const set = <K extends keyof typeof empty>(key: K, value: (typeof empty)[K]) => setForm({ ...form, [key]: value });

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        const { title, subtitle, button_text, button_link, coupon_code, starts_at, is_active, text_position, text_color, overlay } = form;
        save.mutate(
            {
                id: saved?._id ?? null,
                form: toFormData(
                    { title, subtitle, button_text, button_link, coupon_code, starts_at, ends_at: ongoing ? "" : form.ends_at, is_active, text_position, text_color, overlay, remove_mobile_image: removeMobile },
                    { image, mobile_image: mobileImage }
                ),
            },
            { onSuccess: () => setEditing(null) }
        );
    };

    const toggle = (c: IAdminCampaign) => save.mutate({ id: c._id, form: toFormData({ is_active: !c.is_active }) });
    const action = "flex items-center gap-1.5 text-sm text-[#4A423D] hover:text-[#A8757B]";

    return (
        <div>
            <PageTitle
                title="Hero Banner"
                text={`(${campaigns.length} banner${campaigns.length === 1 ? "" : "s"} total · ${activeCount} active)`}
                action={<button type="button" onClick={() => openForm("new")} className={`${buttonClass} flex items-center gap-2`}><Plus size={15} /> Add Banner</button>}
            />

            <p className="-mt-3 mb-4 text-xs text-[#766D66]">The home page shows the first active banner. Drag the handle (or use the arrow keys on it) to change the order.</p>

            <ListState isLoading={isLoading} isError={isError} isEmpty={campaigns.length === 0} name="banners" emptyText="No banners yet. The normal hero is shown on the home page.">
                <div className="space-y-3">
                    {drag.items.map((c, index) => {
                        const status = statusOf(c);
                        const dropping = drag.overId === c._id && drag.dragId !== c._id;
                        return (
                            <Card key={c._id} className={`p-4 transition-colors ${c._id === liveId ? "border-[#C9969C] bg-[#FBF1EE]" : ""} ${dropping ? "ring-2 ring-[#A8757B]" : ""} ${drag.dragId === c._id ? "opacity-50" : ""}`}>
                                <div {...drag.rowProps(c._id, index)} className="flex flex-wrap items-center gap-x-4 gap-y-3">
                                    <div className="flex items-center gap-2 text-[#766D66]">
                                        <button type="button" {...drag.handleProps(c._id, index)} aria-label="Drag to change the order" className="cursor-grab rounded p-1 hover:bg-black/5 active:cursor-grabbing"><GripVertical size={16} /></button>
                                        <span className="w-4 text-base font-medium text-[#171515]">{index + 1}</span>
                                    </div>

                                    <div className="w-full sm:w-52 sm:shrink-0">
                                        <BannerPreview variant="thumb" image={c.image?.url} title={c.title} buttonText={c.button_text} position={c.text_position} color={c.text_color} overlay={c.overlay} />
                                    </div>

                                    <div className="min-w-[200px] flex-1">
                                        <div className="flex items-start justify-between gap-3">
                                            <div className="min-w-0">
                                                <p className="truncate text-base font-semibold">{c.title}</p>
                                                <p className="truncate text-sm text-[#766D66]">{c.subtitle || "No subtitle"}</p>
                                            </div>
                                            <label className="flex shrink-0 items-center gap-2 text-sm">
                                                Active <Toggle checked={c.is_active} onChange={() => toggle(c)} label={`Turn ${c.is_active ? "off" : "on"} ${c.title}`} />
                                            </label>
                                        </div>

                                        <div className="mt-2 flex flex-wrap items-center gap-2 text-sm text-[#766D66]">
                                            <span className="inline-flex items-center gap-1.5 rounded-md border border-[#DDCCC0] bg-white px-2.5 py-1 text-[#171515]">{c.button_text} <ArrowRight size={13} /></span>
                                            <span>{c.button_link}</span>
                                        </div>

                                        <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                                            <div className="flex items-center gap-2 text-sm text-[#766D66]">
                                                <Pill tone={status.tone}>{status.text}</Pill>
                                                <span>{scheduleOf(c, status.text)}</span>
                                            </div>
                                            <div className="flex items-center gap-4">
                                                <button type="button" onClick={() => openForm(c)} className={action}><Pencil size={14} /> Edit</button>
                                                <button type="button" disabled={duplicate.isPending} onClick={() => duplicate.mutate(c._id)} className={`${action} disabled:opacity-50`}><Copy size={14} /> Duplicate</button>
                                                <button type="button" onClick={() => window.confirm(`Delete "${c.title}"?`) && remove.mutate(c._id)} className="flex items-center gap-1.5 text-sm text-red-600 hover:underline"><Trash2 size={14} /> Delete</button>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </Card>
                        );
                    })}
                </div>
            </ListState>

            {editing && (
                <Drawer
                    title={saved ? `Edit Banner — ${saved.title}` : "New Banner"}
                    onClose={() => setEditing(null)}
                    footer={
                        <>
                            <button type="button" onClick={() => setEditing(null)} className={ghostButtonClass}>Cancel</button>
                            <button type="submit" form="banner-form" disabled={save.isPending} className={buttonClass}>{save.isPending ? "Saving..." : "Save Changes"}</button>
                        </>
                    }
                >
                    <form id="banner-form" onSubmit={submit} className="space-y-4">
                        <div className="grid grid-cols-2 gap-3">
                            <Field label="Main Desktop Image (1920x800px)" plain>
                                <ImagePicker layout="stack" previewClass="aspect-[12/5]" current={saved?.image?.url} file={image} onChange={setImage} />
                            </Field>
                            <Field label="Mobile Image (750 x 900)" plain>
                                <ImagePicker layout="stack" previewClass="aspect-[12/5]" current={removeMobile ? undefined : saved?.mobile_image?.url} file={mobileImage} onChange={(f) => { setMobileImage(f); setRemoveMobile(false); }} onRemove={() => setRemoveMobile(true)} />
                            </Field>
                        </div>

                        <Field label="Banner Title" required><input required value={form.title} onChange={(e) => set("title", e.target.value)} maxLength={120} className={inputClass} /></Field>
                        <Field label="Subtitle"><input value={form.subtitle} onChange={(e) => set("subtitle", e.target.value)} maxLength={300} className={inputClass} /></Field>

                        <div className="grid grid-cols-2 gap-3">
                            <Field label="Button Text"><input value={form.button_text} onChange={(e) => set("button_text", e.target.value)} maxLength={30} className={inputClass} /></Field>
                            <Field label="Button Link"><input value={form.button_link} onChange={(e) => set("button_link", e.target.value)} placeholder="/shop" className={inputClass} /></Field>
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                            <Field label="Text Position" plain>
                                <Segmented value={form.text_position} onChange={(v) => set("text_position", v)} options={[{ value: "left", label: "Left" }, { value: "center", label: "Center" }, { value: "right", label: "Right" }]} />
                            </Field>
                            <Field label="Text Color" plain>
                                <Segmented value={form.text_color} onChange={(v) => set("text_color", v)} options={[{ value: "dark", label: "Dark" }, { value: "light", label: "Light" }]} />
                            </Field>
                        </div>

                        <Field label="Overlay Darkness" plain>
                            <div className="flex items-center gap-3">
                                <input type="range" min={0} max={80} step={5} value={form.overlay} onChange={(e) => set("overlay", Number(e.target.value))} aria-label="Overlay darkness" className="h-2 flex-1 cursor-pointer accent-[#A8757B]" />
                                <span className="w-10 text-right text-sm font-medium">{form.overlay}%</span>
                            </div>
                        </Field>

                        <div className="grid grid-cols-2 gap-3">
                            <Field label="Start Date" hint="Empty = starts now"><input type="date" value={form.starts_at} onChange={(e) => set("starts_at", e.target.value)} className={inputClass} /></Field>
                            <Field label="End Date"><input type="date" min={form.starts_at} disabled={ongoing} value={ongoing ? "" : form.ends_at} onChange={(e) => set("ends_at", e.target.value)} className={`${inputClass} disabled:opacity-50`} /></Field>
                        </div>
                        <label className="flex items-center gap-2"><input type="checkbox" checked={ongoing} onChange={(e) => setOngoing(e.target.checked)} /> Ongoing (no end date)</label>

                        <Field label="Coupon code (optional)" hint="The banner shows this code and is hidden for a customer who cannot use it any more.">
                            <input list="coupon-codes" value={form.coupon_code} onChange={(e) => set("coupon_code", e.target.value.toUpperCase())} placeholder="NEWYEAR20" className={inputClass} />
                            <datalist id="coupon-codes">{coupons?.filter((c) => !c.subscribers_only).map((c) => <option key={c._id} value={c.code} />)}</datalist>
                        </Field>

                        <div className="flex items-center gap-2">
                            <Toggle checked={form.is_active} onChange={(v) => set("is_active", v)} label="Banner is active" />
                            <span>Banner is active</span>
                        </div>

                        <div className="rounded-xl border border-[#E3D5CA] p-3">
                            <div className="mb-3 flex items-center justify-between gap-3">
                                <p className="text-sm font-semibold">Live Preview</p>
                                <div className="w-40">
                                    <Segmented value={view} onChange={setView} options={[{ value: "desktop", label: "Desktop" }, { value: "mobile", label: "Mobile" }]} />
                                </div>
                            </div>
                            <BannerPreview
                                variant={view}
                                image={view === "mobile" ? mobileUrl || desktopUrl : desktopUrl}
                                title={form.title}
                                subtitle={form.subtitle}
                                buttonText={form.button_text}
                                position={form.text_position}
                                color={form.text_color}
                                overlay={form.overlay}
                            />
                        </div>
                    </form>
                </Drawer>
            )}
        </div>
    );
};

export default AdminHeroPage;
