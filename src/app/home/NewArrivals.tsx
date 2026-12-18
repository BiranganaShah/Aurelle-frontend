import { useRef } from "react";
import { Link } from "react-router-dom";
import { ChevronLeft, ChevronRight } from "lucide-react";
import Reveal from "../../components/ui/Reveal";
import { useNewArrivals } from "../../hook/api/useProduct";
import { useWishlistToggle } from "../../hook/useWishlistToggle";
import HomeProductCard from "./HomeProductCard";

const NewArrivals = () => {
    const { data: products = [], isLoading, isError } = useNewArrivals(10);
    const { isWishlisted, toggle } = useWishlistToggle();
    const row = useRef<HTMLDivElement>(null);

    if (!isLoading && (isError || products.length === 0)) return null;

    const slide = (dir: 1 | -1) => {
        const el = row.current;
        if (el) el.scrollBy({ left: dir * el.clientWidth * 0.8, behavior: "smooth" });
    };

    return (
        <section id="new" className="bg-[#F5EFE8] px-8 py-16 md:px-16">
            <Reveal className="mb-8 flex items-end justify-between gap-4">
                <div>
                    <p className="mb-2 text-xs uppercase tracking-[0.3em] text-[#A8757B]">The Latest Edit</p>
                    <h2 className="font-serif text-3xl text-[#171515] md:text-4xl">New Arrivals</h2>
                </div>
                <div className="flex items-center gap-2">
                    <Link to="/shop" className="mr-2 hidden border-b border-[#171515] pb-0.5 text-xs hover:text-[#A8757B] sm:block">
                        View all
                    </Link>
                    <button type="button" aria-label="Previous" onClick={() => slide(-1)} className="flex h-9 w-9 items-center justify-center rounded-full border border-[#DDCCC0] hover:border-[#A8757B] hover:text-[#A8757B]">
                        <ChevronLeft size={16} />
                    </button>
                    <button type="button" aria-label="Next" onClick={() => slide(1)} className="flex h-9 w-9 items-center justify-center rounded-full border border-[#DDCCC0] hover:border-[#A8757B] hover:text-[#A8757B]">
                        <ChevronRight size={16} />
                    </button>
                </div>
            </Reveal>

            <div
                ref={row}
                className="-mx-8 flex snap-x snap-mandatory gap-5 overflow-x-auto scroll-smooth px-8 pb-2 md:-mx-16 md:px-16 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            >
                {isLoading
                    ? Array.from({ length: 4 }).map((_, i) => (
                          <div key={i} className="w-[220px] shrink-0 animate-pulse sm:w-[260px]">
                              <div className="h-[260px] bg-[#EADFD5] sm:h-[320px]" />
                              <div className="mt-4 h-3 w-2/3 bg-[#EADFD5]" />
                          </div>
                      ))
                    : products.map((product) => (
                          <div key={product._id} className="w-[220px] shrink-0 snap-start sm:w-[260px]">
                              <HomeProductCard product={product} badge="New" wished={isWishlisted(product._id)} onWish={toggle} />
                          </div>
                      ))}
            </div>
        </section>
    );
};

export default NewArrivals;
