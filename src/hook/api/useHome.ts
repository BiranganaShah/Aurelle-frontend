import { useMutation, useQuery } from "@tanstack/react-query";
import { homeService } from "../../services/homeService";
import { newsletterService } from "../../services/newsletterService";

export const useHomeStats = () =>
    useQuery({
        queryKey: ["home-stats"],
        queryFn: homeService.getStats,
        staleTime: 5 * 60 * 1000,
    });

export const useHomeReviews = (limit = 3) =>
    useQuery({
        queryKey: ["home-reviews", limit],
        queryFn: () => homeService.getReviews(limit),
        staleTime: 5 * 60 * 1000,
    });

export const useSubscribeNewsletter = () =>
    useMutation({
        mutationFn: newsletterService.subscribe,
    });
