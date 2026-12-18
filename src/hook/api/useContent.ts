import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import type { AxiosError } from "axios";
import useAuthStore from "../../store/authStore";
import { adminContentService, contentService } from "../../services/contentService";
import type { ApiError } from "../../types/error";

const fail = (fallback: string) => (error: AxiosError<ApiError>) => toast.error(error?.response?.data?.message || fallback);

// ---------- customer side ----------

// The answer depends on who is looking (a coupon already used is not offered again), so the user is part of the key
export const useHeroCampaign = () => {
    const user = useAuthStore((s) => s.user);
    return useQuery({
        queryKey: ["content", "hero", user?.email ?? "guest"],
        queryFn: contentService.getHero,
        staleTime: 2 * 60 * 1000,
    });
};

export const useStories = () => useQuery({ queryKey: ["content", "stories"], queryFn: contentService.getStories, staleTime: 5 * 60 * 1000 });

// ---------- admin side ----------

export const useAdminCampaigns = () => useQuery({ queryKey: ["admin", "campaigns"], queryFn: adminContentService.getCampaigns });
export const useAdminStories = () => useQuery({ queryKey: ["admin", "stories"], queryFn: adminContentService.getStories });

// one hook for both lists: save (create or edit), remove, and the on/off switch is just a save
const useActions = (key: "campaigns" | "stories", save: (id: string | null, form: FormData) => Promise<unknown>, remove: (id: string) => Promise<unknown>, name: string) => {
    const qc = useQueryClient();
    const refresh = () => {
        qc.invalidateQueries({ queryKey: ["admin", key] });
        qc.invalidateQueries({ queryKey: ["content"] });
    };

    return {
        refresh,
        save: useMutation({
            mutationFn: ({ id, form }: { id: string | null; form: FormData }) => save(id, form),
            onSuccess: () => { toast.success(`${name} saved`); refresh(); },
            onError: fail(`Could not save the ${name.toLowerCase()}`),
        }),
        remove: useMutation({
            mutationFn: remove,
            onSuccess: () => { toast.success(`${name} deleted`); refresh(); },
            onError: fail(`Could not delete the ${name.toLowerCase()}`),
        }),
    };
};

export const useCampaignActions = () => {
    const { refresh, ...base } = useActions("campaigns", adminContentService.saveCampaign, adminContentService.deleteCampaign, "Hero banner");

    return {
        ...base,
        duplicate: useMutation({
            mutationFn: adminContentService.duplicateCampaign,
            onSuccess: () => { toast.success("Banner duplicated. The copy is switched off."); refresh(); },
            onError: fail("Could not duplicate the banner"),
        }),
        reorder: useMutation({
            mutationFn: adminContentService.reorderCampaigns,
            onSuccess: refresh,
            onError: (error: AxiosError<ApiError>) => { toast.error(error?.response?.data?.message || "Could not change the order"); refresh(); },
        }),
    };
};
export const useStoryActions = () => useActions("stories", adminContentService.saveStory, adminContentService.deleteStory, "Story");
