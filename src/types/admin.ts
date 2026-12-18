import type { IOrder } from "./order";
import type { IProduct } from "./product";

export type OrderStatus = IOrder["order_status"];
export type PaymentStatus = IOrder["payment_status"];

// an order as the admin sees it: the customer is filled in
export interface IAdminOrder extends Omit<IOrder, "user_id"> {
    stripe_payment_intent_id?: string;
    stripe_refund_id?: string;
    user_id: { _id: string; name: string; email: string } | null;
}

export interface IOrdersPage {
    orders: IAdminOrder[];
    total: number;
    page: number;
    pages: number;
}

export interface IAdminStats {
    revenue: number;
    paid_orders: number;
    orders_by_status: Partial<Record<OrderStatus, number>>;
    daily_sales: { date: string; total: number; orders: number }[];
    top_countries: { country: string; orders: number; total: number }[];
    customers: number;
    products: number;
    open_support: number;
    orders_to_process: number;
    low_stock: { _id: string; name: string; stock_quantity: number; images: { url: string }[] }[];
    recent_orders: IAdminOrder[];
        top_products: { _id: string; name: string; image: string; sold: number; revenue: number }[];
}

// numbers of the dashboard for the last 7 / 30 / 90 days (compared with the same number of days before)
export interface IDashboard {
    days: number;
    sales: { total: number; previous: number; orders: number; previous_orders: number };
    customers: { total: number; new: number; previous_new: number };
    rating: { average: number | null; count: number; range_average: number | null; previous_range_average: number | null };
    daily: { date: string; total: number; orders: number }[];
    previous_daily: { date: string; total: number; orders: number }[];
    top_products: { _id: string; name: string; image: string; sold: number; revenue: number }[];
    recent_orders: IAdminOrder[];
    low_stock: { _id: string; name: string; stock_quantity: number; images: { url: string }[] }[];
}

export interface RefundItemsPayload {
    items: { index: number; quantity: number }[];
    restock: boolean;
}

export interface ICategory {
    _id: string;
    name: string;
    description?: string;
    is_active?: boolean;
    product_count?: number;
}

export interface BulkDiscountPayload {
    scope: "all" | "category";
    category_id?: string;
    percent?: number;
    action: "apply" | "remove";
    dry_run?: boolean;
}

export interface BulkDiscountResult {
    matched: number;
    modified: number;
}

export interface ISubscriber {
    _id: string;
    email: string;
    is_active: boolean;
    subscribed_at: string;
    unsubscribed_at?: string | null;
}

export interface ISubscribersPage {
    items: ISubscriber[];
    total: number;
    page: number;
    pages: number;
    counts: { active: number; unsubscribed: number; all: number };
}

export interface IAdminProduct extends IProduct {
    sku?: string;
    keywords?: string[];
    createdAt?: string;
    updatedAt?: string;
}

export interface UpdateOrderPayload {
    order_status: Exclude<OrderStatus, "PLACED">;
    note?: string;
    courier_name?: string;
    tracking_number?: string;
    estimated_delivery_date?: string;
}

export interface UpdateProductPayload {
    name?: string;
    description?: string;
    category_id?: string;
    price?: number;
    discount_price?: number | null;
    keywords?: string;
    is_active?: boolean;
}

export interface VariantInput {
    color_name: string;
    color_code: string;
    size: string;
    stock_quantity: number;
}

export interface IAdminCustomer {
    _id: string;
    name: string;
    email: string;
    phoneNumber?: string;
    gender?: string;
    isVerified: boolean;
    createdAt: string;
    orders: number;
    spent: number;
    last_order_at: string | null;
}

export interface ICustomersPage {
    customers: IAdminCustomer[];
    total: number;
    page: number;
    pages: number;
}

export interface ICustomerDetail {
    customer: IAdminCustomer;
    orders: IAdminOrder[];
}
export interface ICoupon {
    _id: string;
    code: string;
    description?: string;
    discount_type: "PERCENT" | "FIXED";
    discount_value: number;
    min_order_amount: number;
    max_uses: number | null;
    used_count: number;
    max_discount?: number | null;
    per_customer_limit?: number | null;
    createdAt?: string;
    starts_at?: string | null;
    expires_at: string | null;
    is_active: boolean;
    show_on_site?: boolean;
    subscribers_only?: boolean;
    product_ids?: { _id: string; name: string }[];
    emailed_at?: string | null;
    emailed_count?: number;
}

export interface ICouponSummary {
    saved: number;
    orders: number;
}

export interface CouponPayload {
    code: string;
    discount_type: "PERCENT" | "FIXED";
    discount_value: number | string;
    min_order_amount: number | string;
    max_uses: number | string;
    max_discount?: number | string;
    per_customer_limit?: number | string;
    starts_at: string;
    expires_at: string;
    description: string;
    show_on_site?: boolean;
    subscribers_only?: boolean;
    product_ids?: string[];
}

export interface IAdminReview {
    _id: string;
    rating: number;
    comment: string;
    images?: { url: string }[];
    is_hidden?: boolean;
    createdAt: string;
    user_id: { _id: string; name: string; email: string } | null;
    product_id: { _id: string; name: string; images: { url: string }[] } | null;
}

export interface IReviewsPage {
    reviews: IAdminReview[];
    total: number;
    page: number;
    pages: number;
}
export interface IReportPoint {
    key: string;
    total: number;
    orders: number;
}

export interface IReport {
    range: { from: string; to: string; days: number; group: "day" | "month" };
    summary: {
        revenue: number;
        orders: number;
        average_order: number;
        discounts: number;
        shipping: number;
        refunds: number;
        unpaid: number;
        new_customers: number;
    };
    growth: {
        revenue: number | null;
        orders: number | null;
        average_order: number | null;
        new_customers: number | null;
    };
    series: IReportPoint[];
    by_status: { status: OrderStatus; count: number }[];
    by_country: { country: string; orders: number; total: number }[];
    by_category: { name: string; total: number }[];
    top_products: { _id: string; name: string; image: string; sold: number; revenue: number }[];
    coupons: { code: string; uses: number; discount: number; revenue: number }[];
    top_customers: { _id: string; name: string; email: string; orders: number; spent: number }[];
}