import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Reveal from "../../components/ui/Reveal";
import { useProducts } from "../../hook/api/useProduct";
import { SALE_ENDS_AT } from "../../constants/home";

const pad = (n: number) => String(n).padStart(2, "0");

const useCountdown = (endsAt: string) => {
    const end = endsAt ? new Date(endsAt).getTime() : NaN;
    const [now, setNow] = useState(() => Date.now());

    useEffect(() => {
        if (Number.isNaN(end)) return;
        const timer = setInterval(() => setNow(Date.now()), 1000);
        return () => clearInterval(timer);
    }, [end]);

    if (Number.isNaN(end) || end <= now) return null;
    const left = Math.floor((end - now) / 1000);
    return { d: Math.floor(left / 86400), h: Math.floor((left % 86400) / 3600), m: Math.floor((left % 3600) / 60), s: left % 60 };
};

const PromoBanner = () => {
    const { data: products = [] } = useProducts();
    const countdown = useCountdown(SALE_ENDS_AT);

    const sale = products.filter((p) => p.discount_price != null && p.discount_price < p.price);
    if (sale.length === 0) return null;

    const best = Math.max(...sale.map((p) => Math.round(((p.price - (p.discount_price as number)) / p.price) * 100)));
    const photos = sale.slice(0, 2).map((p) => p.images?.[0]?.url);

    return (
        <section className="bg-[#F5EFE8] px-8 py-14 md:px-16">
            <div className="grid items-center gap-10 md:grid-cols-2">
                <div className="grid grid-cols-2 gap-4">
                    {photos.map((url, i) => (
                        <Reveal key={i} delay={i * 150} className={i === 1 ? "mt-8" : ""}>
                            <Link to="/shop?sale=1" className="block overflow-hidden bg-[#EADFD5]">
                                <img src={url} alt="Sale piece" loading="lazy" className="h-[260px] w-full object-cover transition-transform duration-[900ms] hover:scale-105 motion-reduce:transition-none md:h-[340px]" />
                            </Link>
                        </Reveal>
                    ))}
                </div>

                <Reveal delay={200} className="px-2 text-center md:px-10">
                    <p className="mb-4 text-xs uppercase tracking-[0.3em] text-[#A8757B]">The Sale Edit</p>
                    <h2 className="mb-3 font-serif text-6xl text-[#171515] md:text-7xl">Up to {best}% off</h2>
                    <p className="mx-auto mb-6 max-w-sm text-sm leading-7 text-gray-600">
                        {sale.length} piece{sale.length === 1 ? "" : "s"} now at a lower price. Once they are gone, they are gone.
                    </p>

                    {countdown && (
                        <div className="mb-7 flex justify-center gap-3" role="timer" aria-label="Time left in the sale">
                            {[["Days", countdown.d], ["Hours", countdown.h], ["Mins", countdown.m], ["Secs", countdown.s]].map(([label, value]) => (
                                <div key={label} className="w-14 border border-[#DDCCC0] bg-[#FFFCF9] py-2">
                                    <p className="font-serif text-xl">{pad(value as number)}</p>
                                    <p className="text-[11px] uppercase tracking-widest text-[#766D66]">{label}</p>
                                </div>
                            ))}
                        </div>
                    )}

                    <Link to="/shop?sale=1" className="inline-block bg-[#171515] px-10 py-3.5 text-xs tracking-[0.2em] text-white transition-colors hover:bg-[#A8757B]">
                        SHOP THE SALE
                    </Link>
                </Reveal>
            </div>
        </section>
    );
};

export default PromoBanner;
