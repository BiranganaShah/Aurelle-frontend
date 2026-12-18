import { useMutation, useQueryClient } from "@tanstack/react-query";
import { orderService } from "../../services/orderService";

export const useCreateOrder = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: orderService.createOrder,

        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["my-orders"] });
            queryClient.invalidateQueries({ queryKey: ["cart"] });
        },
    });
};

// "Pay now" for an order that is not paid yet
export const usePayOrder = () => {
    return useMutation({
        mutationFn: orderService.payOrder,
    });
};

