import api from "../helper/axios";

export interface IHomeStats {
    products: number;
    customers: number;
    countries: number;
    reviews: number;
}

export interface IHomeReview {
    _id: string;
    name: string;
    rating: number;
    comment: string;
    product_name: string;
}

export const homeService = {
    getStats: async (): Promise<IHomeStats> => {
        const response = await api.get("/home/stats");

        return response.data.data;
    },

    getReviews: async (limit = 3): Promise<IHomeReview[]> => {
        const response = await api.get("/home/reviews", { params: { limit } });

        return response.data.data;
    },
};
