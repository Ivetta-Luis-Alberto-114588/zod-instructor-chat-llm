import { MongoClient, Db } from 'mongodb';

let db: Db;

async function connectToDatabase() {
  if (db) return db;

  const mongoUri = process.env.MONGODB_URI;
  if (!mongoUri) {
    throw new Error('La variable de entorno MONGODB_URI no está definida.');
  }

  const client = new MongoClient(mongoUri);
  await client.connect();
  console.log('Conectado a MongoDB.');

  db = client.db();
  await seedDatabase(db);
  return db;
}

async function getDb() {
  if (!db) {
    return await connectToDatabase();
  }
  return db;
}

async function seedDatabase(db: Db) {
  // Sembrar usuarios
  const usersCollection = db.collection('users');
  const userCount = await usersCollection.countDocuments();
  if (userCount === 0) {
    // Crear índices
    await usersCollection.createIndex({ country: 1 });

    await usersCollection.insertMany([
      { name: 'Alice', email: 'alice@example.com', country: 'USA', registrationYear: 2021 },
      { name: 'Bob', email: 'bob@example.com', country: 'Canada', registrationYear: 2022 },
      { name: 'Charlie', email: 'charlie@example.com', country: 'USA', registrationYear: 2021 },
      { name: 'Diana', email: 'diana@example.com', country: 'Mexico', registrationYear: 2023 },
      { name: 'Elena', email: 'elena@example.com', country: 'España', registrationYear: 2023 },
    ]);
    console.log('Colección de usuarios sembrada.');
  }

  // Sembrar productos
  const productsCollection = db.collection('products');
  const productCount = await productsCollection.countDocuments();
  if (productCount === 0) {
    await productsCollection.insertMany([
      { name: 'Laptop', category: 'Electronics', price: 1200, stock: 50 },
      { name: 'Smartphone', category: 'Electronics', price: 800, stock: 120 },
      { name: 'Book', category: 'Books', price: 25, stock: 300 },
      { name: 'Chair', category: 'Furniture', price: 150, stock: 80 },
    ]);
    console.log('Colección de productos sembrada.');
  }
}

export { getDb };
