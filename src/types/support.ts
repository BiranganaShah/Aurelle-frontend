
export interface CreateSupportPayload {
    name: string;
    email: string;
    subject: string;
    message: string;
    order_id?: string;
}

export interface ISupport {
    _id: string;
    user_id: string | {
        _id: string;
        name: string;
        email: string;
        phoneNumber?: string;
    };
    // the order the customer chose (optional)
    order_id?: string | { _id: string; createdAt: string; total_amount: number } | null;
    name: string;
    email: string;
    subject: string;
    message: string;
    status: "PENDING" | "IN_PROGRESS" | "RESOLVED";
    admin_reply: string;
    replied_at: string | null;
    createdAt: string;
    updatedAt: string;
}

export interface ReplySupportPayload {
    admin_reply: string;
    status: "IN_PROGRESS" | "RESOLVED";
}
