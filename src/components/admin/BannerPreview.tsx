import type { TextColor, TextPosition } from "../../types/content";

interface Props {
    image?: string;
    title: string;
    subtitle?: string;
    buttonText?: string;
    position: TextPosition;
    color: TextColor;
    overlay: number;
    variant?: "thumb" | "desktop" | "mobile"; // thumb: small picture in the list
}

const SHAPE = { thumb: "aspect-[12/5]", desktop: "aspect-[12/5]", mobile: "mx-auto aspect-[5/6] w-44" };
const ALIGN: Record<TextPosition, string> = { left: "items-start text-left", center: "items-center text-center", right: "items-end text-right" };

// How a hero banner looks on the home page (used in the list and in the live preview of the editor)
const BannerPreview = ({ image, title, subtitle, buttonText, position, color, overlay, variant = "desktop" }: Props) => {
    const dark = color === "dark";
    const small = variant === "thumb";

    return (
        <div className={`relative overflow-hidden rounded-lg bg-[#EADFD5] ${SHAPE[variant]}`}>
            {image && <img src={image} alt="" className="absolute inset-0 h-full w-full object-cover" />}
            <div className="absolute inset-0 bg-black" style={{ opacity: overlay / 100 }} />

            <div className={`relative flex h-full flex-col justify-center gap-1.5 p-3 ${small ? "" : "sm:p-5"} ${ALIGN[position]} ${dark ? "text-[#171515]" : "text-white"}`}>
                <p className={`font-serif leading-tight ${small ? "line-clamp-2 text-sm" : "text-xl"}`}>{title || "Banner title"}</p>
                {subtitle && !small && <p className="line-clamp-2 text-xs opacity-90">{subtitle}</p>}
                {buttonText && <span className={`mt-1 inline-block px-3 py-1 text-xs ${dark ? "bg-[#171515] text-white" : "bg-white text-[#171515]"}`}>{buttonText}</span>}
            </div>
        </div>
    );
};

export default BannerPreview;
