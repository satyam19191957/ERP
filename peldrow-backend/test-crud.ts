import "dotenv/config";
import { PrismaClient } from "./src/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { Pool } from "pg";

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

const prisma = new PrismaClient({
  adapter: new PrismaPg(pool),
});

async function main() {
  await prisma.$executeRawUnsafe(`
    CREATE TEMP TABLE crud_test (
      id SERIAL PRIMARY KEY,
      name VARCHAR(100)
    )
  `);

  console.log("1. CREATE TABLE: Success");

  const created = await prisma.$queryRaw`
    INSERT INTO crud_test (name)
    VALUES ('Peldrow Test Customer')
    RETURNING *
  `;
  console.log("2. INSERT:", created);

  const records = await prisma.$queryRaw`
    SELECT * FROM crud_test
  `;
  console.log("3. READ:", records);

  const updated = await prisma.$queryRaw`
    UPDATE crud_test
    SET name = 'Updated Test Customer'
    WHERE id = 1
    RETURNING *
  `;
  console.log("4. UPDATE:", updated);

  const deleted = await prisma.$queryRaw`
    DELETE FROM crud_test
    WHERE id = 1
    RETURNING *
  `;
  console.log("5. DELETE:", deleted);
}

main()
  .catch(console.error)
  .finally(async () => {
    await prisma.$disconnect();
    await pool.end();
  });
