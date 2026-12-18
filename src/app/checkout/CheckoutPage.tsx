import { Link, useNavigate } from "react-router-dom";
import { useCreateOrder } from "../../hook/api/useOrder";
import Navbar from "../../components/layout/user/Navbar";
import { useCart } from "../../hook/api/useCart";
import useAuthStore from "../../store/authStore";
import { useState } from "react";
import { Check, ChevronRight, Lock } from "lucide-react";
import type { AxiosError } from "axios";
import { COUNTRIES } from "../../constants/countries";
import { getDeliveryDays, getShippingCharge } from "../../constants/shipping";
import { formatMoney } from "../../utils/format";
import { checkPostalCode, hasPostalCodeFormat } from "../../utils/postalCode";
import { couponService } from "../../services/couponService";
import { useMyOrders } from "../../hook/queries/useMyOrders";

type SavedInfo = Partial<
    Record<"full_name" | "phone" | "email" | "address" | "city" | "postal_code" | "country", string>
>;

const readSaved = (key: string): SavedInfo => {
    try {
        return JSON.parse(localStorage.getItem(key) ?? "{}") ?? {};
    } catch {
        return {};
    }
};

const CheckoutPage = () => {
    const navigate = useNavigate();
    const createOrderMutation = useCreateOrder();
    const { user } = useAuthStore();
    const [redirecting, setRedirecting] = useState(false);
    const [postalError, setPostalError] = useState<string | null>(null);

        const { data: myOrders } = useMyOrders(Boolean(user), false);
    
        const usedCoupon = (myOrders ?? []).some(
        (o) => o.coupon_code && o.payment_status === "PAID" && o.order_status !== "CANCELLED"
    );

    const [couponInput, setCouponInput] = useState("");
    const [coupon, setCoupon] = useState<{ code: string; discount: number } | null>(null);
    const [couponError, setCouponError] = useState("");
    const [couponLoading, setCouponLoading] = useState(false);

    const applyCoupon = async () => {
        if (!couponInput.trim() || couponLoading) return;

        setCouponError("");
        setCouponLoading(true);
        try {
            const result = await couponService.validate(couponInput);
            setCoupon({ code: result.code, discount: result.discount });
        } catch (error) {
            setCoupon(null);
            setCouponError(
                (error as AxiosError<{ message?: string }>).response?.data?.message || "Could not apply the coupon."
            );
        } finally {
            setCouponLoading(false);
        }
    };

    const handlePlaceOrder = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        const formData = new FormData(e.currentTarget);
        const countryCode = String(formData.get("country") || "");
        const countryName = COUNTRIES.find((item) => item.code === countryCode)?.name;
        const postalProblem = checkPostalCode(
            countryCode,
            String(formData.get("postal_code") || ""),
            countryName
        );

        if (postalProblem) {
            setPostalError(postalProblem);
            return;
        }

        const orderData = {
            shipping_address: {
                full_name: String(formData.get("full_name") || ""),
                phone: String(formData.get("phone") || ""),
                email: String(formData.get("email") || ""),
                address: String(formData.get("address") || ""),
                city: String(formData.get("city") || ""),
                postal_code: String(formData.get("postal_code") || ""),
                country: String(formData.get("country") || ""),
            },
            payment_method: "ONLINE" as const,
            coupon_code: usedCoupon ? undefined : coupon?.code,
        };
        const shouldSave = formData.get("save_info") === "on";

        createOrderMutation.mutate(orderData, {
            onSuccess: ({ checkout_url }) => {
                try {
                    if (shouldSave) {
                        localStorage.setItem(storageKey, JSON.stringify(orderData.shipping_address));
                    } else {
                        localStorage.removeItem(storageKey);
                    }
                } catch {
                }
                setRedirecting(true);
                window.location.href = checkout_url;
            },
        });
    };

    const account = user as { _id?: string; email?: string } | null;
    const storageKey = `aurelle-shipping-${account?._id ?? account?.email ?? "me"}`;
    const saved = readSaved(storageKey);
    const [countryInput, setCountry] = useState<string | null>(null);
    const country = countryInput ?? saved.country ?? "";

    const {
        data: cart,
        isLoading,
        isError,
    } = useCart(Boolean(user));

    const subtotal =
        cart?.items.reduce((total, item) => {
            const product = item.product_id;
            const price = product.discount_price ?? product.price;

            return total + price * item.quantity;
        }, 0) ?? 0;
    const shippingCharge = country ? getShippingCharge(country) : 0;
    const deliveryDays = country ? getDeliveryDays(country) : null;
    const couponDiscount = usedCoupon ? 0 : coupon?.discount ?? 0;
    const totalAmount = subtotal - couponDiscount + shippingCharge;

    const originalTotal =
        cart?.items.reduce((total, item) => total + item.product_id.price * item.quantity, 0) ?? 0;
    const discount = originalTotal - subtotal;
    const input =
        "mt-1 w-full rounded-md border border-[#DDCCC0] bg-[#FBF7F3] px-3 py-2 text-xs outline-none focus:border-[#A8757B]";
    return (
        <div className="min-h-screen bg-[#F5EFE8] text-[#171515]">
            <Navbar />

            <main className="mx-auto max-w-5xl px-5 py-6">
                <ol className="mb-6 flex items-center gap-3 text-xs text-[#8A7C72]">
                    <li><Link to="/cart" className="flex items-center gap-1"><Check size={13} /> Cart</Link></li>
                    <ChevronRight size={13} />
                    <li aria-current="step" className="border-b-2 border-[#A8757B] pb-1 font-semibold text-[#171515]">Checkout</li>
                    <ChevronRight size={13} />
                    <li>Confirmation</li>
                </ol>

                {!user ? (
                    <p className="py-12 text-center text-gray-600">
                        Please <Link to="/login" className="text-[#A8757B] underline">login</Link> to continue checkout.
                    </p>
                ) : isLoading ? (
                    <p className="py-12 text-center text-gray-500">
                        Loading your order...
                    </p>
                ) : isError ? (
                    <p className="py-12 text-center text-red-500">
                        Unable to load your cart. Please try again.
                    </p>
                ) : !cart?.items?.length ? (
                    <div className="py-12 text-center">
                        <h2 className="font-serif text-2xl text-[#171515]">
                            Your shopping bag is empty
                        </h2>

                        <p className="mt-3 text-sm text-gray-500">
                            Add some beautiful pieces before checkout.
                        </p>
                        <Link to="/shop" className="mt-5 inline-block rounded-md bg-[#171515] px-5 py-2 text-xs text-white">
                            Continue Shopping
                        </Link>
                    </div>
                ) : (

                    <form
                        onSubmit={handlePlaceOrder}
                        className="grid items-start gap-8 lg:grid-cols-[1fr_320px]"
                    >
                        <div>
                            <h1 className="font-serif text-xl">Shipping Details</h1>
                            <p className="text-xs text-[#766D66]">Enter your delivery information</p>

                            <div className="mt-4 grid gap-3 sm:grid-cols-2">
                                <label className="block text-xs font-medium">
                                    Full Name
                                    <input type="text" name="full_name" defaultValue={saved.full_name} required placeholder="Enter your full name" className={input} />
                                </label>
                                <label className="block text-xs font-medium">
                                    Email Address
                                    <input type="email" name="email" defaultValue={saved.email} required placeholder="your@email.com" className={input} />
                                </label>
                                <label className="block text-xs font-medium sm:col-span-2">
                                    Phone Number
                                    <input type="tel" name="phone" defaultValue={saved.phone} required placeholder="+977 98XXXXXXXX" className={input} />
                                </label>
                                <label className="block text-xs font-medium sm:col-span-2">
                                    Delivery Address
                                    <input type="text" name="address" defaultValue={saved.address} required placeholder="House number, street, area..." className={input} />
                                </label>
                                <label className="block text-xs font-medium sm:col-span-2">
                                    Country
                                    <select
                                        name="country"
                                        required
                                        value={country}
                                        onChange={(e) => {
                                            setCountry(e.target.value);
                                            setPostalError(null);
                                        }}
                                        className={input}
                                    >
                                        <option value="" disabled>Select your country</option>
                                        {COUNTRIES.map((item) => (
                                            <option key={item.code} value={item.code}>{item.name}</option>
                                        ))}
                                    </select>
                                </label>
                                <label className="block text-xs font-medium">
                                    City
                                    <input type="text" name="city" required defaultValue={saved.city} placeholder="Enter your city" className={input} />
                                </label>
                                <label className="block text-xs font-medium">
                                    Postal / Zip Code
                                    {country && !hasPostalCodeFormat(country) && (
                                        <span className="font-normal text-[#766D66]"> (not needed for this country)</span>
                                    )}
                                    <input
                                        type="text"
                                        name="postal_code"
                                        required={!country || hasPostalCodeFormat(country)}
                                        defaultValue={saved.postal_code}
                                        onChange={() => setPostalError(null)}
                                        onBlur={(e) =>
                                            setPostalError(
                                                checkPostalCode(
                                                    country,
                                                    e.target.value,
                                                    COUNTRIES.find((item) => item.code === country)?.name
                                                )
                                            )
                                        }
                                        placeholder="Enter postal code"
                                        aria-invalid={postalError ? true : undefined}
                                        className={`${input} ${postalError ? "border-red-400" : ""}`}
                                    />
                                    {postalError && (
                                        <span role="alert" className="mt-1 block text-[12px] font-normal text-red-600">
                                            {postalError}
                                        </span>
                                    )}
                                </label>
                            </div>

                            <h2 className="mt-6 font-serif text-xl">Payment Method</h2>
                            <input type="hidden" name="payment_method" value="ONLINE" />
                            <div className="mt-3 flex items-start gap-3 rounded-lg border border-[#A8757B] bg-white/40 p-3">
                                <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border border-[#A8757B]">
                                    <span className="h-2 w-2 rounded-full bg-[#A8757B]" />
                                </span>
                                <span>
                                    <span className="block text-xs font-semibold">Online Payment (Card)</span>
                                    <span className="text-[12px] text-[#766D66]">
                                        You will be taken to Stripe's secure page to pay. Prices are in US dollars (USD).
                                    </span>
                                </span>
                            </div>

                            <label className="mt-4 flex w-fit cursor-pointer items-center gap-2 text-xs">
                                <input type="checkbox" name="save_info" defaultChecked={Boolean(saved.full_name)} className="accent-[#A8757B]" />
                                Save this information for next time
                            </label>
                        </div>
                        <aside className="rounded-lg border border-[#DDCCC0] bg-[#F1E4DA] p-4 lg:sticky lg:top-4">
                            <h2 className="font-serif text-lg">Order Summary</h2>

                            <div className="mt-3 max-h-72 space-y-3 overflow-y-auto border-b border-[#DDCCC0] pb-3">
                                {cart.items.map((item) => {
                                    const product = item.product_id;
                                    const price = product.discount_price ?? product.price;
                                    const variantId =
                                        typeof item.variant_id === "string"
                                            ? item.variant_id
                                            : item.variant_id?._id ?? null;
                                    const variant = variantId
                                        ? product.variants?.find((v) => v._id === variantId)
                                        : undefined;

                                    return (
                                        <div key={`${product._id}-${variantId ?? "no-variant"}`} className="flex gap-3">
                                            <div className="h-16 w-14 shrink-0 overflow-hidden rounded-md border border-[#DDCCC0] bg-[#F5EFE8]">
                                                <img src={product.images?.[0]?.url} alt={product.name} className="h-full w-full object-cover" />
                                            </div>
                                            <div className="min-w-0 flex-1">
                                                <h3 className="text-xs font-semibold">{product.name}</h3>
                                                <p className="mt-1 text-[12px] text-[#766D66]">
                                                    Size: {variant?.size ?? "One Size"} • Color: {variant?.color_name ?? "—"}
                                                </p>
                                                <p className="text-[12px] text-[#766D66]">Qty: {item.quantity}</p>
                                            </div>
                                            <div className="text-right text-xs">
                                                <p className="font-semibold">{formatMoney(price * item.quantity)}</p>
                                                {price < product.price && (
                                                    <s className="text-[12px] text-[#8A7C72]">{formatMoney(product.price * item.quantity)}</s>
                                                )}
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                            {!usedCoupon && (
                                <div className="mt-3">
                                    <div className="flex gap-2">
                                        <input
                                            value={couponInput}
                                            onChange={(e) => {
                                                setCouponInput(e.target.value.toUpperCase());
                                                setCoupon(null);
                                                setCouponError("");
                                            }}
                                            onKeyDown={(e) => {
                                                if (e.key === "Enter") {
                                                    e.preventDefault(); // Enter must not place the order
                                                    applyCoupon();
                                                }
                                            }}
                                            placeholder="Coupon code"
                                            aria-label="Coupon code"
                                            className="min-w-0 flex-1 rounded-md border border-[#DDCCC0] bg-[#FBF7F3] px-3 py-2 text-xs outline-none focus:border-[#A8757B]"
                                        />
                                        <button
                                            type="button"
                                            onClick={applyCoupon}
                                            disabled={!couponInput.trim() || couponLoading}
                                            className="rounded-md bg-[#171515] px-4 text-xs text-white hover:bg-[#A8757B] disabled:opacity-50"
                                        >
                                            {couponLoading ? "..." : "Apply"}
                                        </button>
                                    </div>
                                    {couponError && <p role="alert" className="mt-1 text-[12px] text-red-600">{couponError}</p>}
                                    {coupon && <p className="mt-1 text-[12px] text-green-700">Coupon {coupon.code} applied.</p>}
                                </div>
                            )}

                            <dl className="mt-3 space-y-2 text-xs">
                                <div className="flex justify-between">
                                    <dt>Subtotal ({cart.items.length} {cart.items.length === 1 ? "item" : "items"})</dt>
                                    <dd>{formatMoney(originalTotal)}</dd>
                                </div>
                                {discount > 0 && (
                                    <div className="flex justify-between">
                                        <dt>Product Discount</dt>
                                        <dd>-{formatMoney(discount)}</dd>
                                    </div>
                                )}
                                {couponDiscount > 0 && (
                                    <div className="flex justify-between text-green-700">
                                        <dt>Coupon ({coupon?.code})</dt>
                                        <dd>-{formatMoney(couponDiscount)}</dd>
                                    </div>
                                )}
                                <div className="flex justify-between">
                                    <dt>Delivery Charge</dt>
                                    <dd>{country ? formatMoney(shippingCharge) : "Select country"}</dd>
                                </div>
                                <div className="flex justify-between border-t border-[#DDCCC0] pt-3 text-sm font-semibold">
                                    <dt>Estimated Total</dt>
                                    <dd className="text-[#A8757B]">{formatMoney(totalAmount)}</dd>
                                </div>
                            </dl>

                            {createOrderMutation.isError && (
                                <p role="alert" className="mt-3 text-center text-xs text-red-600">
                                    {(createOrderMutation.error as AxiosError<{ message?: string }>)?.response?.data?.message ||
                                        "Unable to place your order. Please check your details and try again."}
                                </p>
                            )}

                            <button
                                type="submit"
                                disabled={createOrderMutation.isPending || redirecting}
                                className="mt-4 w-full rounded-md bg-[#171515] px-4 py-2.5 text-white hover:bg-[#A8757B] disabled:cursor-not-allowed disabled:opacity-60"
                            >
                                <span className="block text-xs font-semibold">
                                    {redirecting
                                        ? "Redirecting to payment..."
                                        : createOrderMutation.isPending
                                        ? "Please wait..."
                                        : "Continue to Payment"}
                                </span>
                                <span className="block text-[11px] opacity-70">
                                    {deliveryDays ? `Estimated delivery: ${deliveryDays} days` : "Select your country for delivery time"}
                                </span>
                            </button>
                            <button
                                type="button"
                                onClick={() => navigate("/cart")}
                                disabled={createOrderMutation.isPending || redirecting}
                                className="mt-2 w-full rounded-md border border-[#171515] px-4 py-2.5 text-xs font-semibold hover:bg-[#EADFD5] disabled:opacity-60"
                            >
                                Cancel
                            </button>

                            <p className="mt-3 flex items-center justify-center gap-1.5 text-[12px] text-[#766D66]">
                                <Lock size={12} /> Secure payment by Stripe. Your card details are never stored on our site.
                            </p>
                        </aside>
                    </form>
                )}

            </main>
        </div>
    );
};
export default CheckoutPage;
