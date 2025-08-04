import { GoogleGenerativeAI } from '@google/generative-ai';
import instructor from '@instructor-ai/instructor';
import { z } from 'zod';

// 1. Definir el esquema de Zod para la consulta de MongoDB
const MongoQuerySchema = z.object({
  collection: z.enum(['users', 'products']).describe('La colección en la que se debe realizar la consulta'),
  filter: z.record(z.any()).describe('El filtro de la consulta de MongoDB. Ejemplo: { country: "USA" }'),
  projection: z.record(z.any()).optional().describe('Los campos a incluir o excluir'),
  limit: z.number().optional().describe('El número máximo de documentos a devolver'),
});

// 2. Configurar el cliente de Gemini "parcheado" con Instructor

if (!process.env.GEMINI_API_KEY) {
  throw new Error('La variable de entorno GEMINI_API_KEY no está definida');
}

console.log('API Key length:', process.env.GEMINI_API_KEY?.length);
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
console.log('Inicializando modelo Gemini...');
const geminiModel = genAI.getGenerativeModel({
  model: "gemini-2.0-flash",
  generationConfig: {
    temperature: 0.1, // Más determinístico
    topP: 0.1,
    topK: 16,
  }
});
console.log('Modelo Gemini inicializado');

// Wrapper para adaptar Gemini a la interfaz esperada por Instructor
// Adaptador para hacer que Gemini se comporte como OpenAI
const geminiWrapper = {
  type: 'openai' as const,
  chat: {
    completions: {
      async create({ messages }: any) {
        try {
          // Gemini solo acepta un mensaje, así que concatenamos todo en uno
          const content = messages.map((msg: { content: string }) => msg.content).join('\n\n');
          const contents = [{
            role: 'user',
            parts: [{ text: content }]
          }];

          const result = await geminiModel.generateContent({
            contents,
            generationConfig: {
              temperature: 0.3,
            }
          });

          const response = await result.response;
          const text = response?.candidates?.[0]?.content?.parts?.[0]?.text;

          if (!text) {
            throw new Error('No se pudo obtener una respuesta válida de Gemini');
          }

          return {
            choices: [{
              message: {
                role: 'assistant',
                content: text
              }
            }]
          };
        } catch (error) {
          console.error('Error en Gemini:', error);
          throw error;
        }
      }
    }
  }
};

const client = instructor({
  client: geminiWrapper,
  mode: 'JSON' as const, // Usar modo JSON con type assertion
});

// 3. Función para generar la consulta
export async function generateMongoQuery(question: string) {
  const systemPrompt = `Eres un experto en MongoDB. Tu tarea es convertir una pregunta en lenguaje natural en una consulta de MongoDB válida, siguiendo el esquema proporcionado. Las colecciones disponibles son 'users' y 'products'.`;

  try {
    console.log('Generando consulta para:', question);

    // Combinar todo en un solo mensaje del sistema
    const fullSystemPrompt = `${systemPrompt}

Formato de respuesta requerido:
{
  "collection": "users" o "products",
  "filter": objeto con los filtros de MongoDB,
  "projection": (opcional) campos a incluir/excluir,
  "limit": (opcional) número máximo de resultados
}

Pregunta: ${question}`;

    console.log('Enviando prompt a Gemini...');
    const response = await (client.chat as any).completions.create({
      messages: [
        { role: 'user', content: fullSystemPrompt }
      ],
      response_model: { schema: MongoQuerySchema, name: 'MongoQuery' }
    });
    return response;
  } catch (error) {
    console.error('Error al generar la consulta de MongoDB:', error);
    throw new Error('No se pudo generar la consulta a partir de la pregunta.');
  }
}
