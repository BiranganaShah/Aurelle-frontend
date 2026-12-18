import type { ComponentType, ReactNode } from "react";
import { ChevronLeft, ChevronRight, Search, UploadCloud, X } from "lucide-react";
import { Card, ghostButtonClass, inputClass, useEscape } from "./ui";

// Small building blocks shared by the admin pages (Story, Hero, Coupons, Support, ...).
// Every page uses these, so fonts, sizes and colours stay the same everywhere.

// ---------- status pill ----------
const PILL = {
    green: "bg-green-50 text-green-700",
    amber: "bg-amber-50 text-amber-700",
    gray: "bg-gray-100 text-gray-600",
    rose: "bg-[#F1E4DA] text-[#8A5A60]",
    sky: "bg-sky-50 text-sky-700",
    red: "bg-red-50 text-red-600",
};
export type PillTone = keyof typeof PILL;

export const Pill = ({ tone = "gray", children }: { tone?: PillTone; children: ReactNode }) => (
    <span className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-medium ${PILL[tone]}`}>{children}</span>
);

// ---------- on / off switch ----------
export const Toggle = ({ checked, onChange, label, disabled, title }: { checked: boolean; onChange: (value: boolean) => void; label?: string; disabled?: boolean; title?: string }) => (
    <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        title={title}
        disabled={disabled}
        onClick={() => onChange(!checked)}
        className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors disabled:cursor-not-allowed disabled:opacity-40 ${checked ? "bg-[#A8757B]" : "bg-[#D9CCC2]"}`}
    >
        <span className={`inline-block h-4 w-4 rounded-full bg-white shadow transition-transform ${checked ? "translate-x-[18px]" : "translate-x-0.5"}`} />
    </button>
);

// label + switch in one row (forms and lists)
export const ToggleRow = ({ label, ...toggle }: { label: string; checked: boolean; onChange: (value: boolean) => void; disabled?: boolean; title?: string }) => (
    <div className="flex items-center justify-between gap-3">
        <span className="text-sm">{label}</span>
        <Toggle label={label} {...toggle} />
    </div>
);

// ---------- choose one of a few options ----------
export const Segmented = <T extends string>({ value, options, onChange }: { value: T; options: { value: T; label: string }[]; onChange: (value: T) => void }) => (
    <div className="inline-flex w-full rounded-lg border border-[#DDCCC0] bg-white p-0.5">
        {options.map((o) => (
            <button
                key={o.value}
                type="button"
                onClick={() => onChange(o.value)}
                aria-pressed={value === o.value}
                className={`flex-1 rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${value === o.value ? "bg-[#171515] text-white" : "text-[#766D66] hover:text-[#171515]"}`}
            >
                {o.label}
            </button>
        ))}
    </div>
);

// ---------- numbers at the top of a page ----------
// every page shows the same cards in the same size: 4 in a row (5 on the orders page)
export const StatGrid = ({ children, cols = 4 }: { children: ReactNode; cols?: 4 | 5 }) => (
    <div className={`mb-4 grid grid-cols-2 gap-3 ${cols === 5 ? "md:grid-cols-3 xl:grid-cols-5" : "lg:grid-cols-4"}`}>{children}</div>
);

// "↑ 12.5%" in green or "↓ 3.0%" in red. null = nothing to compare with.
export const Trend = ({ value, unit = "%", title }: { value: number | null; unit?: string; title?: string }) =>
    value === null ? null : (
        <span title={title} className={`whitespace-nowrap font-medium ${value >= 0 ? "text-green-600" : "text-red-600"}`}>
            {value >= 0 ? "↑" : "↓"} {Math.abs(value).toFixed(1)}{unit}
        </span>
    );

const NOTE_TONE = { muted: "text-[#766D66]", good: "text-green-700", bad: "text-red-600", alert: "text-[#A64D63]" };

export const StatCard = ({ icon: Icon, label, value, note, noteTone = "muted", trend, valueFirst, onClick }: { icon?: ComponentType<{ size?: number }>; label: string; value: ReactNode; note?: ReactNode; noteTone?: keyof typeof NOTE_TONE; trend?: ReactNode; valueFirst?: boolean; onClick?: () => void }) => {
    const card = (
        <Card className={`flex h-full min-h-[76px] items-center gap-3 p-3.5 ${onClick ? "transition-all hover:-translate-y-0.5 hover:border-[#A8757B]/50 hover:shadow-md" : ""}`}>
            {Icon && (
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#F1E4DA] text-[#A8757B]">
                    <Icon size={19} />
                </span>
            )}
            <div className="min-w-0">
                {!valueFirst && <p className="truncate text-xs text-[#766D66]">{label}</p>}
                <p className="truncate text-xl font-semibold leading-tight">{value}</p>
                {valueFirst && <p className="flex flex-wrap items-center gap-x-2 text-xs text-[#766D66]">{label}{trend}</p>}
                {note && <p className={`truncate text-xs ${NOTE_TONE[noteTone]}`}>{note}</p>}
            </div>
        </Card>
    );
    return onClick ? <button type="button" onClick={onClick} className="block h-full w-full text-left">{card}</button> : card;
};

// ---------- tabs with a count ----------
export const Tabs = <T extends string>({ value, tabs, onChange }: { value: T; tabs: { value: T; label: string; count: number }[]; onChange: (value: T) => void }) => (
    <div className="mb-3 flex flex-wrap gap-x-6 border-b border-[#E3D5CA]" role="tablist">
        {tabs.map((t) => (
            <button
                key={t.value}
                type="button"
                role="tab"
                aria-selected={value === t.value}
                onClick={() => onChange(t.value)}
                className={`-mb-px border-b-2 px-0.5 pb-2.5 pt-1 text-sm font-medium transition-colors ${value === t.value ? "border-[#A8757B] text-[#A8757B]" : "border-transparent text-[#766D66] hover:text-[#171515]"}`}
            >
                {t.label} <span className="opacity-70">({t.count})</span>
            </button>
        ))}
    </div>
);

// ---------- search box and drop-down filters ----------
export const SearchBox = ({ value, onChange, placeholder }: { value: string; onChange: (value: string) => void; placeholder: string }) => (
    <div className="relative min-w-0 flex-1 sm:min-w-[220px]">
        <Search size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#766D66]" />
        <input value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} aria-label={placeholder} className={`${inputClass} pl-9`} />
    </div>
);

// The label is part of every option ("Sort: Newest first"), so the closed box tells what it filters
export const FilterSelect = <T extends string>({ label, value, options, onChange }: { label: string; value: T; options: { value: T; label: string }[]; onChange: (value: T) => void }) => (
    <select value={value} onChange={(e) => onChange(e.target.value as T)} aria-label={label} className={`${inputClass} !w-auto shrink-0 cursor-pointer pr-8`}>
        {options.map((o) => (
            <option key={o.value} value={o.value}>{label}: {o.label}</option>
        ))}
    </select>
);

// ---------- loading / error / empty text of a list ----------
export const ListState = ({ isLoading, isError, isEmpty, name, emptyText, children }: { isLoading: boolean; isError: boolean; isEmpty: boolean; name: string; emptyText: string; children: ReactNode }) => {
    if (isLoading) return <p className="p-6 text-sm text-[#766D66]">Loading {name}...</p>;
    if (isError) return <p className="p-6 text-sm text-red-600">Could not load {name}.</p>;
    if (isEmpty) return <p className="p-10 text-center text-sm text-[#766D66]">{emptyText}</p>;
    return <>{children}</>;
};

// ---------- round picture with the first letters of a name ----------
const AVATAR = ["bg-[#B76E79]", "bg-[#C79A8C]", "bg-[#9C7A7F]", "bg-[#B08968]", "bg-[#A8757B]"];

export const Avatar = ({ name, size = "md" }: { name: string; size?: "md" | "lg" }) => {
    const initials = name.trim().split(/\s+/).slice(0, 2).map((w) => w[0]?.toUpperCase()).join("") || "?";
    const color = AVATAR[[...name].reduce((sum, ch) => sum + ch.charCodeAt(0), 0) % AVATAR.length];
    return <span className={`flex shrink-0 items-center justify-center rounded-full font-medium text-white ${color} ${size === "lg" ? "h-12 w-12 text-base" : "h-10 w-10 text-sm"}`}>{initials}</span>;
};

// ---------- side panel for editing (opens from the right) ----------
export const Drawer = ({ title, onClose, children, footer }: { title: string; onClose: () => void; children: ReactNode; footer?: ReactNode }) => {
    useEscape(onClose);

    return (
        <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true" aria-label={title}>
            <div className="absolute inset-0 bg-black/40 backdrop-blur-[2px]" onClick={onClose} />
            <aside className="relative flex h-full w-full max-w-[460px] flex-col bg-[#FFFCF9] shadow-2xl">
                <div className="flex items-center justify-between border-b border-[#E3D5CA] px-5 py-4">
                    <h2 className="text-lg font-semibold">{title}</h2>
                    <button type="button" onClick={onClose} aria-label="Close" className="rounded-full p-1 hover:bg-black/5"><X size={18} /></button>
                </div>
                <div className="flex-1 overflow-y-auto p-5">{children}</div>
                {footer && <div className="flex justify-end gap-3 border-t border-[#E3D5CA] px-5 py-4">{footer}</div>}
            </aside>
        </div>
    );
};

// ---------- dashed box to choose a file (video, ...) ----------
export const FileDrop = ({ accept, onFile, title, hint }: { accept: string; onFile: (file: File | null) => void; title: string; hint: string }) => (
    <label className="flex cursor-pointer flex-col items-center justify-center gap-1 rounded-lg border border-dashed border-[#DDCCC0] bg-white px-3 py-4 text-center text-[#766D66] hover:border-[#A8757B]">
        <UploadCloud size={22} />
        <span className="text-xs font-medium text-[#171515]">{title}</span>
        <span className="text-xs">{hint}</span>
        <input type="file" accept={accept} className="hidden" onChange={(e) => { onFile(e.target.files?.[0] ?? null); e.target.value = ""; }} />
    </label>
);

// ---------- Prev  1 2 3  Next (the same on every page) ----------
const pageNumbers = (page: number, pages: number): (number | "gap")[] => {
    const list: (number | "gap")[] = [];
    for (let n = 1; n <= pages; n++) {
        if (n === 1 || n === pages || Math.abs(n - page) <= 1) list.push(n);
        else if (list[list.length - 1] !== "gap") list.push("gap");
    }
    return list;
};

export const Pagination = ({ page, pages, onPage, summary, className = "" }: { page: number; pages: number; onPage: (page: number) => void; summary?: ReactNode; className?: string }) => (
    <div className={`flex flex-wrap items-center justify-between gap-3 text-sm text-[#766D66] ${className}`}>
        <div>{summary}</div>
        {pages > 1 && (
            <nav className="flex items-center gap-1" aria-label="Pagination">
                <button type="button" disabled={page <= 1} onClick={() => onPage(page - 1)} className={`${ghostButtonClass} flex items-center gap-1 !px-2.5 !py-1`} aria-label="Previous page"><ChevronLeft size={14} /> Prev</button>
                {pageNumbers(page, pages).map((n, i) =>
                    n === "gap" ? (
                        <span key={`gap-${i}`} className="px-1">…</span>
                    ) : (
                        <button key={n} type="button" onClick={() => onPage(n)} aria-current={n === page ? "page" : undefined} className={`h-8 min-w-8 rounded-md px-2 transition-colors ${n === page ? "bg-[#171515] font-medium text-white" : "text-[#171515] hover:bg-[#F1E4DA]"}`}>{n}</button>
                    ),
                )}
                <button type="button" disabled={page >= pages} onClick={() => onPage(page + 1)} className={`${ghostButtonClass} flex items-center gap-1 !px-2.5 !py-1`} aria-label="Next page">Next <ChevronRight size={14} /></button>
            </nav>
        )}
    </div>
);
