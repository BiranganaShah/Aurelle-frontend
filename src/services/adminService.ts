import api from "../helper/axios";
import type {
    BulkDiscountPayload,
    BulkDiscountResult,
    ISubscribersPage,
    IAdminOrder,
    ICustomerDetail,
    ICustomersPage,
    IAdminProduct,
    IAdminStats,
    ICategory,
    IOrdersPage,
    UpdateOrderPayload,
    UpdateProductPayload,
    VariantInput,
    ICoupon,CouponPayload,ICouponSummary,IDashboard,RefundItemsPayload,IReviewsPage,IReport,
} from "../types/admin";


export interface OrderFilters {
    page?: number;
    status?: string;
    payment?: string;
    country?: string;
    search?: string;
}

export const adminService = {
        getReport: async (params: { from: string; to: string }): Promise<IReport> =>
        (await api.get("/admin/reports", { params })).data.data,

    // the CSV file of the orders in the period, as a Blob
    exportReport: async (params: { from: string; to: string }): Promise<Blob> =>
        (await api.get("/admin/reports/export", { params, responseType: "blob" })).data,
    getStats: async (): Promise<IAdminStats> => (await api.get("/admin/stats")).data.data,
    getDashboard: async (days: number): Promise<IDashboard> => (await api.get("/admin/dashboard", { params: { days } })).data.data,

    getOrders: async (filters: OrderFilters): Promise<IOrdersPage> =>
        (await api.get("/admin/orders", { params: { ...filters, limit: 10 } })).data.data,

    updateOrder: async (id: string, payload: UpdateOrderPayload): Promise<IAdminOrder> =>
        (await api.patch(`/order/${id}/status`, payload)).data.data,
        deleteOrder: async (id: string): Promise<void> => {
        await api.delete(`/admin/orders/${id}`);
    },

    clearCancelledOrders: async (): Promise<{ deleted: number }> =>
        (await api.delete("/admin/orders/cancelled")).data.data,
        checkPayment: async (id: string): Promise<IAdminOrder> =>
        (await api.post(`/admin/orders/${id}/check-payment`)).data.data,
    refundOrderItems: async (id: string, payload: RefundItemsPayload): Promise<IAdminOrder> =>
        (await api.post(`/admin/orders/${id}/refund-items`, payload)).data.data,

    getCustomers: async (params: { page?: number; search?: string }): Promise<ICustomersPage> =>
        (await api.get("/admin/customers", { params: { ...params, limit: 10 } })).data.data,

    getCustomer: async (id: string): Promise<ICustomerDetail> => (await api.get(`/admin/customers/${id}`)).data.data,

    getProducts: async (params: { search?: string; status?: string }): Promise<IAdminProduct[]> =>
        (await api.get("/admin/products", { params })).data.data,

    getCategories: async (): Promise<ICategory[]> => (await api.get("/category")).data.data,

    // all categories (also hidden) with product counts, for the Categories page
    getAdminCategories: async (): Promise<ICategory[]> => (await api.get("/admin/categories")).data.data,

    updateCategory: async (id: string, payload: Partial<Pick<ICategory, "name" | "description" | "is_active">>): Promise<ICategory> =>
        (await api.patch(`/admin/categories/${id}`, payload)).data.data,

    deleteCategory: async (id: string): Promise<void> => {
        await api.delete(`/admin/categories/${id}`);
    },

    bulkDiscount: async (payload: BulkDiscountPayload): Promise<BulkDiscountResult> =>
        (await api.post("/admin/discounts", payload)).data.data,

    getSubscribers: async (params: { page?: number; status?: string; search?: string }): Promise<ISubscribersPage> =>
        (await api.get("/admin/newsletter", { params: { ...params, limit: 15 } })).data.data,

    // returns the CSV file as a Blob
    exportSubscribers: async (status: string): Promise<Blob> =>
        (await api.get("/admin/newsletter/export", { params: { status }, responseType: "blob" })).data,

    createCategory: async (name: string, description?: string): Promise<ICategory> => {
        const form = new FormData();
        form.append("name", name);
        if (description) form.append("description", description);
        return (await api.post("/category", form, { headers: { "Content-Type": "multipart/form-data" } })).data.data;
    },

    // new product: photos are uploaded, so this is a form (multipart) request
    createProduct: async (form: FormData): Promise<IAdminProduct> =>
        (await api.post("/product", form, { headers: { "Content-Type": "multipart/form-data" } })).data.data,
    // deletes the product for good (photos_kept: the photos stay because old orders still show them)
    deleteProduct: async (id: string): Promise<{ deleted: boolean; photos_kept: boolean }> =>
        (await api.delete(`/product/${id}`)).data.data,
    updateProduct: async (id: string, payload: UpdateProductPayload): Promise<IAdminProduct> =>
        (await api.put(`/product/${id}`, payload)).data.data,

    updateVariantStock: async (id: string, variantId: string, stock_quantity: number): Promise<IAdminProduct> =>
        (await api.put(`/product/${id}/variants/${variantId}/stock`, { stock_quantity })).data.data,

    addVariant: async (id: string, variant: VariantInput): Promise<IAdminProduct> =>
        (await api.post(`/product/${id}/variants`, variant)).data.data,

    removeVariant: async (id: string, variantId: string): Promise<IAdminProduct> =>
        (await api.delete(`/product/${id}/variants/${variantId}`)).data.data,

    // photos of a product
    addImages: async (id: string, files: File[]): Promise<IAdminProduct> => {
        const form = new FormData();
        files.forEach((file) => form.append("images", file));
        return (await api.post(`/product/${id}/images`, form, { headers: { "Content-Type": "multipart/form-data" } })).data.data;
    },

    removeImage: async (id: string, imageId: string): Promise<IAdminProduct> =>
        (await api.delete(`/product/${id}/images/${imageId}`)).data.data,

    setMainImage: async (id: string, imageId: string): Promise<IAdminProduct> =>
        (await api.put(`/product/${id}/images/${imageId}/main`)).data.data,

    getReviews: async (params: { page?: number; status?: string; rating?: string }): Promise<IReviewsPage> =>
        (await api.get("/admin/reviews", { params: { ...params, limit: 10 } })).data.data,

    setReviewHidden: async (id: string, hidden: boolean) => (await api.patch(`/admin/reviews/${id}/hidden`, { hidden })).data.data,

    deleteReview: async (id: string): Promise<void> => {
        await api.delete(`/admin/reviews/${id}`);
    },

    getCoupons: async (): Promise<ICoupon[]> => (await api.get("/admin/coupons")).data.data,

    getCouponSummary: async (): Promise<ICouponSummary> => (await api.get("/admin/coupons/summary")).data.data,

    createCoupon: async (payload: CouponPayload): Promise<ICoupon> => (await api.post("/admin/coupons", payload)).data.data,

    updateCoupon: async (id: string, payload: Partial<CouponPayload> & { is_active?: boolean }): Promise<ICoupon> =>
        (await api.patch(`/admin/coupons/${id}`, payload)).data.data,

    // email the coupon to every active subscriber
    emailCoupon: async (id: string): Promise<{ sent: number; failed: number }> =>
        (await api.post(`/admin/coupons/${id}/email`)).data.data,

    deleteCoupon: async (id: string): Promise<void> => {
        await api.delete(`/admin/coupons/${id}`);
    },
};
