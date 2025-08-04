# Consultas en Lenguaje Natural con Gemini AI y MongoDB

Este proyecto implementa una API que permite realizar consultas a MongoDB utilizando lenguaje natural, aprovechando la potencia de Gemini AI para traducir las preguntas del usuario en consultas MongoDB estructuradas.

## Arquitectura del Sistema

```mermaid
flowchart LR
    User[Usuario] --> |"Query en lenguaje natural"| API["API (Express)"]
    API --> Router["query.routes.ts"]
    Router --> LLM["llm.ts\n(Gemini AI)"]
    Router --> DB["database.ts\n(MongoDB)"]
    LLM --> |"Genera consulta MongoDB"| Router
    DB --> |"Schema & Conexión"| Router
    Router --> |"Respuesta estructurada"| API
    API --> |"JSON"| User

    subgraph "Librería Instructor"
        LLM --> Instructor["Instructor.js"]
        Instructor --> |"Validación con Zod"| Schema["Schema Zod"]
        Schema --> |"Estructura JSON válida"| LLM
    end

    subgraph "Base de datos"
        DB --> MongoDB[("MongoDB Atlas")]
        MongoDB --> |"Datos"| DB
    end
```

## Componentes Principales

### 1. API y Enrutamiento (`index.ts` y `query.routes.ts`)
- Express.js para crear el servidor API
- Manejo de rutas y endpoints para procesar consultas
- Middleware para validación y procesamiento de peticiones

### 2. Procesamiento de Lenguaje Natural (`llm.ts`)
- Integración con Gemini AI para procesar lenguaje natural
- Uso de la librería Instructor.js para estructurar las respuestas
- Generación de consultas MongoDB basadas en el input del usuario

### 3. Gestión de Base de Datos (`database.ts`)
- Conexión y configuración con MongoDB Atlas
- Esquemas y modelos de datos
- Ejecución de consultas y manejo de resultados

## Estructura de la Base de Datos

### Colección: users
```typescript
interface User {
    name: string;           // Nombre del usuario
    email: string;          // Email (único)
    country: string;        // País (indexado)
    registrationYear: number; // Año de registro
}

// Índices
{
    "email": 1,      // único
    "country": 1     // para búsquedas frecuentes por país
}
```

Ejemplo de documento:
```json
{
    "_id": ObjectId("..."),
    "name": "Elena García",
    "email": "elena@example.com",
    "country": "España",
    "registrationYear": 2023
}
```

### Datos de Ejemplo
La base de datos viene pre-cargada con datos de muestra que incluyen:
- Usuarios de diferentes países
- Diferentes años de registro
- Variedad de nombres para probar ordenamiento
- Emails únicos para cada usuario

### Consultas Comunes por Colección

#### Users
1. Filtrar por país
```mongodb
db.users.find({ country: "España" })
```

2. Buscar por año de registro
```mongodb
db.users.find({ registrationYear: 2023 })
```

3. Ordenar por nombre
```mongodb
db.users.find().sort({ name: 1 })
```

4. Combinar filtros y ordenamiento
```mongodb
db.users.find({ 
    country: "España", 
    registrationYear: 2023 
}).sort({ name: 1 })
```

### Consideraciones sobre los Datos
- Los nombres de países están en español
- Los años de registro son números enteros
- Los emails son únicos y válidos
- Todos los campos son requeridos

## Tecnologías Clave

### MongoDB
- Base de datos NoSQL para almacenamiento flexible de datos
- Consultas dinámicas basadas en las preguntas del usuario
- Indexación para optimizar las búsquedas

### Gemini AI
- Modelo de lenguaje avanzado de Google
- Procesamiento de lenguaje natural
- Generación de consultas MongoDB estructuradas

### Instructor.js y Zod
- **Instructor.js**: Librería para estructurar las salidas del LLM
- **Zod**: Sistema de validación de tipos en tiempo de ejecución
- Garantiza la generación de consultas MongoDB válidas

#### Ejemplo de Uso de Instructor.js y Zod

```typescript
// Definición del schema con Zod
const MongoQuerySchema = z.object({
  collection: z.string(),
  filter: z.record(z.any()),
  sort: z.record(z.number()).optional(),
  limit: z.number().optional()
});

// Uso con Instructor.js
const generateMongoQuery = instructor.structuredOutputs({
  schema: MongoQuerySchema,
  async execute(prompt: string) {
    // La respuesta del LLM se validará contra el schema
    return {
      collection: "users",
      filter: { country: "España", registrationYear: 2023 },
      sort: { name: 1 },
      limit: 10
    };
  }
});

// Ejemplo de uso
const query = await generateMongoQuery(
  "encuentra los 10 primeros usuarios de España registrados en 2023 ordenados por nombre"
);
// query será un objeto tipado y validado:
// {
//   collection: "users",
//   filter: { country: "España", registrationYear: 2023 },
//   sort: { name: 1 },
//   limit: 10
// }
```

En este ejemplo:
1. Definimos un schema con Zod que describe la estructura exacta de una consulta MongoDB
2. Instructor.js usa este schema para validar la salida del LLM
3. TypeScript proporciona autocompletado y verificación de tipos
4. Si el LLM genera una estructura inválida, se lanzará un error

## Por Qué Estas Tecnologías

### MongoDB
- Flexibilidad en el esquema de datos
- Consultas potentes y expresivas
- Escalabilidad horizontal
- Soporte nativo para JSON

### Instructor.js
- Estructura las salidas del LLM
- Reduce errores en la generación de consultas
- Mejora la confiabilidad del sistema
- Integración perfecta con TypeScript

### Zod
- Validación de tipos en tiempo de ejecución
- Garantiza la integridad de los datos
- Reduce errores en producción
- Excelente integración con TypeScript

## Flujo de Datos

1. El usuario envía una consulta en lenguaje natural
2. La API recibe la consulta y la envía al módulo LLM
3. Gemini AI procesa la consulta y genera una estructura de consulta MongoDB
4. Instructor.js y Zod validan y estructuran la salida
5. La consulta se ejecuta en MongoDB
6. Los resultados se procesan y devuelven al usuario

## Configuración y Uso

1. Clonar el repositorio
2. Instalar dependencias:
```bash
npm install
```

3. Configurar variables de entorno:
```env
MONGODB_URI=tu_uri_de_mongodb
GOOGLE_API_KEY=tu_api_key_de_google
```

4. Ejecutar el proyecto:
```bash
npm run dev
```

## Endpoints de la API

### 1. Realizar Consulta en Lenguaje Natural
```http
POST /api/query
Content-Type: application/json
```

#### Parámetros del Body
```typescript
{
    "query": string  // La consulta en lenguaje natural
}
```

#### Ejemplos de Uso

1. **Búsqueda simple de usuarios**
```bash
curl -X POST http://localhost:3000/api/query \
-H "Content-Type: application/json" \
-d '{"query": "encuentra usuarios de España registrados en 2023"}'
```

2. **Búsqueda con ordenamiento**
```bash
curl -X POST http://localhost:3000/api/query \
-H "Content-Type: application/json" \
-d '{"query": "muestra los usuarios de España ordenados por nombre"}'
```

3. **Búsqueda con límite**
```bash
curl -X POST http://localhost:3000/api/query \
-H "Content-Type: application/json" \
-d '{"query": "encuentra los 5 primeros usuarios de España"}'
```

4. **Búsqueda con múltiples condiciones**
```bash
curl -X POST http://localhost:3000/api/query \
-H "Content-Type: application/json" \
-d '{"query": "busca usuarios de España registrados en 2023 ordenados por nombre que empiecen por A"}'
```

#### Respuesta Exitosa
```json
{
    "success": true,
    "data": [
        {
            "name": "Ana García",
            "email": "ana@example.com",
            "country": "España",
            "registrationYear": 2023
        },
        // ... más resultados
    ],
    "query": {
        "collection": "users",
        "filter": {
            "country": "España",
            "registrationYear": 2023
        },
        "sort": {
            "name": 1
        }
    }
}
```

#### Respuesta de Error
```json
{
    "success": false,
    "error": "No se pudo generar una consulta válida para la base de datos",
    "details": "Error específico del problema"
}
```

### 2. Verificar Estado del Servicio
```http
GET /api/health
```

#### Respuesta
```json
{
    "status": "ok",
    "services": {
        "database": "connected",
        "llm": "available"
    }
}
```

### Ejemplos de Consultas Soportadas

El sistema puede entender y procesar varios tipos de consultas en lenguaje natural, como:

1. **Filtros simples**
   - "encuentra usuarios de España"
   - "muestra usuarios registrados en 2023"

2. **Múltiples filtros**
   - "busca usuarios de España registrados en 2023"
   - "encuentra usuarios de España que tengan email verificado"

3. **Ordenamiento**
   - "muestra usuarios ordenados por nombre"
   - "lista usuarios de España ordenados por fecha de registro descendente"

4. **Límites**
   - "muestra los primeros 5 usuarios"
   - "encuentra los 10 usuarios más recientes de España"

5. **Combinaciones complejas**
   - "encuentra los 5 primeros usuarios de España registrados en 2023 ordenados por nombre"
   - "busca usuarios que empiecen por A, ordenados por email y limita a 10 resultados"

### 2. Ejemplo de Flujo Completo

```typescript
// 1. El usuario hace una pregunta en lenguaje natural
const userQuery = "encuentra los usuarios de España que se registraron en 2023 y ordénalos por nombre";

// 2. La pregunta se procesa con Gemini AI y se estructura con Instructor.js
const queryStructure = await llm.generateMongoQuery(userQuery);
// Resultado:
// {
//   collection: "users",
//   filter: {
//     country: "España",
//     registrationYear: 2023
//   },
//   sort: {
//     name: 1
//   }
// }

// 3. Zod valida la estructura antes de ejecutar la consulta
const validatedQuery = MongoQuerySchema.parse(queryStructure);

// 4. Se ejecuta la consulta en MongoDB
const results = await db.collection(validatedQuery.collection)
  .find(validatedQuery.filter)
  .sort(validatedQuery.sort)
  .toArray();

// 5. Se devuelven los resultados
// [
//   { name: "Ana", country: "España", registrationYear: 2023 },
//   { name: "Carlos", country: "España", registrationYear: 2023 },
//   { name: "Elena", country: "España", registrationYear: 2023 }
// ]
```

Este ejemplo muestra:
1. Cómo una pregunta en lenguaje natural se convierte en una consulta estructurada
2. El papel de Instructor.js en la generación de la estructura
3. La validación con Zod para garantizar la integridad
4. La ejecución de la consulta en MongoDB
5. El formato de los resultados

## Ventajas del Sistema

1. **Facilidad de Uso**: Consultas en lenguaje natural en lugar de sintaxis MongoDB
2. **Flexibilidad**: Adaptable a diferentes tipos de consultas y datos
3. **Confiabilidad**: Validación robusta con Zod
4. **Mantenibilidad**: Código TypeScript bien estructurado
5. **Escalabilidad**: Arquitectura modular y extensible

## Contribuciones

Las contribuciones son bienvenidas. Por favor, abre un issue para discutir cambios mayores antes de crear un PR.
