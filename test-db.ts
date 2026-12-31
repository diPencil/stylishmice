import "dotenv/config";
import { PrismaClient } from '@prisma/client';
import { PrismaMariaDb } from '@prisma/adapter-mariadb';

const adapter = new PrismaMariaDb({
  host: '127.0.0.1',
  port: 3306,
  user: 'root',
  password: '',
  database: 'stylishmice',
});

const prisma = new PrismaClient({ adapter });

async function main() {
  try {
    const result = await prisma.$queryRaw`SELECT 1 AS ok`;
    console.log('SUCCESS:', result);
  } catch (error) {
    console.dir(error, { depth: null });
    process.exitCode = 1;
  } finally {
    await prisma.$disconnect();
  }
}

main();