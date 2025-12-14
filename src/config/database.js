import mongoose from "mongoose";
import dotenv from "dotenv";
dotenv.config();

const MONGO_URI = process.env.MONGO_URI || "mongodb://localhost:27017/deliverydb";

export const connectDB = async () => {
    try {
        await mongoose.connect(MONGO_URI);
        console.log("=====================================");
        console.log("✅ MongoDB Conectado con éxito");
        console.log(`📍 Base de datos: ${mongoose.connection.name}`);
        console.log("=====================================");
    } catch (error) {
        console.error("❌ Error de conexión a MongoDB:");
        throw error;
    }
};
