import { Link } from "react-router-dom";
import Reveal from "../../components/ui/Reveal";
import { useProducts } from "../../hook/api/useProduct";
import { useWishlistToggle } from "../../hook/useWishlistToggle";
import HomeProductCard, { totalStock } from "./HomeProductCard";

const FeaturedPieces = () => {
    const { data: products = [], isLoading } = useProducts();
    const { isWishlisted, toggle } = useWishlistToggle();

    const onSale = (p: (typeof products)[number]) => p.discount_price != null && p.discount_price < p.price;
    const picks = [...products]
        .filter((p) => totalStock(p) > 0)
        .sort((a, b) => Number(onSale(b)) - Number(onSale(a)))
        .slice(0, 4);

    if (!isLoading && picks.length === 0) return null;

    return (
        <section className="bg-[#EADFD5] px-8 py-16 md:px-16">
            <Reveal className="mb-8 text-center">
                <p className="mb-2 text-xs uppercase tracking-[0.3em] text-[#A8757B]">Handpicked</p>
                <h2 className="font-serif text-3xl text-[#171515] md:text-4xl">Featured Pieces</h2>
            </Reveal>

            <div className="grid grid-cols-2 gap-5 md:grid-cols-4">
                {picks.map((product, i) => (
                    <Reveal key={product._id} delay={i * 90}>
                        <HomeProductCard product={product} wished={isWishlisted(product._id)} onWish={toggle} />
                    </Reveal>
                ))}
            </div>

            <Reveal className="mt-10 text-center">
                <Link to="/shop" className="inline-block border border-[#171515] px-8 py-3 text-xs tracking-[0.2em] hover:bg-[#171515] hover:text-white">
                    SHOP ALL
                </Link>
            </Reveal>
        </section>
    );
};

export default FeaturedPieces;