
import type { IProduct } from "./product";
export interface ICartItem {
    product_id: IProduct;
    variant_id: string | ICartVariant | null;
    quantity: number;
}


export interface ICart {
    _id: string;
    user_id: string;
    items: ICartItem[];
    createdAt?: string;
    updatedAt?: string;
}
export interface ICartVariant {
    _id: string;
    color_name: string;
    color_code: string;
    size: string;
    stock_quantity: number;
}
export interface ICartResponse {
    success: boolean;
    message: string;
    data: ICart;
}

export interface AddToCartPayload {
    productId: string;
    variantId: string | null;
    quantity: number;
}

export interface UpdateCartQuantityPayload {
    productId: string;
    variantId: string |null;
    quantity: number;
}

export interface RemoveFromCartPayload {
    productId: string;
    variantId: string | null;
}
