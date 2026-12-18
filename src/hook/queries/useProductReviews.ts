import { useQuery } from "@tanstack/react-query";
import { reviewService } from "../../services/reviewService";

export const reviewKeys = {
    all: ["reviews"] as const,
    product: (productId: string) =>
        [...reviewKeys.all, productId] as const,
    summary: (productId: string) =>
        [...reviewKeys.product(productId), "summary"] as const,
};

export const useProductReviews = (productId: string) =>
    useQuery({
        queryKey: reviewKeys.product(productId),
        queryFn: () => reviewService.getProductReviews(productId),
        enabled: !!productId,
    });

export const useProductRatingSummary = (productId: string) =>
    useQuery({
        queryKey: reviewKeys.summary(productId),
        queryFn: () =>
            reviewService.getProductRatingSummary(productId),
        enabled: !!productId,
    });
    export const useCanReviewProduct = (
    productId: string,
    enabled: boolean
) =>
    useQuery({
        queryKey: [...reviewKeys.product(productId), "eligibility"],
        queryFn: () => reviewService.canReviewProduct(productId),
        enabled: !!productId && enabled,
    });