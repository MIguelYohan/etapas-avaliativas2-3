import 'dotenv/config';
import mongoose from "mongoose";

export async function connectDatabase() {
    try {
        await mongoose.connect(process.env.MONGO_URI);
    }
    catch(e) {
        console.log("Erro ao conectar com o banco de dados:", e);
        process.exit(1);
    }
}