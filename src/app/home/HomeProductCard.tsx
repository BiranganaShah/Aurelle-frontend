import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Link } from "react-router-dom";
import { Eye, Heart, X } from "lucide-react";
import { formatMoney } from "../../utils/format";
import ProductOffer from "../../components/ProductOffer";
import type { IProduct } from "../../types/product";

export const totalStock = (product: IProduct) =>
    product.variants?.length
        ? product.variants.reduce((sum, variant) => sum + variant.stock_quantity, 0)
        : product.stock_quantity;

interface Props {
    product: IProduct;
    badge?: string;
    wished: boolean;
    onWish: (id: string) => void;
}

const LOW_STOCK = 5;

const HomeProductCard = ({ product, badge, wished, onWish }: Props) => {
    const [quick, setQuick] = useState(false);

    const price = product.discount_price ?? product.price;
    const hasDiscount = product.discount_price !== null && product.discount_price < product.price;
    const percent = hasDiscount ? Math.round(((product.price - price) / product.price) * 100) : 0;
    const stock = totalStock(product);
    const soldOut = stock <= 0;
    const low = !soldOut && stock <= LOW_STOCK;
    const label = soldOut ? "Sold out" : badge ?? (hasDiscount ? "Sale" : "");
    useEffect(() => {
        if (!quick) return;
        const onKey = (e: KeyboardEvent) => e.key === "Escape" && setQuick(false);
        document.addEventListener("keydown", onKey);
        return () => document.removeEventListener("keydown", onKey);
    }, [quick]);

    return (
        <>
            <div className="group">
                <div className="relative overflow-hidden rounded-sm bg-[#EADFD5]">
                    <Link to={`/product/${product._id}`} aria-label={product.name}>
                        <img
                            src={product.images?.[0]?.url}
                            alt={product.name}
                            loading="lazy"
                            className="h-[260px] w-full object-cover transition-transform duration-[900ms] ease-out group-hover:scale-105 motion-reduce:transition-none sm:h-[320px]"
                        />
                    </Link>

                    {label && (
                        <span className="absolute left-3 top-3 bg-white/90 px-2.5 py-1 text-[11px] uppercase tracking-[0.2em]">
                            {label}
                        </span>
                    )}
                    {hasDiscount && !soldOut && label && (
                        <span className="absolute left-3 top-10 bg-[#A8757B] px-2 py-0.5 text-[11px] text-white">-{percent}%</span>
                    )}

                    <button
                        type="button"
                        onClick={() => onWish(product._id)}
                        aria-label={wished ? "Remove from wishlist" : "Add to wishlist"}
                        aria-pressed={wished}
                        className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full bg-white/90 text-[#171515] shadow-sm transition-colors hover:text-[#A8757B]"
                    >
                        <Heart size={15} className={wished ? "fill-[#A8757B] text-[#A8757B]" : ""} />
                    </button>

                    <button
                        type="button"
                        onClick={() => setQuick(true)}
                        className="absolute inset-x-0 bottom-0 flex translate-y-full items-center justify-center gap-2 bg-[#171515]/90 py-2.5 text-[12px] uppercase tracking-[0.22em] text-white transition-transform duration-500 group-hover:translate-y-0 focus-visible:translate-y-0 motion-reduce:transition-none max-md:translate-y-0"
                    >
                        <Eye size={13} /> Quick view
                    </button>
                </div>

                <Link to={`/product/${product._id}`} className="mt-3 block">
                    <div className="flex items-start justify-between gap-2">
                        <h3 className="text-sm text-[#171515]">{product.name}</h3>
                        <p className="shrink-0 text-sm text-gray-600">
                            {formatMoney(price)}
                            {hasDiscount && <s className="ml-1.5 text-xs text-gray-400">{formatMoney(product.price)}</s>}
                        </p>
                    </div>
                    {low && <p className="mt-1 text-[12px] text-[#A8757B]">Only {stock} left</p>}
                </Link>
                <ProductOffer productId={product._id} price={price} />
            </div>

            {quick && createPortal(
                <div className="fixed inset-0 z-[60] flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-label={product.name}>
                    <div className="absolute inset-0 bg-black/50" onClick={() => setQuick(false)} />
                    <div className="relative grid max-h-[90vh] w-full max-w-2xl overflow-auto bg-[#FFFCF9] sm:grid-cols-2">
                        <button type="button" aria-label="Close" onClick={() => setQuick(false)} className="absolute right-3 top-3 z-10 flex h-8 w-8 items-center justify-center rounded-full bg-white/90">
                            <X size={16} />
                        </button>
                        <img src={product.images?.[0]?.url} alt={product.name} className="h-64 w-full object-cover sm:h-full" />
                        <div className="flex flex-col justify-center p-6">
                            <p className="text-[11px] uppercase tracking-[0.25em] text-[#A8757B]">{product.category_id?.name}</p>
                            <h3 className="mt-1 font-serif text-2xl">{product.name}</h3>
                            <p className="mt-2 text-sm">
                                {formatMoney(price)}
                                {hasDiscount && <s className="ml-2 text-xs text-gray-400">{formatMoney(product.price)}</s>}
                            </p>
                            {product.description && (
                                <p className="mt-3 line-clamp-4 text-xs leading-6 text-[#766D66]">{product.description}</p>
                            )}
                            {low && <p className="mt-3 text-xs text-[#A8757B]">Only {stock} left in stock</p>}
                            {soldOut && <p className="mt-3 text-xs text-red-600">Currently sold out</p>}
                            <Link
                                to={`/product/${product._id}`}
                                className="mt-5 inline-block bg-[#171515] px-6 py-2.5 text-center text-xs tracking-[0.15em] text-white hover:bg-[#A8757B]"
                            >
                                CHOOSE SIZE &amp; ADD TO BAG
                            </Link>
                        </div>
                    </div>
                </div>,
                document.body
            )}
        </>
    );
};

export default HomeProductCard;