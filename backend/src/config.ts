import path from 'path';

export const config = {
  port: parseInt(process.env.PORT || '8080', 10),
  jwtSecret: process.env.JWT_SECRET || 'change-in-production',
  jwtExpires: process.env.JWT_EXPIRES || '7d',
  db: {
    host: process.env.PG_HOST || 'localhost',
    port: parseInt(process.env.PG_PORT || '5432', 10),
    name: process.env.PG_DATABASE || 'docgen',
    user: process.env.PG_USER || 'docgen',
    password: process.env.PG_PASSWORD || 'docgen',
  },
  redis: {
    host: process.env.REDIS_HOST || 'localhost',
    port: parseInt(process.env.REDIS_PORT || '6379', 10),
    password: process.env.REDIS_PASSWORD || undefined,
  },
  staticDir: path.join(__dirname, '..', 'public'),
};
