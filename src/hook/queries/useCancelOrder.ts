import { useMutation, useQueryClient } from "@tanstack/react-query";
import { orderService } from "../../services/orderService";

export const useCancelOrder = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: orderService.cancelMyOrder,
        // refetch even on failure: the order status may have changed
        onSettled: () => queryClient.invalidateQueries({ queryKey: ["my-orders"] }),
    });
};