import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';

import connectDB from './src/config/database.js';
import projectRoutes from './src/routes/projects.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// Só o site pode ler a API pelo navegador. CORS_ORIGIN aceita várias origens separadas por vírgula.
const DEFAULT_ORIGINS = 'http://localhost:5173,https://bruno-costa95.github.io';
const allowedOrigins = (process.env.CORS_ORIGIN || DEFAULT_ORIGINS)
  .split(',')
  .map((origin) => origin.trim());

app.disable('x-powered-by');
app.use(cors({ origin: allowedOrigins, methods: ['GET'] }));

// Rotas da API
app.use('/api/projects', projectRoutes);

// Só aceita requisições depois de conectar; connectDB encerra o processo se a conexão falhar.
await connectDB();

app.listen(PORT, () => {
  console.log(`Servidor rodando na porta ${PORT}`);
});
