interface MarqueeProps {
    items: string[];
}

// Slowly moving line of text (for example between two sections).
const Marquee = ({ items }: MarqueeProps) => {
    const row = [...items, ...items]; // twice, so the loop has no gap

    return (
        <div className="overflow-hidden border-y border-[#DDCCC0] bg-[#EADFD5] py-3">
            <style>{`
                @keyframes aurelle-marquee { from { transform: translateX(0); } to { transform: translateX(-50%); } }
                .aurelle-marquee { animation: aurelle-marquee 28s linear infinite; }
                @media (prefers-reduced-motion: reduce) { .aurelle-marquee { animation: none; } }
            `}</style>

            <div className="aurelle-marquee flex w-max items-center gap-10 whitespace-nowrap">
                {row.concat(row).map((text, index) => (
                    <span key={index} className="flex items-center gap-10 text-[12px] uppercase tracking-[0.3em] text-[#171515]">
                        {text}
                        <span className="text-[#A8757B]">✦</span>
                    </span>
                ))}
            </div>
        </div>
    );
};

export default Marquee;
