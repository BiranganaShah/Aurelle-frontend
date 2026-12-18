import api from "../helper/axios";
import type { IOrder } from "../types/order";

export interface ICreateOrderData {
    shipping_address: {
        full_name: string;
        phone: string;
        email: string;
        address: string;
        city: string;
        postal_code: string;
        country: string; // ISO code, e.g. "NP"
    };
    payment_method: "ONLINE";
        coupon_code?: string;
}

export interface ICreateOrderResult {
    order: IOrder;
    checkout_url: string;
}

export const orderService = {
    // Get customer orders
    getMyOrders: async (): Promise<IOrder[]> => {
        const response = await api.get("/order/my-orders");

        return response.data.data;
    },

    // Create new order (returns the Stripe payment page url)
    createOrder: async (orderData: ICreateOrderData): Promise<ICreateOrderResult> => {
        const response = await api.post("/order", orderData);

        return response.data.data;
    },

    // Open the Stripe page again for an unpaid order
    payOrder: async (orderId: string): Promise<{ checkout_url: string }> => {
        const response = await api.post(`/order/${orderId}/pay`);

        return response.data.data;
    },

    // After Stripe redirects back: confirm the payment
    verifyPayment: async (orderId: string, sessionId?: string | null): Promise<IOrder> => {
        const response = await api.post(`/order/${orderId}/verify-payment`, {
            session_id: sessionId ?? undefined,
        });

        return response.data.data;
    },

    // Cancel own order
    cancelMyOrder: async (orderId: string): Promise<IOrder> => {
        const response = await api.patch(`/order/${orderId}/cancel`);

        return response.data.data;
    },
};

