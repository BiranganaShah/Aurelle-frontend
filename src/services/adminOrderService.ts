import api from "../helper/axios";
import type { IOrdersPage } from "../types/admin";

// The orders list with a date range (needs the small date filter in backend adminService.listOrders)

export interface OrderListFilters {
    page?: number;
    status?: string;
    payment?: string;
    country?: string;
    search?: string;
    from?: string; // placed from, YYYY-MM-DD
    to?: string; // placed to, YYYY-MM-DD
}

export const adminOrderService = {
    list: async (filters: OrderListFilters): Promise<IOrdersPage> => {
        const params = Object.fromEntries(Object.entries(filters).filter(([, v]) => v !== undefined && v !== ""));
        return (await api.get("/admin/orders", { params: { ...params, limit: 10 } })).data.data;
    },
};