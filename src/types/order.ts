export interface IOrderItem {
    product_id: string;
    variant_id: string | null;
    product_name: string;
    product_image: string;
    color: string | null;
    size: string;
    price: number;
    quantity: number;
        refunded_quantity?: number;
}

export interface IShippingAddress {
    full_name: string;
    phone: string;
    email: string;
    address: string;
    city: string;
    postal_code: string;
    country?: string;
    country_code?: string;
}

export interface IOrder {
    _id: string;
    user_id: string;
    items: IOrderItem[];
    shipping_address: IShippingAddress;
    subtotal: number;
    shipping_charge: number;
    total_amount: number;
    payment_method: "ONLINE";
    payment_status: "PENDING" | "PAID" | "FAILED" | "REFUNDED";
    currency?: string;
    paid_at?: string | null;
    order_status:
        | "PLACED"
        | "CONFIRMED"
        | "PROCESSING"
        | "SHIPPED"
        | "OUT_FOR_DELIVERY"
        | "DELIVERED"
        | "CANCELLED";

    createdAt: string;
    updatedAt: string;
        discount_amount?: number;
            coupon_code?: string | null;
    refunded_amount?: number;
    estimated_delivery_date?: string | null;
    shipped_at?: string | null;
    delivered_at?: string | null;
    courier_name?: string;
    tracking_number?: string;

    status_history?: {
        status:
            | "PLACED"
            | "CONFIRMED"
            | "PROCESSING"
            | "SHIPPED"
            | "OUT_FOR_DELIVERY"
            | "DELIVERED"
            | "CANCELLED";
        note: string;
        updated_at: string;
    }[];

    
}
