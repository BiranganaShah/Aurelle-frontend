import { Link } from "react-router-dom";
import Navbar from "../../components/layout/user/Navbar";
import Footer from "../../components/layout/user/Footer";
import Reveal from "../../components/ui/Reveal";
import { useProducts } from "../../hook/api/useProduct";
import ProductOffer from "../../components/ProductOffer";
import { formatMoney } from "../../utils/format";
import type { IProduct } from "../../types/product";

const CATEGORIES = [
    { name: "Clothing", text: "Tailoring, dresses and everyday essentials" },
    { name: "Accessories", text: "Bags, jewellery and finishing touches" },
    { name: "Footwear", text: "Comfortable pairs for every occasion" },
];

const isOnSale = (p: IProduct) => p.discount_price != null && p.discount_price < p.price;

const Card = ({ product }: { product: IProduct }) => {
    const sale = isOnSale(product);
    return (
        <Link to={`/product/${product._id}`} className="group block">
            <div className="relative overflow-hidden bg-[#EADFD5]">
                <img
                    src={product.images?.[0]?.url}
                    alt={product.name}
                    className="h-[240px] w-full object-cover transition-transform duration-700 group-hover:scale-105 motion-reduce:transition-none sm:h-[280px]"
                />
                {sale && (
                    <span className="absolute left-2 top-2 bg-[#A8757B] px-2 py-0.5 text-[11px] uppercase tracking-wider text-white">Sale</span>
                )}
            </div>
            <p className="mt-3 truncate text-xs text-[#171515]">{product.name}</p>
            <p className="mt-0.5 text-xs text-[#766D66]">
                {sale ? (
                    <>
                        <span className="text-[#171515]">{formatMoney(product.discount_price as number)}</span>{" "}
                        <span className="line-through">{formatMoney(product.price)}</span>
                    </>
                ) : (
                    formatMoney(product.price)
                )}
            </p>
            <ProductOffer productId={product._id} price={product.discount_price ?? product.price} />
        </Link>
    );
};

const Heading = ({ eyebrow, title, to, label }: { eyebrow: string; title: string; to: string; label: string }) => (
    <Reveal className="mb-6 flex items-end justify-between gap-4">
        <div>
            <p className="mb-1.5 text-[11px] uppercase tracking-[0.3em] text-[#A8757B]">{eyebrow}</p>
            <h2 className="font-serif text-2xl text-[#171515] sm:text-3xl">{title}</h2>
        </div>
        <Link to={to} className="shrink-0 border-b border-[#171515] pb-0.5 text-xs hover:border-[#A8757B] hover:text-[#A8757B]">
            {label}
        </Link>
    </Reveal>
);

const CollectionsPage = () => {
    const { data: products = [], isLoading } = useProducts();

    const newest = products.slice(0, 4);
    const onSale = products.filter(isOnSale).slice(0, 4);

    const cards = CATEGORIES.map((c) => {
        const inCat = products.filter((p) => p.category_id?.name === c.name);
        return { ...c, image: inCat[0]?.images?.[0]?.url, count: inCat.length };
    });

    return (
        <div className="min-h-screen bg-[#F5EFE8] text-[#171515]">
            <Navbar />
            <div className="mx-auto max-w-[1200px] space-y-14 px-4 py-12 sm:px-8">
                <section>
                    <Heading eyebrow="Shop by category" title="Find your style" to="/shop" label="View all products" />
                    <div className="grid gap-4 sm:grid-cols-3">
                        {cards.map((c, i) => (
                            <Reveal key={c.name} delay={i * 100}>
                                <Link to={`/shop?category=${c.name}`} className="group relative block h-[300px] overflow-hidden bg-[#EADFD5] sm:h-[360px]">
                                    {c.image && (
                                        <img src={c.image} alt={c.name} className="h-full w-full object-cover transition-transform duration-[900ms] group-hover:scale-105 motion-reduce:transition-none" />
                                    )}
                                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/5 to-transparent" />
                                    <div className="absolute bottom-0 left-0 p-5 text-white">
                                        <h3 className="font-serif text-xl">{c.name}</h3>
                                        <p className="mt-1 text-[12px] text-white/80">{c.text}</p>
                                        <p className="mt-2 text-[11px] uppercase tracking-[0.2em]">
                                            {isLoading ? "" : `${c.count} item${c.count === 1 ? "" : "s"}`} &nbsp;Shop now →
                                        </p>
                                    </div>
                                </Link>
                            </Reveal>
                        ))}
                    </div>
                </section>
                {newest.length > 0 && (
                    <section>
                        <Heading eyebrow="Just in" title="New Arrivals" to="/shop" label="Shop new" />
                        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
                            {newest.map((p, i) => (
                                <Reveal key={p._id} delay={i * 80}><Card product={p} /></Reveal>
                            ))}
                        </div>
                    </section>
                )}
                {onSale.length > 0 && (
                    <section>
                        <Heading eyebrow="Limited offers" title="On Sale" to="/shop?sale=1" label="Shop sale" />
                        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
                            {onSale.map((p, i) => (
                                <Reveal key={p._id} delay={i * 80}><Card product={p} /></Reveal>
                            ))}
                        </div>
                    </section>
                )}
            </div>

            <Footer />
        </div>
    );
};

export default CollectionsPage;
