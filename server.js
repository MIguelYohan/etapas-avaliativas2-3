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

app.use(async (req, res, next) => {
  try {
    await connectDatabase();
    next();
  } catch (err) {
    console.log('Erro ao conectar com o banco de dados:', err);
    res.status(500).json({
      status: 'error',
      message: 'Erro ao conectar com o banco de dados',
    });
  }
});

// Public Vercel /api prefix and direct local routes
app.use(['/api/pacientes', '/pacientes'], pacienteRoutes);
app.use(['/api/medicos', '/medicos'], medicoRoutes);
app.use(['/api/consultas', '/consultas'], consultaRoutes);

if (!process.env.VERCEL) {
  connectDatabase()
    .then(() => {
      app.listen(PORT, () => {
        console.log(`BackEnd da aplicação rodando em http://localhost:${PORT}`);
      });
    })
    .catch((err) => {
      console.log('Erro ao conectar com o banco de dados:', err);
      process.exit(1);
    });
}

export default app;
