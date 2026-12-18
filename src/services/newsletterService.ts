import api from "../helper/axios";

export interface ISubscribeResult {
    message: string;
    already_subscribed: boolean;
}

export const newsletterService = {
    subscribe: async (email: string): Promise<ISubscribeResult> => {
        const response = await api.post("/newsletter/subscribe", { email });

        return {
            message: response.data.message,
            already_subscribed: response.data.data.already_subscribed,
        };
    },
        unsubscribe: async (token: string): Promise<string> => {
        const response = await api.post("/newsletter/unsubscribe", { token });

        return response.data.message;
    },
        requestUnsubscribe: async (email: string): Promise<string> => {
        const response = await api.post("/newsletter/unsubscribe-request", { email });

        return response.data.message;
    },
};
