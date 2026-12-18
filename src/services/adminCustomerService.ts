import api from "../helper/axios";
import type { IAdminOrder } from "../types/admin";

// Customers for the admin panel (needs the new backend customerService)

export type CustomerStatus = "ACTIVE" | "INACTIVE" | "BLOCKED";

export interface ICustomerRow {
    _id: string;
    name: string;
    email: string;
    phoneNumber?: string;
    imageUrl?: string;
    city?: string;
    isVerified: boolean;
    isBlocked?: boolean;
    adminNotes?: string;
    address?: { permanentAddress?: string; delevaryAddress?: string };
    createdAt: string;
    orders: number;
    paid_orders: number;
    spent: number;
    last_order_at: string | null;
    status: CustomerStatus;
}

export interface ICustomerList {
    customers: ICustomerRow[];
    total: number;
    page: number;
    pages: number;
    counts: { all: number; active: number; inactive: number; blocked: number };
    summary: { new_this_month: number; new_last_month: number; before_this_month: number };
}

export interface CustomerFilters {
    page?: number;
    search?: string;
    status?: string; // active | inactive | blocked (empty = all)
    sort?: string; // newest | oldest | orders | spent
    from?: string; // joined from, YYYY-MM-DD
    to?: string; // joined to, YYYY-MM-DD
}

export interface UpdateCustomerPayload {
    name?: string;
    phoneNumber?: string;
    adminNotes?: string;
    isBlocked?: boolean;
}

export const adminCustomerService = {
    list: async (filters: CustomerFilters): Promise<ICustomerList> =>
        (await api.get("/admin/customers", { params: { ...filters, limit: 10 } })).data.data,

    getOne: async (id: string): Promise<{ customer: ICustomerRow; orders: IAdminOrder[] }> =>
        (await api.get(`/admin/customers/${id}`)).data.data,

    update: async (id: string, payload: UpdateCustomerPayload): Promise<ICustomerRow> =>
        (await api.patch(`/admin/customers/${id}`, payload)).data.data,

    // the CSV file of the customers that match the filters, as a Blob
    exportCsv: async (filters: CustomerFilters): Promise<Blob> =>
        (await api.get("/admin/customers/export", { params: filters, responseType: "blob" })).data,
};