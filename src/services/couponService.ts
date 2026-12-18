import api from "../helper/axios";

export interface ICouponPreview {
    code: string;
    discount: number;
    subtotal: number;
}

export interface IPromo {
    code: string;
    discount_type: "PERCENT" | "FIXED";
    discount_value: number;
    min_order_amount: number;
    expires_at: string | null;
    product_scoped?: boolean;
}

export const couponService = {
    // checkout page: check a code for the logged-in customer's cart
    validate: async (code: string): Promise<ICouponPreview> => (await api.post("/coupon/validate", { code })).data.data,

    // the code shown in the website banner (null when there is none)
    getPromo: async (): Promise<IPromo | null> => (await api.get("/coupon/promo")).data.data,
};

// An offer on selected products (shown on the product cards and product page)
export interface IProductOffer {
    code: string;
    discount_type: "PERCENT" | "FIXED";
    discount_value: number;
    min_order_amount: number;
    expires_at: string | null;
    product_ids: string[];
}

export const getProductOffers = async (): Promise<IProductOffer[]> => (await api.get("/coupon/offers")).data.data;
