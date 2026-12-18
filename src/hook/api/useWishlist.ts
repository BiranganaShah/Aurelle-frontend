
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { wishlistService } from "../../services/wishlistService";


// Get wishlist
export const useWishlist = (enabled: boolean = true) => {
    return useQuery({
        queryKey: ["wishlist"],
        queryFn: () => wishlistService.getWishlist(),
        enabled,
    });
};

// Add product to wishlist
export const useAddToWishlist = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (productId: string) =>
            wishlistService.addToWishlist(productId),

        onSuccess: () => {
            queryClient.invalidateQueries({
                queryKey: ["wishlist"],
            });
        },
    });
};

// Remove product from wishlist
export const useRemoveFromWishlist = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (productId: string) =>
            wishlistService.removeFromWishlist(productId),

        onSuccess: () => {
            queryClient.invalidateQueries({
                queryKey: ["wishlist"],
            });
        },
    });
};
