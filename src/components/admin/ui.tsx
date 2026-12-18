import { useEffect, type ReactNode } from "react";
import { X } from "lucide-react";
import type { OrderStatus, PaymentStatus } from "../../types/admin";

export const ORDER_STATUSES: OrderStatus[] = ["PLACED", "CONFIRMED", "PROCESSING", "SHIPPED", "OUT_FOR_DELIVERY", "DELIVERED", "CANCELLED"];
export const PAYMENT_STATUSES: PaymentStatus[] = ["PENDING", "PAID", "FAILED", "REFUNDED"];

export const label = (value: string) => value.replace(/_/g, " ").toLowerCase().replace(/^\w/, (c) => c.toUpperCase());

const ORDER_STYLE: Record<string, string> = {
    PLACED: "bg-[#F1E4DA] text-[#8A5A60]",
    CONFIRMED: "bg-blue-50 text-blue-700",
    PROCESSING: "bg-amber-50 text-amber-700",
    SHIPPED: "bg-indigo-50 text-indigo-700",
    OUT_FOR_DELIVERY: "bg-violet-50 text-violet-700",
    DELIVERED: "bg-green-50 text-green-700",
    CANCELLED: "bg-red-50 text-red-600",
};

const PAYMENT_STYLE: Record<string, string> = {
    PAID: "bg-green-50 text-green-700",
    PENDING: "bg-amber-50 text-amber-700",
    FAILED: "bg-red-50 text-red-600",
    REFUNDED: "bg-gray-100 text-gray-600",
};

export const Badge = ({ value, kind = "order" }: { value: string; kind?: "order" | "payment" }) => (
    <span className={`inline-block whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-medium ${(kind === "order" ? ORDER_STYLE : PAYMENT_STYLE)[value] ?? "bg-gray-100 text-gray-600"}`}>
        {label(value)}
    </span>
);

export { formatDateTime as formatDate, shortId } from "../../utils/format";

export const Card = ({ children, className = "" }: { children: ReactNode; className?: string }) => (
    <div className={`rounded-xl border border-[#E3D5CA] bg-[#FFFCF9] shadow-[0_1px_2px_rgba(16,24,40,0.04)] ${className}`}>{children}</div>
);

export const PageTitle = ({ title, text, action }: { title: string; text?: string; action?: ReactNode }) => (
    <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
        <div>
            <h1 className="text-2xl font-semibold tracking-tight text-[#171515]">{title}</h1>
            {text && <p className="mt-1 text-sm text-[#766D66]">{text}</p>}
        </div>
        {action}
    </div>
);

export const inputClass =
    "w-full rounded-lg border border-[#DDCCC0] bg-white px-3 py-2 text-sm outline-none transition-shadow focus:border-[#A8757B] focus:ring-2 focus:ring-[#A8757B]/15";
export const buttonClass =
    "rounded-lg bg-[#171515] px-4 py-2 text-sm font-medium text-white shadow-sm transition-colors hover:bg-[#A8757B] disabled:opacity-50";
export const dangerButtonClass =
    "rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white shadow-sm transition-colors hover:bg-red-700 disabled:opacity-50";
export const ghostButtonClass =
    "rounded-lg border border-[#DDCCC0] bg-white px-4 py-2 text-sm font-medium text-[#171515] shadow-sm transition-colors hover:border-[#A8757B] hover:text-[#A8757B] disabled:opacity-50";
// close a pop-up or side panel with the Esc key
export const useEscape = (onClose: () => void) => {
    useEffect(() => {
        const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
        document.addEventListener("keydown", onKey);
        return () => document.removeEventListener("keydown", onKey);
    }, [onClose]);
};

export const Modal = ({ title, onClose, children, wide = false }: { title: string; onClose: () => void; children: ReactNode; wide?: boolean | "xl" }) => {
    useEscape(onClose);

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6" role="dialog" aria-modal="true" aria-label={title}>
            <div className="absolute inset-0 bg-black/50 backdrop-blur-[2px]" onClick={onClose} />
            <div className={`relative flex max-h-[92vh] w-full flex-col rounded-xl bg-[#FFFCF9] shadow-2xl ${wide === "xl" ? "max-w-5xl" : wide ? "max-w-3xl" : "max-w-lg"}`}>
                <div className="flex items-center justify-between border-b border-[#E3D5CA] px-5 py-4">
                    <h2 className="text-lg font-semibold">{title}</h2>
                    <button type="button" onClick={onClose} aria-label="Close" className="rounded-full p-1 hover:bg-black/5">
                        <X size={18} />
                    </button>
                </div>
                <div className="overflow-y-auto p-5">{children}</div>
            </div>
        </div>
    );
};

// One form field: label, input, optional hint and character counter.
// plain = a div instead of a label (for editors that contain their own buttons)
export const Field = ({ label: text, children, hint, required, count, plain }: { label: string; children: ReactNode; hint?: string; required?: boolean; count?: [number, number]; plain?: boolean }) => {
    const Wrapper = plain ? "div" : "label";
    return (
        <Wrapper className="block">
            <span className="mb-1.5 block text-xs font-medium text-[#4A423D]">
                {text}
                {required && <span className="text-[#A64D63]"> *</span>}
            </span>
            {children}
            {(hint || count) && (
                <span className="mt-1 flex justify-between gap-3 text-xs text-[#766D66]">
                    <span>{hint}</span>
                    {count && <span className="ml-auto shrink-0">{count[0]} / {count[1]}</span>}
                </span>
            )}
        </Wrapper>
    );
};
