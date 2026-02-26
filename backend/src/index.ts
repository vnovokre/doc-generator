import 'dotenv/config';
import express from 'express';
import path from 'path';
import cors from 'cors';
import { config } from './config';
import { initDb } from './db';
import { seedAdmin } from './seed';
import authRoutes from './routes/auth';
import usersRoutes from './routes/users';
import templatesRoutes from './routes/templates';

async function main(): Promise<void> {
  await initDb();
  await seedAdmin();

  const app = express();
  app.use(cors({ origin: true, credentials: true }));
  app.use(express.json({ limit: '10mb' }));

  app.use('/api/auth', authRoutes);
  app.use('/api/users', usersRoutes);
  app.use('/api/templates', templatesRoutes);

  const staticDir = config.staticDir;
  app.use(express.static(staticDir));
  app.get('*', (_req, res) => {
    res.sendFile(path.join(staticDir, 'index.html'));
  });

  app.listen(config.port, '0.0.0.0', () => {
    console.log(`Server on port ${config.port}`);
  });
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
