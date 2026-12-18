// ---- what customers see ----
export interface IHeroCoupon {
    code: string;
    discount_type: "PERCENT" | "FIXED";
    discount_value: number;
    min_order_amount: number;
}

export type TextPosition = "left" | "center" | "right";
export type TextColor = "dark" | "light";

export interface IHeroCampaign {
    _id: string;
    eyebrow: string;
    title: string;
    subtitle: string;
    image: string;
    mobile_image: string;
    text_position: TextPosition;
    text_color: TextColor;
    overlay: number;
    button_text: string;
    button_link: string;
    ends_at: string | null;
    coupon: IHeroCoupon | null;
}

export interface IStory {
    _id: string;
    title: string;
    body: string;
    video_url: string;
    image: string;
}

// ---- what the admin edits ----
export interface IAdminCampaign {
    _id: string;
    eyebrow: string;
    title: string;
    subtitle: string;
    image?: { url: string };
    mobile_image?: { url: string };
    text_position: TextPosition;
    text_color: TextColor;
    overlay: number;
    sort_order: number;
    button_text: string;
    button_link: string;
    coupon_code: string;
    starts_at: string | null;
    ends_at: string | null;
    is_active: boolean;
    createdAt: string;
    updatedAt: string;
}

export interface IAdminStory {
    _id: string;
    title: string;
    body: string;
    video_url: string;
    video?: { url: string };
    image?: { url: string };
    sort_order: number;
    is_active: boolean;
    createdAt: string;
    updatedAt: string;
}
