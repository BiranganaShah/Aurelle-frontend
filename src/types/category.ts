export interface ICategory {
    _id: string;
    name: string;
    description?: string;
    image?: {
        url: string;
        public_id?: string;
    };
    is_active?: boolean;
    createdAt?: string;
    updatedAt?: string;
}