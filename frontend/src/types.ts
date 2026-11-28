export interface ClothingProduct {
    id: number;
    name: string;
    image: string;
    fit: string;
    category: string;
    color: string;
    description: string;
    size: string;
    price: number;
    quantity: number;
    item_quantity: number;
};

export type ClothingFormData = Omit<ClothingProduct, "id" | "item_quantity">;