import { Router, Request, Response } from 'express';
import { generateMongoQuery } from './llm';
import { getDb } from './database';

const router = Router();

// Ruta POST para consultas desde aplicaciones
router.post('/query', async (req: Request, res: Response) => {
  const { question } = req.body;
});

// Ruta GET para consultas desde el navegador
router.get('/query', async (req: Request, res: Response) => {
  const question = req.query.question as string;

  if (!question) {
    return res.status(400).json({ error: 'La pregunta es obligatoria.' });
  }

  try {
    console.log('Procesando pregunta:', question);
    // 1. Generar la consulta de MongoDB a partir de la pregunta
    const mongoQuery = await generateMongoQuery(question);
    console.log('Consulta generada:', mongoQuery);

    // 2. Ejecutar la consulta en la base de datos
    const db = await getDb();
    const collection = db.collection(mongoQuery.collection);

    const results = await collection
      .find(mongoQuery.filter)
      .project(mongoQuery.projection)
      .limit(mongoQuery.limit || 0)
      .toArray();

    // 3. Devolver los resultados
    res.json({
      query: mongoQuery,
      results
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Error al procesar la consulta.' });
  }
});

export default router;
