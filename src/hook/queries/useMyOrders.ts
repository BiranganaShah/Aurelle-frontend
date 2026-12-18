import { useQuery } from "@tanstack/react-query";
import { orderService } from "../../services/orderService";
import type { IOrder } from "../../types/order";

// enabled: do not load when the customer is not logged in
// poll: ask again every 10 seconds (only needed on the My Orders page)
export const useMyOrders = (enabled = true, poll = true) => {
    return useQuery<IOrder[]>({
        queryKey: ["my-orders"],
        queryFn: orderService.getMyOrders,
        refetchInterval: poll ? 10000 : false,
        enabled,
    });
};

