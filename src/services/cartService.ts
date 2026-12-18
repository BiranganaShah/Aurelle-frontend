import type {
    ICart,
    ICartResponse,
    AddToCartPayload,
    UpdateCartQuantityPayload,
    RemoveFromCartPayload
} from "../types/cart";

import { BaseService } from "./baseService";

class CartService extends BaseService {

    constructor() {
        super("/cart");
    }

    // Get cart
    async getCart(): Promise<ICart> {
        const resp = await this.http.get(this.endpoint);
        return this.getData<ICartResponse>(resp).data;
    }

    // Add to cart
    async addToCart(payload: AddToCartPayload): Promise<ICart> {
        const resp = await this.http.post(this.endpoint, payload);
        return this.getData<ICartResponse>(resp).data;
    }

    // Update quantity
    async updateQuantity(payload: UpdateCartQuantityPayload): Promise<ICart> {
        const resp = await this.http.patch(
            `${this.endpoint}/quantity`,
            payload
        );

        return this.getData<ICartResponse>(resp).data;
    }

    // Remove from cart
    async removeFromCart(payload: RemoveFromCartPayload): Promise<ICart> {
        const resp = await this.http.delete(
            `${this.endpoint}/remove`,
            { data: payload }
        );

        return this.getData<ICartResponse>(resp).data;
    }
}

export const cartService = new CartService();
