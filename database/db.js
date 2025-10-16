import pkg from "pg";
const { Client } = pkg;

const database = new Client({
  connectionString: process.env.DATABASE_URL || undefined,
  user: process.env.PGUSER || "postgres",
  host: process.env.PGHOST || "localhost",
  database: process.env.PGDATABASE || "mern_ecommerce_store",
  password: process.env.PGPASSWORD || "12345678",
  port: process.env.PGPORT || 5432,
});

try {
  await database.connect();
  console.log("Connected to the database successfully");
} catch (error) {
  console.error("Database connection failed:", error);
  console.error("Please create a PostgreSQL database using the Replit Database tool");
  process.exit(1);
}

export default database;
