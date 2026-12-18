import { BaseService } from "./baseService";
import type { ICategory } from "../types/category";

interface CategoryResponse {
    success: boolean;
    message: string;
    data: ICategory[];
}

class CategoryService extends BaseService {
    constructor() {
        super("/category");
    }

    async getAll(): Promise<ICategory[]> {
        const resp = await this.http.get(this.endpoint);

        return this.getData<CategoryResponse>(resp).data;
    }
}

export const categoryService = new CategoryService();