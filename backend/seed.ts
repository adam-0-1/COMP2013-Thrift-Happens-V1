import "dotenv/config";
import mongoose from "mongoose";
import ClothingProduct from "./models/ClothingProduct";
import { seed_products } from "./data/seedData";
import process from "node:process";

async function seed() {
    await mongoose.connect(process.env.MONGO_URI!);
    await ClothingProduct.deleteMany({});
    await ClothingProduct.insertMany(seed_products);
    console.log(`Seeded ${seed_products.length} products`);
    await mongoose.disconnect();
}

seed().catch((error) => {
    console.error(error);
    process.exit(1);
})