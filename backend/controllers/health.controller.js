import { checkDatabaseConnection } from '../database/prisma.js';

export const getHealth = async (req, res, next) => {
  try {
    const isDbConnected = await checkDatabaseConnection();

    res.status(200).json({
      status: 'ok',
      database: isDbConnected ? 'connected' : 'disconnected',
      timestamp: new Date().toISOString(),
      service: 'FitAI Pro Backend API v1'
    });
  } catch (error) {
    next(error);
  }
};
