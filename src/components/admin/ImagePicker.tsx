import { ImagePlus, X } from "lucide-react";
import { useObjectUrl } from "../../hook/useObjectUrl";
import { ghostButtonClass } from "./ui";

interface Props {
    current?: string; // photo that is already saved
    file: File | null;
    onChange: (file: File | null) => void;
    onRemove?: () => void; // shows an X on the saved photo
    layout?: "row" | "stack"; // row: small photo and button side by side, stack: big photo with the button below
    previewClass?: string; // size of the photo box
}

// Choose a photo and see it before saving
const ImagePicker = ({ current, file, onChange, onRemove, layout = "row", previewClass = "h-16 w-16" }: Props) => {
    const shown = useObjectUrl(file) || current;
    const removable = Boolean(file) || (Boolean(current) && Boolean(onRemove));

    return (
        <div className={layout === "row" ? "flex items-center gap-3" : "space-y-2"}>
            <div className={`relative shrink-0 ${layout === "stack" ? "w-full" : ""}`}>
                {shown ? (
                    <img src={shown} alt="" className={`rounded-lg border border-[#E3D5CA] object-cover ${previewClass} ${layout === "stack" ? "w-full" : ""}`} />
                ) : (
                    <span className={`flex items-center justify-center rounded-lg border border-dashed border-[#DDCCC0] bg-[#EADFD5] text-[#766D66] ${previewClass} ${layout === "stack" ? "w-full" : ""}`}>
                        <ImagePlus size={22} />
                    </span>
                )}
                {removable && (
                    <button
                        type="button"
                        onClick={() => (file ? onChange(null) : onRemove?.())}
                        aria-label="Remove photo"
                        className="absolute -right-2 -top-2 flex h-5 w-5 items-center justify-center rounded-full bg-[#171515] text-white shadow hover:bg-[#A8757B]"
                    >
                        <X size={12} />
                    </button>
                )}
            </div>

            <label className={`${ghostButtonClass} flex cursor-pointer items-center justify-center gap-2 ${layout === "stack" ? "w-full" : ""}`}>
                <ImagePlus size={15} /> {shown ? "Change Image" : "Choose Image"}
                <input type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={(e) => { onChange(e.target.files?.[0] ?? null); e.target.value = ""; }} />
            </label>
        </div>
    );
};

export default ImagePicker;
