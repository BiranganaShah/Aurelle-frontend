import { useQuery } from "@tanstack/react-query";
import { categoryService } from "../../services/categoryService";
import type { ICategory } from "../../types/category";

export const useCategories = () => {
    return useQuery<ICategory[]>({
        queryKey: ["categories"],
        queryFn: () => categoryService.getAll(),
    });
};