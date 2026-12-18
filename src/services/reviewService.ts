import api from "../helper/axios";
import type {
    IReview,
    IRatingSummary,
    CreateReviewPayload,
} from "../types/review";

export const reviewService = {
    // the photos go with the review, so this is a form (multipart) request
    createReview: async (payload: CreateReviewPayload) => {
        const form = new FormData();
        form.append("product_id", payload.product_id);
        form.append("rating", String(payload.rating));
        form.append("comment", payload.comment);
        (payload.images ?? []).forEach((file) => form.append("images", file));

        const response = await api.post("/review", form, { headers: { "Content-Type": "multipart/form-data" } });
        return response.data.data;
    },

    getProductReviews: async (productId: string): Promise<IReview[]> => {
        const response = await api.get(`/review/${productId}`);
        return response.data.data;
    },

    getProductRatingSummary: async (
        productId: string
    ): Promise<IRatingSummary> => {
        const response = await api.get(`/review/summary/${productId}`);
        return response.data.data;
    },

    canReviewProduct: async (productId: string): Promise<boolean> => {
        const response = await api.get(
            `/review/eligibility/${productId}`
        );

        return response.data.data.canReview;
    },
};
