
import { BaseService } from "./baseService";
import type { IProduct } from "../types/product";

interface ProductResponse {
    success: boolean;
    message: string;
    data: IProduct[];
}

class ProductService extends BaseService {
    constructor() {
        super("/product");
    }

    // Get all products
    async getAll(search?: string, sort?: string, limit?: number): Promise<IProduct[]> {
    const resp = await this.http.get(
        `${this.endpoint}`,
        {
            params: {
                search,
                sort,
                limit
            }
        }
    );

    return this.getData<ProductResponse>(resp).data;
}
// Get single product by ID
async getById(id: string): Promise<IProduct> {
    const resp = await this.http.get(`${this.endpoint}/${id}`);

    return this.getData<{
        success: boolean;
        message: string;
        data: IProduct;
    }>(resp).data;
}
   
    
}

export const productService = new ProductService();

