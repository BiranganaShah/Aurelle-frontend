import Navbar from "../../components/layout/user/Navbar";
import { useWishlist, useRemoveFromWishlist } from "../../hook/api/useWishlist";
import useAuthStore from "../../store/authStore";
import toast from "react-hot-toast";
import { formatMoney } from "../../utils/format";

const WishlistPage = () => {
    const { user } = useAuthStore();

const { data: wishlist, isLoading, isError } = useWishlist(Boolean(user));

const removeFromWishlist = useRemoveFromWishlist();

const handleRemove = (productId: string) => {
    removeFromWishlist.mutate(productId, {
        onSuccess: () => {
            toast.success("Removed from wishlist");
        },
        onError: () => {
            toast.error("Unable to remove from wishlist");
        }
    });
};

    return (
        <div className="min-h-screen bg-[#F5EFE8]">
            <Navbar />

            <section className="px-8 py-16 text-center md:px-16">
                <p className="mb-4 text-xs uppercase tracking-[0.3em] text-[#A8757B]">
                    Your Personal Collection
                </p>

                <h1 className="mb-5 font-serif text-5xl text-[#171515] md:text-6xl">
                    My Wishlist
                </h1>
                <p className="mx-auto max-w-lg text-sm leading-7 text-gray-600">
                    Your favourite pieces, saved in one place.
                </p>
            </section>

<section className="mx-auto max-w-7xl px-8 pb-20 md:px-16">
    {isLoading ? (
        <p className="py-16 text-center text-gray-500">
            Loading your wishlist...
        </p>
    ) : isError ? (
        <p className="py-16 text-center text-red-500">
            Unable to load your wishlist. Please try again.
        </p>
    ) : !user ? (
        <p className="py-16 text-center text-gray-600">
            Please login to view your wishlist.
        </p>
    ) : !wishlist?.products?.length ? (
        <div className="py-16 text-center">
            <h2 className="font-serif text-2xl text-[#171515]">
                Your wishlist is empty
            </h2>
            <p className="mt-3 text-sm text-gray-500">
                Save your favourite pieces and find them here.
            </p>
        </div>
        
    ) : (
        <div>
    <p className="mb-6 text-sm text-gray-500">
        {wishlist.products.length} saved pieces
    </p>

    <div className="grid grid-cols-2 gap-5 md:grid-cols-3 lg:grid-cols-4">
        {wishlist.products.map((product) => (

<div
    key={product._id}
    className="group overflow-hidden bg-white"
>
    <div className="relative h-[190px] overflow-hidden bg-[#EADFD5] md:h-[230px]">
        <img
            src={product.images?.[0]?.url}
            alt={product.name}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />

<button
    type="button"
    onClick={() => handleRemove(product._id)}
    disabled={removeFromWishlist.isPending}
    aria-label="Remove from wishlist"
    className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-[#F5EFE8] text-xl text-[#A8757B] shadow-sm transition hover:bg-[#A8757B] hover:text-white"
>
    ♥
</button>

    </div>

    <div className="p-4">
        <h3 className="font-serif text-lg text-[#171515]">
            {product.name}
        </h3>

        <p className="mt-2 text-sm text-[#171515]">
            {formatMoney(product.discount_price ?? product.price)}
        </p>
    </div>
</div>

           
        ))}
    </div>
</div>
        
    )}
</section>

        </div>
    );
};

export default WishlistPage;

