import { useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import type { AxiosError } from "axios";
import { reviewService } from "../../services/reviewService";
import type { CreateReviewPayload } from "../../types/review";
import { reviewKeys } from "../queries/useProductReviews";

export const useCreateReview = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (payload: CreateReviewPayload) =>
            reviewService.createReview(payload),

        onSuccess: (_, variables) => {
            queryClient.invalidateQueries({
                queryKey: reviewKeys.product(variables.product_id),
            });

            toast.success("Review submitted successfully!");
        },

        onError: (error) => {
            toast.error(
                (error as AxiosError<{ message?: string }>).response?.data?.message || "Unable to submit review."
            );
        },
    });
};
