import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ChevronDown, Copy, Pause, Play } from "lucide-react";
import toast from "react-hot-toast";
import StoryModal from "../../components/StoryModal";
import { useMounted } from "../../hook/useMounted";
import { useNewArrivals } from "../../hook/api/useProduct";
import { useHeroCampaign } from "../../hook/api/useContent";
import { HERO_VIDEO_POSTER, HERO_VIDEO_URL } from "../../constants/home";
import { formatMoney, formatShortDate } from "../../utils/format";

const DEFAULT_HERO = {
    eyebrow: "Discover your elegance",
    title: "Timeless pieces, made to be treasured",
    subtitle: "Thoughtfully curated fashion that celebrates your individuality, delivered to your door wherever you are.",
    button_text: "SHOP THE COLLECTION",
    button_link: "/shop",
};

const HeroSection = () => {
    const mounted = useMounted();
    const { data: campaign, isLoading } = useHeroCampaign();
    const { data: newest = [] } = useNewArrivals(1);
    const video = useRef<HTMLVideoElement>(null);
    const [playing, setPlaying] = useState(false);
    const [storyOpen, setStoryOpen] = useState(false);

    const hero = campaign ?? DEFAULT_HERO;
    const coupon = campaign?.coupon;

    // a banner from the admin chooses where the text sits and which colour it has
    const dark = campaign?.text_color === "dark";
    const position = campaign?.text_position ?? "left";
    const align = { left: "items-start text-left", center: "items-center text-center", right: "items-end text-right" }[position];
    const tone = dark
        ? { text: "text-[#171515]", eyebrow: "text-[#A8757B]", sub: "text-[#171515]/80", chip: "border-[#171515]/50 bg-white/50", note: "text-[#171515]/70", copy: "bg-[#171515] text-white hover:bg-[#A8757B]", primary: "bg-[#171515] text-white hover:bg-[#A8757B]", ghost: "border-[#171515]/70 hover:bg-[#171515] hover:text-white", hint: "text-[#171515]/80" }
        : { text: "text-white", eyebrow: "text-[#E3C7CA]", sub: "text-white/80", chip: "border-white/60 bg-black/25", note: "text-white/70", copy: "bg-white text-[#171515] hover:bg-[#E3C7CA]", primary: "bg-white text-[#171515] hover:bg-[#A8757B] hover:text-white", ghost: "border-white/70 hover:bg-white hover:text-[#171515]", hint: "text-white/80" };
    const useVideo = Boolean(HERO_VIDEO_URL) && !campaign?.image;
    const poster = campaign?.image || HERO_VIDEO_POSTER || newest[0]?.images?.[0]?.url;
    useEffect(() => {
        const el = video.current;
        if (!el) return;
        const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        if (reduce) return;
        el.play().then(() => setPlaying(true)).catch(() => setPlaying(false));
    }, [useVideo]);

    const toggle = () => {
        const el = video.current;
        if (!el) return;
        if (el.paused) el.play().then(() => setPlaying(true));
        else { el.pause(); setPlaying(false); }
    };

    const copyCode = async () => {
        if (!coupon) return;
        try {
            await navigator.clipboard.writeText(coupon.code);
            toast.success("Code copied");
        } catch {
            toast(`Your code: ${coupon.code}`);
        }
    };

    const ready = mounted && !isLoading;
    const rise = `transition-all duration-700 ease-out motion-reduce:transition-none ${ready ? "translate-y-0 opacity-100" : "translate-y-5 opacity-0"}`;
    const delayed = (ms: number) => ({ transitionDelay: `${ms}ms` });

    const buttonClass = `px-8 py-3.5 text-xs uppercase tracking-[0.2em] transition-colors ${tone.primary}`;

    return (
        <section className={`relative flex min-h-[calc(100svh-88px)] items-center overflow-hidden bg-[#171515] ${tone.text}`}>
            {useVideo ? (
                <video
                    ref={video}
                    src={HERO_VIDEO_URL}
                    poster={poster}
                    muted
                    loop
                    playsInline
                    preload="metadata"
                    aria-hidden="true"
                    className="absolute inset-0 h-full w-full object-cover"
                />
            ) : (
                poster && (
                    <picture>
                        {campaign?.mobile_image && <source media="(max-width: 767px)" srcSet={campaign.mobile_image} />}
                        <img src={poster} alt="" className="absolute inset-0 h-full w-full animate-[heroDrift_24s_ease-in-out_infinite_alternate] object-cover motion-reduce:animate-none" />
                    </picture>
                )
            )}
            {campaign ? (
                <div className="absolute inset-0 bg-black" style={{ opacity: campaign.overlay / 100 }} />
            ) : (
                <div className="absolute inset-0 bg-gradient-to-t from-[#171515]/85 via-[#171515]/45 to-[#171515]/25" />
            )}

            <div className={`relative mx-auto flex w-full max-w-[1200px] flex-col px-6 py-20 md:px-12 ${align}`}>
                {hero.eyebrow && (
                    <p style={delayed(100)} className={`mb-4 text-[12px] uppercase tracking-[0.4em] ${tone.eyebrow} ${rise}`}>
                        {hero.eyebrow}
                    </p>
                )}
                <h1 style={delayed(250)} className={`max-w-2xl font-serif text-4xl leading-tight sm:text-5xl md:text-6xl ${rise}`}>
                    {hero.title}
                </h1>
                {hero.subtitle && (
                    <p style={delayed(400)} className={`mt-5 max-w-md text-sm leading-7 ${tone.sub} ${rise}`}>
                        {hero.subtitle}
                    </p>
                )}
                {coupon && (
                    <div style={delayed(480)} className={`mt-6 inline-flex flex-wrap items-center gap-x-4 gap-y-2 border border-dashed px-5 py-3 backdrop-blur-sm ${tone.chip} ${rise}`}>
                        <span className="text-sm">
                            {coupon.discount_type === "PERCENT" ? `${coupon.discount_value}% off` : `${formatMoney(coupon.discount_value)} off`}
                            {coupon.min_order_amount > 0 && ` orders over ${formatMoney(coupon.min_order_amount)}`}
                            {campaign?.ends_at && <span className={tone.note}> · ends {formatShortDate(campaign.ends_at)}</span>}
                        </span>
                        <button
                            type="button"
                            onClick={copyCode}
                            aria-label={`Copy code ${coupon.code}`}
                            className={`flex items-center gap-2 px-3 py-1.5 text-sm font-semibold tracking-widest ${tone.copy}`}
                        >
                            {coupon.code} <Copy size={13} />
                        </button>
                    </div>
                )}

                <div style={delayed(550)} className={`mt-8 flex flex-wrap gap-3 ${rise}`}>
                    {/^https?:\/\//i.test(hero.button_link) ? (
                        <a href={hero.button_link} className={buttonClass}>{hero.button_text}</a>
                    ) : (
                        <Link to={hero.button_link} className={buttonClass}>{hero.button_text}</Link>
                    )}
                    <button
                        type="button"
                        onClick={() => setStoryOpen(true)}
                        className={`flex items-center gap-2 border px-8 py-3.5 text-xs tracking-[0.2em] transition-colors ${tone.ghost}`}
                    >
                        <Play size={13} /> WATCH OUR STORY
                    </button>
                </div>
            </div>

            {useVideo && (
                <button
                    type="button"
                    onClick={toggle}
                    aria-label={playing ? "Pause background video" : "Play background video"}
                    className="absolute bottom-6 right-6 flex h-9 w-9 items-center justify-center rounded-full border border-white/50 bg-black/20 backdrop-blur-sm hover:bg-white hover:text-[#171515]"
                >
                    {playing ? <Pause size={14} /> : <Play size={14} />}
                </button>
            )}

            <a href="#new" aria-label="Scroll down" className={`absolute bottom-5 left-1/2 hidden -translate-x-1/2 animate-bounce motion-reduce:animate-none sm:block ${tone.hint}`}>
                <ChevronDown size={22} />
            </a>

            {storyOpen && <StoryModal onClose={() => setStoryOpen(false)} />}

            <style>{`@keyframes heroDrift{from{transform:scale(1.02)}to{transform:scale(1.12)}}`}</style>
        </section>
    );
};

export default HeroSection;
