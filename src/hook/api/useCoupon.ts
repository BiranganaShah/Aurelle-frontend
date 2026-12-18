import { useQuery } from "@tanstack/react-query";
import useAuthStore from "../../store/authStore";
import { couponService, getProductOffers } from "../../services/couponService";

export const usePromo = () => {
    const user = useAuthStore((s) => s.user);
    return useQuery({
        queryKey: ["promo", user?.email ?? "guest"],
        queryFn: couponService.getPromo,
        staleTime: 5 * 60 * 1000,
    });
};
// Offers on selected products. The answer depends on the customer (a used code is not offered again).
export const useProductOffers = () => {
    const user = useAuthStore((s) => s.user);
    return useQuery({
        queryKey: ["product-offers", user?.email ?? "guest"],
        queryFn: getProductOffers,
        staleTime: 5 * 60 * 1000,
    });
};
