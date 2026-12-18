
import type { IProduct } from "../types/product";
import { BaseService } from "./baseService";

interface IWishlist {
    _id: string;
    user_id: string;
    products: IProduct[];
}

interface WishlistResponse {
    success: boolean;
    message: string;
    data: IWishlist;
}

class WishlistService extends BaseService {

    constructor() {
        super("/wishlist");
    }

    // Get wishlist
    async getWishlist(): Promise<IWishlist> {
        const resp = await this.http.get(this.endpoint);
        return this.getData<WishlistResponse>(resp).data;
    }

    // Add product
    async addToWishlist(productId: string): Promise<IWishlist> {
        const resp = await this.http.post(this.endpoint, {
            productId
        });

        return this.getData<WishlistResponse>(resp).data;
    }

    // Remove product
    async removeFromWishlist(productId: string): Promise<IWishlist> {
        const resp = await this.http.delete(
            `${this.endpoint}/${productId}`
        );

        return this.getData<WishlistResponse>(resp).data;
    }
}

export const wishlistService = new WishlistService();
