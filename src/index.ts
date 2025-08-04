import dotenv from 'dotenv';
dotenv.config(); // Cargar variables de entorno antes que nada

import express from 'express';
import cors from 'cors';
import { getDb } from './database';
import queryRoutes from './query.routes';

dotenv.config();

const app = express();
const port = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

app.use('/api', queryRoutes);

app.get('/', (req, res) => {
  res.send('Servidor de API para consultas en lenguaje natural a MongoDB');
});

async function startServer() {
  try {
    await getDb(); // Asegurarse de que la conexión a la BD está lista
    app.listen(port, () => {
      console.log(`Servidor escuchando en http://localhost:${port}`);
    });
  } catch (error) {
    console.error('No se pudo iniciar el servidor:', error);
    process.exit(1);
  }
}

startServer();
