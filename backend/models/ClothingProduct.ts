import { Schema, model } from "mongoose";

export interface ClothingProductInterface {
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

const ClothingProductSchema = new Schema<ClothingProductInterface>(
    {
        id: { type: Number, required: true, unique: true },
        name: { type: String, required: true },
        image: { type: String, required: true },
        fit: { type: String, required: true },
        category: { type: String, required: true },
        color: { type: String, required: true },
        description: { type: String, required: true },
        size: { type: String, required: true },
        price: { type: Number, required: true, min: 0.00 },
        quantity: { type: Number, required: true, min: 0 },
        item_quantity: { type: Number, default: 0 },
    }
);

// "products" is the collection name
export default model<ClothingProductInterface>("ClothingProduct", ClothingProductSchema, "products")