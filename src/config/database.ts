import { PrismaClient } from '@prisma/client';
import logger from './logger';

const prisma = new PrismaClient({
  log: [
    { level: 'query', emit: 'event' },
    { level: 'error', emit: 'event' },
    { level: 'warn', emit: 'event' },
  ],
});

prisma.$on('query' as never, (e: any) => {
  if (process.env.NODE_ENV === 'development') {
    logger.debug('Query', { query: e.query, params: e.params, duration: `${e.duration}ms` });
  }
});

prisma.$on('error' as never, (e: any) => {
  logger.error('Prisma Error', e);
});

prisma.$on('warn' as never, (e: any) => {
  logger.warn('Prisma Warning', e);
});

export default prisma;

