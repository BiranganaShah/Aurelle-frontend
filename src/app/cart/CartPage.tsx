import { Link } from "react-router-dom";
import { useEffect, useRef } from "react";
import { Trash2, TriangleAlert, Check } from "lucide-react";
import Navbar from "../../components/layout/user/Navbar";
import {useCart, useUpdateCartQuantity,useRemoveFromCart} from "../../hook/api/useCart";
import useAuthStore from "../../store/authStore";
import toast from "react-hot-toast";
import { formatMoney } from "../../utils/format";

const CartPage = () => {
    const { user } = useAuthStore();

    const {
        data: cart,
        isLoading,
        isError
    } = useCart(Boolean(user));

    const updateQuantity = useUpdateCartQuantity();
    const removeFromCart = useRemoveFromCart();

    const handleQuantityChange = (
        productId: string,
        variantId: string | null,
        quantity: number
    ) => {
        if (quantity < 1) return;

        updateQuantity.mutate(
            {
                productId,
                variantId,
                quantity
            },
            {
                onSuccess: () => {
                    toast.success("Cart updated successfully");
                },
                onError: () => {
                    toast.error("Unable to update quantity");
                }
            }
        );
    };

    const handleRemove = (
        productId: string,
        variantId: string | null
    ) => {
        removeFromCart.mutate(
            {
                productId,
                variantId
            },
            {
                onSuccess: () => {
                    toast.success("Product removed from cart");
                },
                onError: () => {
                    toast.error("Unable to remove product");
                }
            }
        );
    };

    const subtotal = cart?.items.reduce((total, item) => {
        const product = item.product_id;
        const price = product.discount_price ?? product.price;

        return total + price * item.quantity;
    }, 0) ?? 0;

    const { mutate: removeSoldOut, isPending: isRemovingSoldOut } = useRemoveFromCart();
    const attempted = useRef(new Set<string>());

    useEffect(() => {
        if (!cart || isRemovingSoldOut) return;

        for (const item of cart.items) {
            const product = item.product_id;
            const variantId =
                typeof item.variant_id === "string"
                    ? item.variant_id
                    : item.variant_id?._id ?? null;
            const stock = variantId
                ? product.variants?.find((v) => v._id === variantId)?.stock_quantity ?? 0
                : product.stock_quantity;
            const key = `${product._id}-${variantId ?? "no-variant"}`;

            if (stock > 0) {
                attempted.current.delete(key);
                continue;
            }
            if (attempted.current.has(key)) continue;

            attempted.current.add(key);
            removeSoldOut(
                { productId: product._id, variantId },
                {
                    onSuccess: () => {
                        toast(`${product.name} is out of stock and was removed from your cart.`, { duration: 5000 });
                    },
                    onError: () => {
                        toast.error(`${product.name} is out of stock. Please remove it from your cart.`);
                    },
                }
            );
            break;
        }
    }, [cart, isRemovingSoldOut, removeSoldOut]);

    const originalTotal = cart?.items.reduce(
        (total, item) => total + item.product_id.price * item.quantity,
        0
    ) ?? 0;
    const discount = originalTotal - subtotal;
    const itemCount = cart?.items.length ?? 0;
    const itemLabel = `${itemCount} ${itemCount === 1 ? "item" : "items"}`;

    return (
        <div className="min-h-screen bg-[#F5EFE8] text-[#171515]">

            <Navbar />

            <main className="mx-auto max-w-5xl px-5 py-6">
                <p className="text-xs text-[#766D66]">
                    <Link to="/">Home</Link> <span className="mx-2">/</span>
                    <span className="text-[#171515]">Cart</span>
                </p>
                <h1 className="mt-5 mb-6 inline-block border-b border-[#DDCCC0] pb-2 font-serif text-2xl uppercase">
                    Your Cart{itemCount > 0 && ` (${itemLabel})`}
                </h1>
                {isLoading ? (
                    <p className="py-12 text-center text-sm text-[#766D66]">
                        Loading your shopping bag...
                    </p>

                ) : isError ? (
                     <p className="py-12 text-center text-red-500">
                        Unable to load your shopping bag. Please try again.
                    </p>

                ) : !user ? (

                    <p className="py-12 text-center text-gray-600">
                        Please login to view your shopping bag.
                    </p>

                ) : !cart?.items?.length ? (
                 <div className="py-12 text-center">
                        <h2 className="font-serif text-2xl text-[#171515]">
                            Your shopping bag is empty
                        </h2>
                        <p className="mt-3 text-sm text-[#766D66]">
                            Discover your favourite pieces at AURELLE.
                        </p>
                        <Link
                            to="/shop"
                            className="mt-6 inline-block border-b border-[#171515] pb-1 text-xs uppercase tracking-widest"
                        >
                            Continue Shopping
                        </Link>
                        </div>
                        ) : (
                             <div className="grid items-start gap-5 lg:grid-cols-[1fr_300px]">
                             <div className="min-w-0 space-y-3">
                            {cart.items.map((item) => {

                                const product = item.product_id;
                                const variantId =
                                    typeof item.variant_id === "string"
                                        ? item.variant_id
                                        : item.variant_id?._id ?? null;

                                const variant = variantId
                                    ? product.variants?.find(
                                        (v) => v._id === variantId
                                    )
                                    : undefined;
                                const availableStock = variantId
                                    ? variant?.stock_quantity ?? 0
                                    : product.stock_quantity;

                                const price = product.discount_price ?? product.price;
                                const onSale = price < product.price;

return (
        <article
            key={`${product._id}-${variantId ?? "no-variant"}`}
            className="flex gap-4 rounded-lg border border-[#DDCCC0] bg-[#F1E4DA] p-3 sm:p-4">
             <Link to={`/product/${product._id}`} className="h-24 w-20 shrink-0 overflow-hidden rounded-md bg-[#EADFD5] sm:h-28 sm:w-24">
             <img src={product.images?.[0]?.url} alt={product.name} className="h-full w-full object-cover" />
            </Link>
               <div className="flex min-w-0 flex-1 flex-col justify-between gap-3">
                    <div className="flex flex-wrap justify-between gap-2">
                        <div>
                            <Link to={`/product/${product._id}`} className="text-sm font-semibold hover:text-[#A8757B]">
                            {product.name}
                            </Link>
                            <p className="mt-1 text-xs text-[#766D66]">
                            Color: {variant?.color_name ?? "—"} | Size: {variant?.size ?? "One Size"}
                            </p>
                            {availableStock > 0 && availableStock <= 5 && (
                            <p className="mt-1.5 flex items-center gap-1 text-[12px] text-[#A8757B]">
                            <TriangleAlert size={12} /> Only {availableStock} left </p>
                                                    )}
                                                </div>
                                                <div className="text-right">
                                                    <p className="text-sm font-semibold">
                                                        {formatMoney(price)}
                                                        {onSale && <s className="ml-2 font-normal text-[#8A7C72]">{formatMoney(product.price)}</s>}
                                                    </p>
                                                    {onSale && (
                                                        <p className="text-[12px] text-[#766D66]">{Math.round((1 - price / product.price) * 100)}% OFF</p>
                                                    )}
                                                    <p className="mt-1 text-xs font-semibold">Total: {formatMoney(price * item.quantity)}</p>
                                                </div>
                                            </div>

                                            <div className="flex flex-wrap items-center justify-between gap-3">
                                                <div className="flex items-center rounded-md border border-[#DDCCC0]">
                                                    <button
                                                        type="button"
                                                        aria-label="Decrease quantity"
                                                        onClick={() => handleQuantityChange(product._id, variantId, item.quantity - 1)}
                                                        disabled={item.quantity <= 1 || updateQuantity.isPending}
                                                        className="px-3 py-1 disabled:opacity-40"
                                                    >
                                                        −
                                                    </button>
                                                    <span className="min-w-8 border-x border-[#DDCCC0] py-1 text-center text-xs">{item.quantity}</span>
                                                    <button
                                                        type="button"
                                                        aria-label="Increase quantity"
                                                        onClick={() => handleQuantityChange(product._id, variantId, item.quantity + 1)}
                                                        disabled={updateQuantity.isPending || item.quantity >= availableStock}
                                                        className="px-3 py-1 disabled:opacity-40"
                                                    >
                                                        +
                                                    </button>
                                                </div>

                                                <button
                                                    type="button"
                                                    onClick={() => handleRemove(product._id, variantId)}
                                                    disabled={removeFromCart.isPending}
                                                    className="flex items-center gap-1.5 text-xs text-[#A8757B] hover:text-[#171515]"
                                                >
                                                    <Trash2 size={14} /> Remove
                                                </button>
                                            </div>
                                        </div>
                                    </article>
                                );
                            })}
                        </div>

                        <aside className="rounded-lg border border-[#DDCCC0] bg-[#F1E4DA] p-4 lg:sticky lg:top-4">
                            <h2 className="font-serif text-lg uppercase">Order Summary</h2>

                            <dl className="mt-4 space-y-3 text-xs">
                                <div className="flex justify-between">
                                    <dt>Subtotal ({itemLabel})</dt>
                                    <dd>{formatMoney(originalTotal)}</dd>
                                </div>
                                {discount > 0 && (
                                    <div className="flex justify-between">
                                        <dt>Product Discount</dt>
                                        <dd>-{formatMoney(discount)}</dd>
                                    </div>
                                )}
                                <div>
                                    <div className="flex justify-between">
                                        <dt>Delivery</dt>
                                        <dd>Calculated at checkout</dd>
                                    </div>
                                    <p className="mt-1 text-[11px] text-[#766D66]">(Calculated at checkout based on your country)</p>
                                </div>
                                <div className="flex justify-between border-t border-[#DDCCC0] pt-3 text-sm font-semibold">
                                    <dt>Estimated Total</dt>
                                    <dd>{formatMoney(subtotal)}</dd>
                                </div>
                            </dl>

                            <Link to="/checkout" className="mt-4 block rounded-md bg-[#A8757B] py-2.5 text-center text-xs font-semibold uppercase text-white hover:bg-[#8F6067]">
                                Proceed to Checkout
                            </Link>
                            <Link to="/shop" className="mt-4 block text-center text-xs underline underline-offset-4">
                                ← Continue Shopping
                            </Link>

                            <div className="mt-4 space-y-1.5 border-t border-[#DDCCC0] pt-3 text-[12px] text-[#766D66]">
                                <p className="flex items-center gap-1.5"><Check size={12} /> Secure online payment by card (Stripe)</p>
                            </div>
                        </aside>

                    </div>

                )}

            </main>

        </div>
    );
};

export default CartPage;

