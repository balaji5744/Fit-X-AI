import { PrismaClient } from '@prisma/client';
import { config } from '../config/env.config.js';

let prisma;

try {
  prisma = new PrismaClient();
} catch (error) {
  console.warn('⚠️ Warning: PrismaClient initialization deferred:', error.message);
  prisma = null;
}

export const checkDatabaseConnection = async () => {
  if (!prisma) return false;
  try {
    await prisma.$queryRaw`SELECT 1`;
    return true;
  } catch (error) {
    return false;
  }
};

export default prisma;
