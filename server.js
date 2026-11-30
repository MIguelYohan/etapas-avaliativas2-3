import 'dotenv/config';
import express from 'express';
import { connectDatabase } from './src/config/database.js';

const app = express();
const PORT = process.env.PORT || 3030;

async function startServer() {
    await connectDatabase();

    app.listen(PORT, () => {
    console.log(`BackEnd da aplicação rodando em http://localhost:${PORT}`);

    });
}

startServer();