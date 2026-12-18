import { Link } from "react-router-dom";
import Reveal from "../../components/ui/Reveal";
import CountUp from "../../components/ui/CountUp";
import { useHomeStats } from "../../hook/api/useHome";

const BrandStory = () => {
    const { data } = useHomeStats();

    const stats = [
        { end: data?.customers ?? 0, label: "Happy customers" },
        { end: data?.products ?? 0, label: "Styles to love" },
        { end: data?.countries ?? 0, label: "Countries delivered" },
    ].filter((item) => item.end > 0);

    return (
        <section id="story" className="scroll-mt-20 bg-[#EADFD5] px-8 py-16 md:px-16">
            <div className="grid items-center gap-12 md:grid-cols-2">
                <Reveal>
                    <div className="overflow-hidden">
                        <img
                            src="https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=1000"
                            alt="Crafting AURELLE fashion"
                            className="h-[380px] w-full object-cover transition-transform duration-[1200ms] hover:scale-105 motion-reduce:transition-none md:h-[480px]"
                        />
                    </div>
                </Reveal>

                <Reveal delay={150} className="max-w-lg">
                    <p className="mb-4 text-xs uppercase tracking-[0.3em] text-[#A8757B]">Our Story</p>

                    <h2 className="mb-5 font-serif text-4xl leading-tight text-[#171515]">Crafted with care, made to be loved</h2>

                    <p className="mb-8 text-sm leading-7 text-gray-600">
                        Every AURELLE piece is chosen for its quality, its fit and the way it makes you feel. We bring timeless fashion to
                        your door, wherever in the world you are.
                    </p>

                    {stats.length > 0 && (
                        <div
                            className="mb-9 grid gap-4 border-y border-[#D6C8BD] py-6"
                            style={{ gridTemplateColumns: `repeat(${stats.length}, minmax(0, 1fr))` }}
                        >
                            {stats.map((item) => (
                                <div key={item.label}>
                                    <p className="font-serif text-3xl text-[#171515]">
                                        <CountUp end={item.end} />
                                    </p>
                                    <p className="mt-1 text-[12px] uppercase tracking-wider text-gray-500">{item.label}</p>
                                </div>
                            ))}
                        </div>
                    )}

                    <Link
                        to="/shop"
                        className="group inline-flex items-center gap-2 text-xs uppercase tracking-[0.25em] text-[#171515]"
                    >
                        <span className="border-b border-[#171515] pb-1 transition-colors group-hover:border-[#A8757B] group-hover:text-[#A8757B]">
                            Discover the collection
                        </span>
                        <span className="transition-transform duration-300 group-hover:translate-x-1">→</span>
                    </Link>
                </Reveal>
            </div>
        </section>
    );
};

export default BrandStory;
