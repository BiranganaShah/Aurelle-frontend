
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { cartService } from "../../services/cartService";
import type {
    AddToCartPayload,
    UpdateCartQuantityPayload,
    RemoveFromCartPayload
} from "../../types/cart";

// Get cart
export const useCart = (enabled: boolean = true) => {
    return useQuery({
        queryKey: ["cart"],
        queryFn: () => cartService.getCart(),
        enabled,
    });
};

// Add to cart
export const useAddToCart = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (payload: AddToCartPayload) =>
            cartService.addToCart(payload),

        onSuccess: () => {
            queryClient.invalidateQueries({
                queryKey: ["cart"]
            });
        },
    });
};

// Update quantity
export const useUpdateCartQuantity = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (payload: UpdateCartQuantityPayload) =>
            cartService.updateQuantity(payload),

        onSuccess: () => {
            queryClient.invalidateQueries({
                queryKey: ["cart"]
            });
        },
    });
};

// Remove from cart
export const useRemoveFromCart = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (payload: RemoveFromCartPayload) =>
            cartService.removeFromCart(payload),

        onSuccess: () => {
            queryClient.invalidateQueries({
                queryKey: ["cart"]
            });
        },
    });
};
