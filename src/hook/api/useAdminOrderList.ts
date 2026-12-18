import { useQuery } from "@tanstack/react-query";
import { adminOrderService, type OrderListFilters } from "../../services/adminOrderService";

export const useOrderList = (filters: OrderListFilters) =>
    useQuery({
        queryKey: ["admin", "orders", "list", filters],
        queryFn: () => adminOrderService.list(filters),
        placeholderData: (previous) => previous,
    });