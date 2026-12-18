import api from "../helper/axios";
import type { IAdminCampaign, IAdminStory, IHeroCampaign, IStory } from "../types/content";

const multipart = { headers: { "Content-Type": "multipart/form-data" } };

// text fields + optional files (image, mobile_image, video) -> form data
export const toFormData = (fields: Record<string, string | number | boolean | undefined>, files: Partial<Record<"image" | "mobile_image" | "video", File | null>> = {}) => {
    const form = new FormData();
    Object.entries(fields).forEach(([key, value]) => value !== undefined && form.append(key, String(value)));
    Object.entries(files).forEach(([key, file]) => file && form.append(key, file));
    return form;
};

export const contentService = {
    // the banner to show on the home page now (null = normal hero)
    getHero: async (): Promise<IHeroCampaign | null> => (await api.get("/content/hero")).data.data,
    getStories: async (): Promise<IStory[]> => (await api.get("/content/stories")).data.data,
};

export const adminContentService = {
    getCampaigns: async (): Promise<IAdminCampaign[]> => (await api.get("/admin/campaigns")).data.data,
    saveCampaign: async (id: string | null, form: FormData): Promise<IAdminCampaign> =>
        (id ? await api.patch(`/admin/campaigns/${id}`, form, multipart) : await api.post("/admin/campaigns", form, multipart)).data.data,
    deleteCampaign: async (id: string) => { await api.delete(`/admin/campaigns/${id}`); },
    duplicateCampaign: async (id: string): Promise<IAdminCampaign> => (await api.post(`/admin/campaigns/${id}/duplicate`)).data.data,
    // ids of all banners in the new order
    reorderCampaigns: async (ids: string[]): Promise<IAdminCampaign[]> => (await api.patch("/admin/campaigns/reorder", { ids })).data.data,

    getStories: async (): Promise<IAdminStory[]> => (await api.get("/admin/stories")).data.data,
    saveStory: async (id: string | null, form: FormData): Promise<IAdminStory> =>
        (id ? await api.patch(`/admin/stories/${id}`, form, multipart) : await api.post("/admin/stories", form, multipart)).data.data,
    deleteStory: async (id: string) => { await api.delete(`/admin/stories/${id}`); },
};
