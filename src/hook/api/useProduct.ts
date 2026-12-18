import { useQuery } from "@tanstack/react-query";
import { productService } from "../../services/productService";
import type { IProduct } from "../../types/product";

export const useProducts = (search?: string, sort?: string) => {
    return useQuery<IProduct[]>({
        queryKey: ["products", search, sort],
        queryFn: () => productService.getAll(search, sort),
        placeholderData: (previousData) => previousData,
    });
};
// The newest products (home page). The backend sorts newest first.
export const useNewArrivals = (limit = 4) => {
    return useQuery<IProduct[]>({
        queryKey: ["products", "new-arrivals", limit],
        queryFn: () => productService.getAll(undefined, undefined, limit),
    });
};

// Get a single product by ID
export const useProductById = (id: string) => {
    return useQuery<IProduct>({
        queryKey: ["product", id],
        queryFn: () => productService.getById(id),
        enabled: Boolean(id),
    });
};


