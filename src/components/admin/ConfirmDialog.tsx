import { Trash2 } from "lucide-react";
import { dangerButtonClass, ghostButtonClass } from "./ui";

interface Props {
    title: string;
    text: string;
    confirmLabel?: string;
    busy?: boolean;
    onConfirm: () => void;
    onClose: () => void;
}

// "Are you sure?" popup in the style of the admin panel
const ConfirmDialog = ({ title, text, confirmLabel = "Delete", busy = false, onConfirm, onClose }: Props) => (
    <div className="fixed inset-0 z-[70] flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-labelledby="confirm-title">
        <div className="absolute inset-0 bg-black/50 backdrop-blur-[2px]" onClick={onClose} />
        <div className="relative w-full max-w-sm rounded-xl bg-[#FFFCF9] p-6 text-center shadow-2xl">
            <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-red-600"><Trash2 size={22} /></span>
            <h2 id="confirm-title" className="mt-4 text-lg font-semibold">{title}</h2>
            <p className="mt-2 text-sm text-[#766D66]">{text}</p>
            <div className="mt-6 grid grid-cols-2 gap-3">
                <button type="button" autoFocus onClick={onClose} disabled={busy} className={`${ghostButtonClass} !py-2.5`}>Cancel</button>
                <button type="button" onClick={onConfirm} disabled={busy} className={`${dangerButtonClass} !py-2.5`}>{busy ? "Deleting..." : confirmLabel}</button>
            </div>
        </div>
    </div>
);

export default ConfirmDialog;
