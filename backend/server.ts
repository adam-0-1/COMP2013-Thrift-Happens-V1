import "dotenv/config"
import express from "express"
import cors from "cors"
import mongoose from "mongoose"
import ClothingProduct from "./models/ClothingProduct"
import type { ClothingProductInterface } from "./models/ClothingProduct"

const app = express();
app.use(cors());
app.use(express.json());

/** GET **/
app.get("/data", async (request, response) => {
    try {
        const products = await ClothingProduct.find().sort({ id: 1 });
        response.status(200).json(products);
    } catch (error) {
        console.error(error);
        response.status(500).json({
            message: "Failed getting clothing products"
        });
    }
});

/** POST **/
app.post("/data", async (request, response) => {
    const data = request.body;
    if (!data) {
        return response.status(400).json({ message: "error" });
    }

    try {
        const last_product = await ClothingProduct.findOne().sort({ id: -1 });
        const new_id = last_product ? last_product.id + 1 : 0;
        const new_product = await ClothingProduct.create({
            ...data,
            id: new_id,
            itemQuantity: 0
        });

        response.status(201).json(new_product);
    } catch (error) {
        console.error(error);
        response.status(500).json({ message: "Failed creating new product" });
    }
});

/** PATCH **/
app.patch("/data/:id", async (request, response) => {
    const product_id = Number(request.params.id);

    if (!Number.isInteger(product_id)) {
        return (
            response.status(400).json({ message: "ID must be an integer" })
        );
    }

    const data = request.body;
    if (!data) {
        return (
            response.status(400).json({ message: "error" })
        );
    }

    try {
        const updated_product = await ClothingProduct.findOneAndUpdate(
            { id: product_id },
            { $set: data },
            { returnDocument: 'after' }
        );

        if (!updated_product) {
            return (
                response.status(404).json({ message: `Product ${product_id} not found` })
            );
        }
        response.status(200).json(updated_product);
    } catch (error) {
        console.error(error);
        response.status(500).json({ message: "Failed updating the product" });
    }
});

/** DELETE **/
app.delete("/data/:id", async (request, response) => {
    const product_id = Number(request.params.id);

    if (!Number.isInteger(product_id)) {
        return (
            response.status(400).json({ message: "ID must be an integer" })
        );
    }

    try {
        const deleted_product = await ClothingProduct.findOneAndDelete({ id: product_id });
        if (!deleted_product) {
            return (
                response.status(404).json({ message: `Product ${product_id} not found` })
            );
        }
        response.status(200).json({
            message: `Product ${product_id} has been deleted`,
            item: deleted_product
        });
    } catch (error) {
        console.error(error);
        response.status(500).json({ message: "Failed deleting the product" });
    }
});

async function start() {
    const URI = process.env.MONGO_URI;
    if (!URI) {
        console.error("No MongoDB URI was found");
        process.exit(1);
    }

    mongoose.set("bufferCommands", false);

    try {
        await mongoose.connect(URI);
        console.log("Connected to MongoDB");

        const port = Number(process.env.PORT) || 3000;
        app.listen(port, () => console.log(`API listening on http://localhost:${port}`));
    } catch (error) {
        console.error("Failed connecting to MongoDB", error);
        process.exit(1);
    }

    console.log("Database:", mongoose.connection.name);
    console.log("Collection:", ClothingProduct.collection.name);
}



start();