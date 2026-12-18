import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import type { AxiosError } from "axios";
import { adminCustomerService, type CustomerFilters, type UpdateCustomerPayload } from "../../services/adminCustomerService";
import type { ApiError } from "../../types/error";

export const useCustomerList = (filters: CustomerFilters) =>
    useQuery({
        queryKey: ["admin", "customers", filters],
        queryFn: () => adminCustomerService.list(filters),
        placeholderData: (previous) => previous,
    });

export const useCustomerDetail = (id: string | null) =>
    useQuery({
        queryKey: ["admin", "customer", id],
        queryFn: () => adminCustomerService.getOne(id as string),
        enabled: Boolean(id),
    });

export const useUpdateCustomer = () => {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: ({ id, payload }: { id: string; payload: UpdateCustomerPayload }) => adminCustomerService.update(id, payload),
        onSuccess: () => {
            qc.invalidateQueries({ queryKey: ["admin", "customers"] });
            qc.invalidateQueries({ queryKey: ["admin", "customer"] });
        },
        onError: (error: AxiosError<ApiError>) => toast.error(error?.response?.data?.message || "Could not update the customer"),
    });
};