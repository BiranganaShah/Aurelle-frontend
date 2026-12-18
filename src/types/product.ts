
export interface IProductImage {
    _id?: string;
    url: string;
    public_id: string;
}

export interface IProductCategory {
    _id: string;
    name: string;
}

export interface IProductVariant {
    _id: string;
    color_name: string;
    color_code: string;
    size: string;
    stock_quantity: number;
    images: IProductImage[];
}

export interface IProduct {
    _id: string;
    name: string;
    description: string;
    category_id: IProductCategory;
    variants: IProductVariant[];
    images: IProductImage[];
    price: number;
    discount_price: number | null;
    stock_quantity: number;
    is_active: boolean;
}
