export interface IReview {
    _id: string;
    product_id: string;
    user_id: {
        _id: string;
        name: string;
    };
    rating: number;
    comment: string;
    images?: { url: string }[];
    createdAt: string;
    updatedAt: string;
}

export interface IRatingSummary {
    averageRating: number;
    totalReviews: number;
}

export interface CreateReviewPayload {
    product_id: string;
    rating: number;
    comment: string;
    images?: File[];
}
