import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { Camera, ChevronLeft, ChevronRight, Copy, CreditCard, Heart, Star, Truck, ZoomIn } from "lucide-react";
import {useWishlist,useAddToWishlist, useRemoveFromWishlist,} from "../../hook/api/useWishlist";
import {useProductReviews,useProductRatingSummary,useCanReviewProduct,} from "../../hook/queries/useProductReviews";
import toast from "react-hot-toast";
import Navbar from "../../components/layout/user/Navbar";
import Footer from "../../components/layout/user/Footer";
import {  useProductById,useProducts,} from "../../hook/api/useProduct";
import { useCreateReview } from "../../hook/api/useReview";
import { useAddToCart } from "../../hook/api/useCart";
import useAuthStore from "../../store/authStore";
import ProductOffer from "../../components/ProductOffer";
import { formatMoney } from "../../utils/format";
import { NEPAL_RATE, WORLD_RATE } from "../../constants/shipping";
import FadeImage from "../../components/ui/FadeImage";

const ProductDetailsPage = () => {
    const { id } = useParams<{ id: string }>();

    const {
        data: product,
        isLoading,
        isError,
    } = useProductById(id ?? "");
    const { data: allProducts = [] } = useProducts();
    const recommendedProducts = allProducts
        .filter((item) => item._id !== product?._id)
        .slice(0, 4);
    const addToCart = useAddToCart();
    const { user } = useAuthStore();
    const navigate = useNavigate();
    const { data: wishlist } = useWishlist(Boolean(user));
    const addToWishlist = useAddToWishlist();
    const removeFromWishlist = useRemoveFromWishlist();
    const [zoomOpen, setZoomOpen] = useState(false);
    const [reviewsOpen, setReviewsOpen] = useState(false);
const createReview = useCreateReview();
const [reviewRating, setReviewRating] = useState(5);
const [reviewComment, setReviewComment] = useState("");
const MAX_REVIEW_PHOTOS = 3;
const [reviewPhotos, setReviewPhotos] = useState<File[]>([]);
const [reviewLightbox, setReviewLightbox] = useState<string | null>(null);
const photoPreviews = useMemo(() => reviewPhotos.map((file) => URL.createObjectURL(file)), [reviewPhotos]);
useEffect(() => () => photoPreviews.forEach((url) => URL.revokeObjectURL(url)), [photoPreviews]);

const handlePickPhotos = (e: React.ChangeEvent<HTMLInputElement>) => {
    const picked = Array.from(e.target.files ?? []);
    e.target.value = ""; 
    const allowed = ["image/jpeg", "image/png", "image/webp"];
    const valid = picked.filter((file) => allowed.includes(file.type) && file.size <= 5 * 1024 * 1024);
    if (valid.length < picked.length) toast.error("Only JPG, PNG or WEBP photos up to 5 MB are allowed.");

    const room = MAX_REVIEW_PHOTOS - reviewPhotos.length;
    if (valid.length > room) toast.error(`You can add up to ${MAX_REVIEW_PHOTOS} photos.`);
    setReviewPhotos([...reviewPhotos, ...valid.slice(0, room)]);
};

const handleSubmitReview = () => {
    if (!user) {
        toast.error("Please login to submit a review.");
        return;
    }

    if (!reviewComment.trim()) {
        toast.error("Please write your review.");
        return;
    }

    if (!product) return;
    createReview.mutate(
        {
            product_id: product._id,
            rating: reviewRating,
            comment: reviewComment.trim(),
            images: reviewPhotos,
        },
        {
            onSuccess: () => {
                setReviewComment("");
                setReviewRating(5);
                setReviewPhotos([]);
            },
        }
    );
   
};

const {
    data: productReviews = [],
    isLoading: reviewsLoading,
} = useProductReviews(product?._id ?? "");

const {
    data: ratingSummary,
} = useProductRatingSummary(product?._id ?? "");
const {
    data: canReview = false,
    isLoading: eligibilityLoading,
} = useCanReviewProduct(
    product?._id ?? "",
    !!user
);

    const [selectedImage, setSelectedImage] = useState<string | null>(null);

    const productImages = product?.images ?? [];
    const mainImage = selectedImage ?? productImages[0]?.url;
    const [selectedColor, setSelectedColor] = useState("");
    const [selectedSize, setSelectedSize] = useState("");
    const [quantity, setQuantity] = useState(1);
    const [activeTab, setActiveTab] = useState("description");
    useEffect(() => {
        setSelectedImage(null);
        setActiveTab("description");

        if (product?.variants?.length) {
            setSelectedColor(product.variants[0].color_name);
            setSelectedSize(product.variants[0].size);
            setQuantity(1);
        } else {
            setSelectedColor("");
            setSelectedSize("");
            setQuantity(1);
        }
    }, [product]);
    const availableColors = product?.variants.filter(
        (variant, index, array) =>
            array.findIndex(
                (item) => item.color_name === variant.color_name
            ) === index
    ) ?? [];
    const selectedColorVariants = product?.variants.filter(
        (variant) => variant.color_name === selectedColor
    ) ?? [];
    const availableSizes = selectedColorVariants.map(
        (variant) => variant.size
    );
    const selectedVariant = selectedColorVariants.find(
        (variant) => variant.size === selectedSize
    );
const hasVariants = Boolean(product?.variants?.length);
const availableStock = hasVariants
    ? selectedVariant?.stock_quantity ?? 0
    : product?.stock_quantity ?? 0;

    if (isLoading) {
        return (
            <div className="min-h-screen bg-[#F5EFE8]">
                <Navbar />

                <div className="flex min-h-[60vh] items-center justify-center">
                    <p className="text-xs tracking-widest text-gray-500">
                        LOADING PRODUCT...
                    </p>
                </div>
            </div>
        );
    }

    if (isError || !product) {
        return (
            <div className="min-h-screen bg-[#F5EFE8]">
                <Navbar />

                <div className="flex min-h-[60vh] flex-col items-center justify-center">
                    <h2 className="font-serif text-2xl text-[#171515]">
                        Product Not Found
                    </h2>

                    <Link
                        to="/shop"
                        className="mt-4 border-b border-[#171515] pb-1 text-xs"
                    >
                        Back to Shop
                    </Link>
                </div>

                <Footer />
            </div>
        );
    }
const formatReviewDate = (dateString: string) => {
    const reviewDate = new Date(dateString);
    const now = new Date();

    const difference = now.getTime() - reviewDate.getTime();

    if (isNaN(reviewDate.getTime()) || difference < 0) {
        return "Just now";
    }

    const minutes = Math.floor(difference / 60000);
    const hours = Math.floor(difference / 3600000);
    const days = Math.floor(difference / 86400000);
    const months = Math.floor(days / 30);
    const years = Math.floor(days / 365);

    if (minutes < 1) return "Just now";
    if (minutes < 60) return `${minutes} minutes ago`;
    if (hours < 24) return `${hours} hours ago`;
    if (days < 30) return `${days} days ago`;
    if (months < 12) return `${months} months ago`;

    return `${years} years ago`;
};
 const price = product.discount_price ?? product.price;
    const onSale = product.discount_price != null && product.discount_price < product.price;
    const imageIndex = Math.max(0, productImages.findIndex((image) => image.url === mainImage));
    const showImage = (step: number) =>
        setSelectedImage(productImages[(imageIndex + step + productImages.length) % productImages.length].url);

    const isWishlisted = wishlist?.products?.some((item) => item._id === product._id) ?? false;

    const handleWishlist = () => {
        if (!user) {
            toast.error("Please login to use your wishlist.");
            return;
        }
        const action = isWishlisted ? removeFromWishlist : addToWishlist;
        action.mutate(product._id, {
            onSuccess: () => toast.success(isWishlisted ? "Removed from wishlist" : "Added to wishlist"),
            onError: () => toast.error("Unable to update wishlist"),
        });
    };

    const handleShare = async () => {
        try {
            await navigator.clipboard.writeText(window.location.href);
            toast.success("Link copied");
        } catch {
            toast.error("Unable to copy link");
        }
    };

    const handleBuyNow = () => {
        if (!user) {
            toast.error("Please login to continue.");
            return;
        }
        addToCart.mutate(
            { productId: product._id, variantId: selectedVariant?._id ?? null, quantity },
            {
                onSuccess: () => navigate("/cart"),
                onError: () => toast.error("Unable to continue. Please try again."),
            }
        );
    };

    const cannotBuy = (hasVariants && !selectedVariant) || availableStock <= 0 || addToCart.isPending;

    const stars = (value: number, size = 14) => (
        <span className="flex gap-0.5">
            {[1, 2, 3, 4, 5].map((star) => (
                <Star key={star} size={size} className={star <= Math.round(value) ? "fill-[#A8757B] text-[#A8757B]" : "text-[#D6C8BD]"} />
            ))}
        </span>
    );

    return (
        <div className="min-h-screen bg-[#F5EFE8] text-[#171515]">
            <Navbar />

            <main className="mx-auto max-w-5xl px-5 py-5">
            
                <nav className="mb-5 flex flex-wrap items-center gap-2 text-[12px] text-[#716861]">
                    <Link to="/" className="hover:text-[#A8757B]">Home</Link><span>/</span>
                    <Link to="/shop" className="hover:text-[#A8757B]">Shop</Link><span>/</span>
                    <span>{product.category_id?.name}</span><span>/</span>
                    <span className="text-[#171515]">{product.name}</span>
                </nav>

                <div className="grid gap-8 md:grid-cols-[400px_1fr]">
                    <div className="flex flex-col-reverse gap-3 self-start sm:flex-row">
                        <div className="flex shrink-0 gap-2 overflow-x-auto sm:w-[56px] sm:flex-col">
                            {productImages.map((image, index) => (
                                <button
                                    key={image.public_id || index}
                                    type="button"
                                    onClick={() => setSelectedImage(image.url)}
                                    className={`h-16 w-12 shrink-0 overflow-hidden rounded-md border p-0.5 transition duration-300 hover:border-[#A8757B] sm:w-full ${mainImage === image.url ? "border-[#A8757B]" : "border-[#DDCCC0]"}`}
                                >
                                    <img src={image.url} alt={`${product.name} thumbnail ${index + 1}`} className="h-full w-full rounded object-cover" />
                                </button>
                            ))}
                        </div>

                        <div className="group relative aspect-[4/5] min-w-0 flex-1 overflow-hidden rounded-lg bg-[#EADFD5]">
                            {mainImage ? (
                                <div className="h-full w-full transition-transform duration-[900ms] ease-out group-hover:scale-110 motion-reduce:transform-none">
                                    <FadeImage key={mainImage} src={mainImage} alt={product.name} className="h-full w-full object-cover" />
                                </div>
                            ) : (
                                <p className="flex h-full items-center justify-center text-[12px] text-gray-500">No product image available</p>
                            )}
                            {mainImage && (
                                <button type="button" onClick={() => setZoomOpen(true)} aria-label="Zoom image" className="absolute right-3 top-3 rounded-full bg-[#F5EFE8] p-2 shadow">
                                    <ZoomIn size={16} />
                                </button>
                            )}
                            {productImages.length > 1 && (
                                <>
                                    <button type="button" onClick={() => showImage(-1)} aria-label="Previous image" className="absolute left-3 top-1/2 rounded-full bg-[#F5EFE8] p-2 shadow"><ChevronLeft size={16} /></button>
                                    <button type="button" onClick={() => showImage(1)} aria-label="Next image" className="absolute right-3 top-1/2 rounded-full bg-[#F5EFE8] p-2 shadow"><ChevronRight size={16} /></button>
                                    <span className="absolute bottom-3 right-3 rounded bg-[#F5EFE8] px-2 py-1 text-[11px]">{imageIndex + 1} / {productImages.length}</span>
                                </>
                            )}
                        </div>
                    </div>
                    <div>
                        <p className="text-[12px] uppercase tracking-wider text-[#A8757B]">Aurelle • {product.category_id?.name}</p>
                        <h1 className="mt-2 font-serif text-xl">{product.name}</h1>

                        <a href="#reviews" onClick={() => setActiveTab("description")} className="mt-2 flex items-center gap-2 text-[12px] text-[#716861]">
                            {stars(ratingSummary?.averageRating ?? 0)}
                            {ratingSummary?.totalReviews
                                ? `${ratingSummary.averageRating.toFixed(1)} (${ratingSummary.totalReviews} Reviews)`
                                : "No reviews yet"}
                        </a>

                        <div className="mt-4 flex flex-wrap items-center gap-3">
                            <p className="text-base font-semibold">{formatMoney(price)}</p>
                            {onSale && (
                                <>
                                    <s className="text-xs text-[#8A7C72]">{formatMoney(product.price)}</s>
                                    <span className="rounded bg-[#A8757B] px-2 py-1 text-[11px] text-white">
                                        {Math.round((1 - price / product.price) * 100)}% OFF
                                    </span>
                                </>
                            )}
                        </div>

                        <ProductOffer productId={product._id} price={price} size="page" />

                        {availableColors.length > 0 && (
                            <div className="mt-5">
                                <p className="text-[12px]"><strong>COLOR:</strong> {selectedColor}</p>
                                <div className="mt-2 flex flex-wrap gap-2">
                                    {availableColors.map((color) => (
                                        <button
                                            key={color.color_name}
                                            type="button"
                                            onClick={() => { setSelectedColor(color.color_name); setSelectedSize(color.size); setQuantity(1); }}
                                            title={color.color_name}
                                            aria-label={`Select ${color.color_name}`}
                                            className={`h-8 w-8 rounded-full border p-0.5 ${selectedColor === color.color_name ? "border-[#171515]" : "border-transparent"}`}
                                        >
                                            <span className="block h-full w-full rounded-full border border-black/10" style={{ backgroundColor: color.color_code }} />
                                        </button>
                                    ))}
                                </div>
                            </div>
                        )}

                        {availableSizes.length > 0 && (
                            <div className="mt-5">
                                <p className="text-[12px] font-semibold">SIZE</p>
                                <div className="mt-2 flex flex-wrap gap-2">
                                    {availableSizes.map((size) => {
                                        const soldOut = !selectedColorVariants.find((v) => v.size === size)?.stock_quantity;
                                        return (
                                            <button
                                                key={size}
                                                type="button"
                                                onClick={() => { setSelectedSize(size); setQuantity(1); }}
                                                className={`h-9 min-w-9 rounded-md border px-2 text-[12px] ${selectedSize === size ? "border-[#171515] font-semibold" : "border-[#DDCCC0]"} ${soldOut ? "line-through opacity-40" : ""}`}
                                            >
                                                {size}
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>
                        )}

                        <p className={`mt-3 text-[12px] ${availableStock <= 0 ? "text-red-600" : availableStock <= 5 ? "text-amber-700" : "text-green-700"}`}>
                            ● {availableStock <= 0 ? "Out of Stock" : availableStock <= 5 ? `Only ${availableStock} left in stock` : "In Stock"}
                        </p>

                        <p className="mt-4 text-[12px] font-semibold">QUANTITY</p>
                        <div className="mt-2 flex h-9 w-28 items-center rounded-md border border-[#DDCCC0]">
                            <button type="button" aria-label="Decrease quantity" onClick={() => setQuantity((q) => Math.max(1, q - 1))} disabled={quantity <= 1} className="flex-1 disabled:opacity-30">−</button>
                            <span className="text-[12px]">{quantity}</span>
                            <button type="button" aria-label="Increase quantity" onClick={() => setQuantity((q) => Math.min(availableStock, q + 1))} disabled={quantity >= availableStock} className="flex-1 disabled:opacity-30">+</button>
                        </div>

                        <div className="mt-5 space-y-2">
                            <button type="button" onClick={handleBuyNow} disabled={cannotBuy} className="w-full rounded-md bg-[#171515] py-2.5 text-[12px] font-semibold uppercase text-white hover:bg-[#A8757B] disabled:opacity-50">
                                {addToCart.isPending ? "Please wait..." : availableStock <= 0 ? "Out of Stock" : "Buy Now"}
                            </button>
                            <div className="grid grid-cols-2 gap-2">
                                <button type="button" onClick={handleWishlist} disabled={addToWishlist.isPending || removeFromWishlist.isPending} className="flex items-center justify-center gap-2 rounded-md border border-[#DDCCC0] py-2.5 text-[12px] font-semibold uppercase">
                                    <Heart size={15} className={isWishlisted ? "fill-[#A8757B] text-[#A8757B]" : ""} /> Wishlist
                                </button>
                                <button type="button" onClick={handleShare} className="flex items-center justify-center gap-2 rounded-md border border-[#DDCCC0] py-2.5 text-[12px] font-semibold uppercase">
                                    <Copy size={15} /> Share
                                </button>
                            </div>
                        </div>

                        <div className="mt-4 space-y-2 rounded-md border border-[#DDCCC0] bg-[#EFE1D7] p-3 text-[11px]">
                            <p className="flex gap-2"><Truck size={14} className="shrink-0" /> Nepal: ${NEPAL_RATE} • Other countries: ${WORLD_RATE} • Est. delivery: 5-10 days</p>
                            <p className="flex gap-2"><CreditCard size={14} className="shrink-0" /> Secure online payment by card</p>
                        </div>
<div className="mt-4 divide-y divide-[#DDCCC0] border-y border-[#DDCCC0]">
    {[
        {
            id: "description",
            title: "DESCRIPTION",
            body: product.description,
        },
        {
            id: "details",
            title: "DETAILS",
            body: `Category: ${product.category_id?.name ?? "—"}
Color: ${selectedColor || "—"}
Size: ${selectedSize || "—"}`,
        },
    ].map((section) => (
        <div key={section.id}>
            <button
                type="button"
                aria-expanded={activeTab === section.id}
                onClick={() =>
                    setActiveTab(
                        activeTab === section.id ? "" : section.id
                    )
                }
                className="flex w-full justify-between py-3 text-[12px] font-semibold tracking-wider"
            >
                {section.title}
                <span>{activeTab === section.id ? "−" : "+"}</span>
            </button>

            {activeTab === section.id && (
                <div className="pb-4 text-[12px] leading-6 text-[#49423D]">
                    {section.id === "description" ? (
                        <p className="whitespace-pre-line">
                            {section.body || "No description available."}
                        </p>
                    ) : (
                        <p className="whitespace-pre-line">
                            {section.body}
                        </p>
                    )}
                </div>
            )}
        </div>
    ))}
</div>

                        
                    </div>
                </div>
                <section id="reviews" className="mt-12 border-t border-[#DDCCC0] pt-8">
                    <h2 className="font-serif text-lg">Customer Reviews</h2>

                    <div className="mt-4 grid gap-4 md:grid-cols-[1fr_2fr]">
                        <button type="button" onClick={() => setReviewsOpen(true)} aria-haspopup="dialog" className="rounded-lg border border-[#DDCCC0] bg-[#EFE1D7] p-5 text-center hover:border-[#A8757B]">
                            <span className="block font-serif text-3xl">{ratingSummary?.averageRating?.toFixed(1) ?? "0.0"}</span>
                            <span className="mt-2 flex justify-center">{stars(ratingSummary?.averageRating ?? 0, 18)}</span>
                            <span className="mt-2 block text-[12px] text-[#716861]">{ratingSummary?.totalReviews ?? 0} customer reviews</span>
                            <span className="mt-3 inline-block text-[12px] font-semibold text-[#A8757B] underline">View all reviews</span>
                        </button>
                        <div className="rounded-lg border border-[#DDCCC0] p-5">
                            <h3 className="font-serif text-base">Write a Review</h3>
                            {!user ? (
                                <p className="mt-2 text-[12px] text-[#716861]">
                                    <Link to="/login" className="font-semibold text-[#A8757B] underline">Login</Link> to write a review.
                                </p>
                            ) : eligibilityLoading ? (
                                <p className="mt-2 text-[12px] text-[#716861]">Checking review eligibility...</p>
                            ) : !canReview ? (
                                <p className="mt-2 text-[12px] text-[#716861]">You can write a review after purchasing and receiving this product.</p>
                            ) : (
                                <>
                                    <div className="mt-3 flex items-center gap-3">
                                        <span className="text-[12px] text-[#716861]">Your rating</span>
                                        <div className="flex gap-1">
                                            {[1, 2, 3, 4, 5].map((star) => (
                                                <button key={star} type="button" onClick={() => setReviewRating(star)} aria-label={`Rate ${star} stars`}>
                                                    <Star size={22} className={star <= reviewRating ? "fill-[#A8757B] text-[#A8757B]" : "text-[#D6C8BD]"} />
                                                </button>
                                            ))}
                                        </div>
                                    </div>

                                    <textarea
                                        value={reviewComment}
                                        onChange={(e) => setReviewComment(e.target.value)}
                                        placeholder="Share your experience with this product..."
                                        aria-label="Your review"
                                        rows={4}
                                        className="mt-3 w-full resize-none rounded-md border border-[#DDCCC0] bg-white/60 p-3 text-xs outline-none focus:border-[#A8757B]"
                                    />
                                                                        <div className="mt-3 flex flex-wrap items-center gap-3">
                                        {photoPreviews.map((src, i) => (
                                            <div key={src} className="relative h-16 w-16 overflow-hidden rounded-md border border-[#DDCCC0]">
                                                <img src={src} alt={`Review photo ${i + 1}`} className="h-full w-full object-cover" />
                                                <button
                                                    type="button"
                                                    onClick={() => setReviewPhotos(reviewPhotos.filter((_, n) => n !== i))}
                                                    aria-label={`Remove photo ${i + 1}`}
                                                    className="absolute right-0.5 top-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-black/70 text-[11px] text-white"
                                                >
                                                    ✕
                                                </button>
                                            </div>
                                        ))}
                                        {reviewPhotos.length < MAX_REVIEW_PHOTOS && (
                                            <label className="flex h-16 w-16 cursor-pointer flex-col items-center justify-center gap-1 rounded-md border border-dashed border-[#BBA99C] text-[11px] text-[#716861] hover:border-[#A8757B]">
                                                <Camera size={16} />
                                                Add photo
                                                <input type="file" accept="image/jpeg,image/png,image/webp" multiple onChange={handlePickPhotos} className="hidden" />
                                            </label>
                                        )}
                                    </div>
                                    <p className="mt-1 text-[11px] text-[#716861]">Optional. Up to {MAX_REVIEW_PHOTOS} photos (JPG, PNG or WEBP, 5 MB each).</p>
                                    <button type="button" onClick={handleSubmitReview} disabled={createReview.isPending} className="mt-3 rounded-md bg-[#171515] px-6 py-2.5 text-[12px] font-semibold uppercase text-white hover:bg-[#A8757B] disabled:opacity-50">
                                        {createReview.isPending ? "Submitting..." : "Submit Review"}
                                    </button>
                                </>
                            )}
                        </div>
                    </div>
                </section>

                {recommendedProducts.length > 0 && (
                    <section className="mt-12">
                        <h2 className="font-serif text-lg uppercase">You May Also Like</h2>
                        <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-4 sm:max-w-2xl">
                            {recommendedProducts.map((item) => (
                                <Link key={item._id} to={`/product/${item._id}`} className="group block">
                                    <div className="aspect-[4/5] overflow-hidden rounded-md bg-[#EADFD5]">
                                        {item.images?.[0]?.url && <img src={item.images[0].url} alt={item.name} className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />}
                                    </div>
                                    <h3 className="mt-2 text-[12px]">{item.name}</h3>
                                    <p className="mt-1 text-[12px] font-semibold">{formatMoney(item.discount_price ?? item.price)}</p>
                                </Link>
                            ))}
                        </div>
                    </section>
                )}
            </main>
            {reviewsOpen && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4"
                    onClick={() => setReviewsOpen(false)}
                    onKeyDown={(e) => e.key === "Escape" && setReviewsOpen(false)}
                >
                    <div role="dialog" aria-modal="true" aria-labelledby="all-reviews" onClick={(e) => e.stopPropagation()} className="flex max-h-[80vh] w-full max-w-lg flex-col rounded-xl bg-[#F5EFE8] shadow-2xl">
                        <div className="flex items-center justify-between border-b border-[#DDCCC0] px-5 py-3">
                            <h3 id="all-reviews" className="font-serif text-base">All Reviews ({productReviews.length})</h3>
                            <button type="button" autoFocus onClick={() => setReviewsOpen(false)} aria-label="Close reviews">✕</button>
                        </div>
                        <div className="overflow-y-auto px-5 pb-3">
                        {reviewsLoading ? (
                            <p className="py-4 text-[12px] text-[#716861]">Loading reviews...</p>
                        ) : productReviews.length === 0 ? (
                            <p className="py-4 text-[12px] text-[#716861]">No reviews yet. Be the first to share your experience.</p>
                        ) : (
                            productReviews.map((review) => (
                                <article key={review._id} className="border-b border-[#DDCCC0] py-4">
                                    <div className="flex justify-between gap-3">
                                        <h4 className="text-xs font-semibold">{review.user_id?.name ?? "Customer"}</h4>
                                        <span className="text-[11px] text-[#716861]" title={new Date(review.createdAt).toLocaleString("en-US")}>
                                            {formatReviewDate(review.createdAt)}
                                        </span>
                                    </div>
                                    <div className="mt-1">{stars(review.rating, 13)}</div>
                                    <p className="mt-2 text-xs leading-6 text-[#49423D]">{review.comment}</p>
                                                                        {review.images && review.images.length > 0 && (
                                        <div className="mt-2 flex flex-wrap gap-2">
                                            {review.images.map((image) => (
                                                <button
                                                    key={image.url}
                                                    type="button"
                                                    onClick={() => setReviewLightbox(image.url)}
                                                    aria-label="View photo"
                                                    className="h-16 w-16 overflow-hidden rounded-md border border-[#DDCCC0]"
                                                >
                                                    <img src={image.url} alt="Photo from the customer" className="h-full w-full object-cover" />
                                                </button>
                                            ))}
                                        </div>
                                    )}
                                </article>
                            ))
                        )}
                    </div>
                    </div>
                </div>
            )}
            {reviewLightbox && (
                <button
                    type="button"
                    autoFocus
                    onClick={() => setReviewLightbox(null)}
                    onKeyDown={(e) => e.key === "Escape" && setReviewLightbox(null)}
                    aria-label="Close photo"
                    className="fixed inset-0 z-[60] flex items-center justify-center bg-black/85 p-4"
                >
                    <img src={reviewLightbox} alt="Review photo" className="max-h-full max-w-full object-contain" />
                </button>
            )}
            {zoomOpen && mainImage && (
                <button type="button" autoFocus onClick={() => setZoomOpen(false)} onKeyDown={(e) => e.key === "Escape" && setZoomOpen(false)} aria-label="Close image" className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4">
                    <img src={mainImage} alt={product.name} className="max-h-full max-w-full object-contain" />
                </button>
            )}

            <Footer />
        </div>
    );
};

export default ProductDetailsPage;

