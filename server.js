import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { connectDatabase } from './src/config/database.js';
import pacienteRoutes from './src/routes/paciente.routes.js';
import medicoRoutes from './src/routes/medico.routes.js';
import consultaRoutes from './src/routes/consulta.routes.js';

const app = express();
const PORT = process.env.PORT || 3030;

app.use(cors());
app.use(express.json());
app.use('/pacientes', pacienteRoutes);
app.use('/medicos', medicoRoutes);
app.use('/consultas', consultaRoutes);

async function startServer() {
    await connectDatabase();

    app.listen(PORT, () => {
    console.log(`BackEnd da aplicação rodando em http://localhost:${PORT}`);

    });
}

startServer();