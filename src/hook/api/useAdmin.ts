import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import type { AxiosError } from "axios";
import { adminService, type OrderFilters } from "../../services/adminService";
import { supportService } from "../../services/supportService";
import type { BulkDiscountPayload, CouponPayload, ICategory, RefundItemsPayload, UpdateOrderPayload, UpdateProductPayload, VariantInput } from "../../types/admin";
import type { ReplySupportPayload } from "../../types/support";
import type { ApiError } from "../../types/error";

const fail = (fallback: string) => (error: AxiosError<ApiError>) =>
    toast.error(error?.response?.data?.message || fallback);

export const useAdminStats = () =>
    useQuery({ queryKey: ["admin", "stats"], queryFn: adminService.getStats });

export const useAdminDashboard = (days: number) =>
    useQuery({ queryKey: ["admin", "dashboard", days], queryFn: () => adminService.getDashboard(days), placeholderData: (previous) => previous });

export const useAdminOrders = (filters: OrderFilters) =>
    useQuery({
        queryKey: ["admin", "orders", filters],
        queryFn: () => adminService.getOrders(filters),
        placeholderData: (previous) => previous,
    });

export const useUpdateOrder = () => {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: ({ id, payload }: { id: string; payload: UpdateOrderPayload }) => adminService.updateOrder(id, payload),
        onSuccess: () => {
            toast.success("Order updated. The customer has been emailed.");
            qc.invalidateQueries({ queryKey: ["admin"] });
        },
        onError: fail("Could not update the order"),
    });
};

// Admin asks Stripe if an unpaid order was really paid
export const useCheckPayment = () => {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: (id: string) => adminService.checkPayment(id),
        onSuccess: (order) => {
            if (order.payment_status === "PAID") toast.success("Payment received. You can now process this order.");
            else if (order.payment_status === "PENDING") toast("Payment not received yet.");
            else toast(`Payment status: ${order.payment_status.toLowerCase()}`);
            qc.invalidateQueries({ queryKey: ["admin"] });
        },
        onError: fail("Could not check the payment"),
    });
};

// Admin gives back the money of some products of a paid order
export const useRefundItems = () => {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: ({ id, ...payload }: { id: string } & RefundItemsPayload) => adminService.refundOrderItems(id, payload),
        onSuccess: () => {
            toast.success("Refund sent. The customer has been emailed.");
            qc.invalidateQueries({ queryKey: ["admin"] });
        },
        onError: fail("Could not refund the items"),
    });
};

export const useDeleteOrder = () => {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: (id: string) => adminService.deleteOrder(id),
        onSuccess: () => {
            toast.success("Order deleted");
            qc.invalidateQueries({ queryKey: ["admin"] });
        },
        onError: fail("Could not delete the order"),
    });
};

export const useClearCancelledOrders = () => {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: () => adminService.clearCancelledOrders(),
        onSuccess: (res) => {
            toast.success(res.deleted === 0 ? "No cancelled unpaid orders to delete" : `${res.deleted} cancelled orders deleted`);
            qc.invalidateQueries({ queryKey: ["admin"] });
        },
        onError: fail("Could not delete the orders"),
    });
};

export const useAdminCustomers = (params: { page?: number; search?: string }) =>
    useQuery({
        queryKey: ["admin", "customers", params],
        queryFn: () => adminService.getCustomers(params),
        placeholderData: (previous) => previous,
    });

export const useAdminCustomer = (id: string | null) =>
    useQuery({
        queryKey: ["admin", "customer", id],
        queryFn: () => adminService.getCustomer(id as string),
        enabled: Boolean(id),
    });

export const useAdminProducts = (params: { search?: string; status?: string }) =>
    useQuery({
        queryKey: ["admin", "products", params],
        queryFn: () => adminService.getProducts(params),
        placeholderData: (previous) => previous,
    });

export const useCategories = () =>
    useQuery({ queryKey: ["categories"], queryFn: adminService.getCategories, staleTime: 5 * 60 * 1000 });

export const useCreateCategory = () => {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: ({ name, description }: { name: string; description?: string }) => adminService.createCategory(name, description),
        onSuccess: () => {
            toast.success("Category added");
            qc.invalidateQueries({ queryKey: ["categories"] });
            qc.invalidateQueries({ queryKey: ["admin", "categories"] });
        },
        onError: fail("Could not add the category"),
    });
};

// after any product change the shop pages must load fresh data too
const refreshProducts = (qc: ReturnType<typeof useQueryClient>) => {
    qc.invalidateQueries({ queryKey: ["admin"] });
    qc.invalidateQueries({ queryKey: ["products"] });
    qc.invalidateQueries({ queryKey: ["product"] });
};

export const useCreateProduct = () => {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: (form: FormData) => adminService.createProduct(form),
        onSuccess: () => {
            toast.success("Product added");
            refreshProducts(qc);
        },
        onError: fail("Could not add the product"),
    });
};

export const useUpdateProduct = () => {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: ({ id, payload }: { id: string; payload: UpdateProductPayload }) => adminService.updateProduct(id, payload),
        onSuccess: () => {
            toast.success("Product saved");
            refreshProducts(qc);
        },
        onError: fail("Could not save the product"),
    });
};
export const useDeleteProduct = () => {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: (id: string) => adminService.deleteProduct(id),
        onSuccess: () => {
            toast.success("Product deleted");
            refreshProducts(qc);
            qc.invalidateQueries({ queryKey: ["reviews"] });
        },
        onError: fail("Could not delete the product"),
    });
};
export const useVariantActions = () => {
    const qc = useQueryClient();
    const done = (message: string) => () => {
        toast.success(message);
        refreshProducts(qc);
    };
    return {
        setStock: useMutation({
            mutationFn: ({ id, variantId, stock }: { id: string; variantId: string; stock: number }) =>
                adminService.updateVariantStock(id, variantId, stock),
            onSuccess: done("Stock updated"),
            onError: fail("Could not update stock"),
        }),
        add: useMutation({
            mutationFn: ({ id, variant }: { id: string; variant: VariantInput }) => adminService.addVariant(id, variant),
            onSuccess: done("Variant added"),
            onError: fail("Could not add the variant"),
        }),
        remove: useMutation({
            mutationFn: ({ id, variantId }: { id: string; variantId: string }) => adminService.removeVariant(id, variantId),
            onSuccess: done("Variant removed"),
            onError: fail("Could not remove the variant"),
        }),
    };
};

export const useImageActions = () => {
    const qc = useQueryClient();
    const done = (message: string) => () => {
        toast.success(message);
        refreshProducts(qc);
    };
    return {
        add: useMutation({
            mutationFn: ({ id, files }: { id: string; files: File[] }) => adminService.addImages(id, files),
            onSuccess: done("Photos added"),
            onError: fail("Could not add the photos"),
        }),
        remove: useMutation({
            mutationFn: ({ id, imageId }: { id: string; imageId: string }) => adminService.removeImage(id, imageId),
            onSuccess: done("Photo removed"),
            onError: fail("Could not remove the photo"),
        }),
        main: useMutation({
            mutationFn: ({ id, imageId }: { id: string; imageId: string }) => adminService.setMainImage(id, imageId),
            onSuccess: done("Main photo changed"),
            onError: fail("Could not change the main photo"),
        }),
    };
};

export const useAdminSupport = () =>
    useQuery({ queryKey: ["admin", "support"], queryFn: supportService.getAllSupportMessages });

export const useAdminReply = () => {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: ({ id, payload }: { id: string; payload: ReplySupportPayload }) => supportService.replyToSupport(id, payload),
        onSuccess: () => {
            toast.success("Reply sent. The customer has been emailed.");
            qc.invalidateQueries({ queryKey: ["admin"] });
        },
        onError: fail("Could not send the reply"),
    });
};

export const useAdminCategories = () =>
    useQuery({ queryKey: ["admin", "categories"], queryFn: adminService.getAdminCategories });

export const useCategoryActions = () => {
    const qc = useQueryClient();
    const refresh = () => {
        qc.invalidateQueries({ queryKey: ["categories"] });
        qc.invalidateQueries({ queryKey: ["admin"] });
        qc.invalidateQueries({ queryKey: ["products"] });
    };
    return {
        update: useMutation({
            mutationFn: ({ id, payload }: { id: string; payload: Partial<Pick<ICategory, "name" | "description" | "is_active">> }) =>
                adminService.updateCategory(id, payload),
            onSuccess: () => { toast.success("Category saved"); refresh(); },
            onError: fail("Could not save the category"),
        }),
        remove: useMutation({
            mutationFn: (id: string) => adminService.deleteCategory(id),
            onSuccess: () => { toast.success("Category deleted"); refresh(); },
            onError: fail("Could not delete the category"),
        }),
    };
};

export const useBulkDiscountPreview = (payload: BulkDiscountPayload | null) =>
    useQuery({
        queryKey: ["admin", "discount-preview", payload],
        queryFn: () => adminService.bulkDiscount({ ...(payload as BulkDiscountPayload), dry_run: true }),
        enabled: Boolean(payload),
    });

export const useBulkDiscount = () => {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: (payload: BulkDiscountPayload) => adminService.bulkDiscount(payload),
        onSuccess: (res, vars) => {
            toast.success(vars.action === "remove" ? `Discount removed from ${res.modified} products` : `Discount applied to ${res.modified} products`);
            refreshProducts(qc);
        },
        onError: fail("Could not change the discounts"),
    });
};

export const useSubscribers = (params: { page?: number; status?: string; search?: string }) =>
    useQuery({
        queryKey: ["admin", "subscribers", params],
        queryFn: () => adminService.getSubscribers(params),
        placeholderData: (previous) => previous,
    });

// ---------- Reviews ----------

export const useAdminReviews = (params: { page?: number; status?: string; rating?: string }) =>
    useQuery({
        queryKey: ["admin", "reviews", params],
        queryFn: () => adminService.getReviews(params),
        placeholderData: (previous) => previous,
    });

export const useReviewActions = () => {
    const qc = useQueryClient();
    const refresh = () => {
        qc.invalidateQueries({ queryKey: ["admin", "reviews"] });
        // the shop page also shows the reviews, so it must load them again
        qc.invalidateQueries({ queryKey: ["reviews"] });
    };
    return {
        hide: useMutation({
            mutationFn: ({ id, hidden }: { id: string; hidden: boolean }) => adminService.setReviewHidden(id, hidden),
            onSuccess: () => { toast.success("Review updated"); refresh(); },
            onError: fail("Could not update the review"),
        }),
        remove: useMutation({
            mutationFn: (id: string) => adminService.deleteReview(id),
            onSuccess: () => { toast.success("Review deleted"); refresh(); },
            onError: fail("Could not delete the review"),
        }),
    };
};

// ---------- Coupons ----------

export const useAdminCoupons = () =>
    useQuery({ queryKey: ["admin", "coupons"], queryFn: adminService.getCoupons });

export const useCouponSummary = () =>
    useQuery({ queryKey: ["admin", "coupons", "summary"], queryFn: adminService.getCouponSummary });

export const useCouponActions = () => {
    const qc = useQueryClient();
    const refresh = () => qc.invalidateQueries({ queryKey: ["admin", "coupons"] });
    return {
        create: useMutation({
            mutationFn: (payload: CouponPayload) => adminService.createCoupon(payload),
            onSuccess: () => { toast.success("Coupon created"); refresh(); },
            onError: fail("Could not create the coupon"),
        }),
        update: useMutation({
                        mutationFn: ({ id, payload }: { id: string; payload: { is_active?: boolean; show_on_site?: boolean } }) => adminService.updateCoupon(id, payload),
            onSuccess: () => { toast.success("Coupon updated"); refresh(); },
            onError: fail("Could not update the coupon"),
        }),
        email: useMutation({
            mutationFn: (id: string) => adminService.emailCoupon(id),
            onSuccess: (r) => { toast.success(`Coupon emailed to ${r.sent} subscriber${r.sent === 1 ? "" : "s"}${r.failed ? ` (${r.failed} failed)` : ""}`); refresh(); },
            onError: fail("Could not email the coupon"),
        }),
        remove: useMutation({
            mutationFn: (id: string) => adminService.deleteCoupon(id),
            onSuccess: () => { toast.success("Coupon deleted"); refresh(); },
            onError: fail("Could not delete the coupon"),
        }),
        // several coupons at once (tick the boxes in the list)
        bulk: useMutation({
            mutationFn: ({ ids, action }: { ids: string[]; action: "on" | "off" | "delete" }) =>
                Promise.all(ids.map((id) => (action === "delete" ? adminService.deleteCoupon(id) : adminService.updateCoupon(id, { is_active: action === "on" })))),
            onSuccess: (_, { ids, action }) => { toast.success(`${ids.length} coupon${ids.length === 1 ? "" : "s"} ${action === "delete" ? "deleted" : action === "on" ? "turned on" : "turned off"}`); refresh(); },
            onError: fail("Could not change the coupons"),
        }),
    };
};
export const useAdminReport = (params: { from: string; to: string }) =>
    useQuery({
        queryKey: ["admin", "report", params],
        queryFn: () => adminService.getReport(params),
        placeholderData: (previous) => previous,
        enabled: Boolean(params.from && params.to && params.from <= params.to),
    });
