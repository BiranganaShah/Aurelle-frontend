
import api from "../helper/axios";
import type {
    ISupport,
    CreateSupportPayload,
    ReplySupportPayload,
} from "../types/support";

export const supportService = {
    // Customer sends support message
    createSupport: async (payload: CreateSupportPayload): Promise<ISupport> => {
        const response = await api.post("/support", payload);
        return response.data.data;
    },

    // Customer views own messages
    getMySupportMessages: async (): Promise<ISupport[]> => {
        const response = await api.get("/support/my-messages");
        return response.data.data;
    },

    // Admin views all messages
    getAllSupportMessages: async (): Promise<ISupport[]> => {
        const response = await api.get("/support/admin");
        return response.data.data;
    },

    // Admin replies to customer
    replyToSupport: async (
        id: string,
        payload: ReplySupportPayload
    ): Promise<ISupport> => {
        const response = await api.patch(
            `/support/admin/${id}/reply`,
            payload
        );

        return response.data.data;
    },
};
