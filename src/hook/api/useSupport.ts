
import { useMutation,useQueryClient } from "@tanstack/react-query";
import { supportService } from "../../services/supportService";
import type {
    CreateSupportPayload,
    ReplySupportPayload,
} from "../../types/support";
import toast from "react-hot-toast";
import type { AxiosError } from "axios";
import type { ApiError } from "../../types/error";

// Customer sends support message
export const useCreateSupport = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (payload: CreateSupportPayload) =>
            supportService.createSupport(payload),

        onSuccess: () => {
            toast.success("Your message has been sent successfully!");

            queryClient.invalidateQueries({
                queryKey: ["my-support-messages"],
            });
        },

        onError: (error: AxiosError<ApiError>) =>
            toast.error(
                error?.response?.data?.message || "Failed to send message"
            ),
    });
};


// Admin replies to customer
export const useReplyToSupport = () => {
    return useMutation({
        mutationFn: ({
            id,
            payload,
        }: {
            id: string;
            payload: ReplySupportPayload;
        }) => supportService.replyToSupport(id, payload),

        onSuccess: () => {
            toast.success("Reply sent successfully!");
        },

        onError: (error: AxiosError<ApiError>) => {
            toast.error(
                error?.response?.data?.message || "Failed to send reply"
            );
        },
    });
};

