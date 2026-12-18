import toast from "react-hot-toast";
import useAuthStore from "../store/authStore";
import { useAddToWishlist, useRemoveFromWishlist, useWishlist } from "./api/useWishlist";

// the heart button used on the home page cards
export const useWishlistToggle = () => {
    const { user } = useAuthStore();
    const isLoggedIn = Boolean(user);
    const { data: wishlist } = useWishlist(isLoggedIn);
    const add = useAddToWishlist();
    const remove = useRemoveFromWishlist();

    const isWishlisted = (id: string) => wishlist?.products?.some((item) => item._id === id) ?? false;

    const toggle = (id: string) => {
        if (!isLoggedIn) {
            toast.error("Please login to use your wishlist.");
            return;
        }
        if (isWishlisted(id)) {
            remove.mutate(id, {
                onSuccess: () => toast.success("Removed from wishlist"),
                onError: () => toast.error("Unable to remove from wishlist"),
            });
        } else {
            add.mutate(id, {
                onSuccess: () => toast.success("Added to wishlist"),
                onError: () => toast.error("Unable to add to wishlist"),
            });
        }
    };

    return { isWishlisted, toggle };
};