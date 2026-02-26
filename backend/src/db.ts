import { Sequelize } from 'sequelize';
import { config } from './config';

export const sequelize = new Sequelize({
  dialect: 'postgres',
  host: config.db.host,
  port: config.db.port,
  database: config.db.name,
  username: config.db.user,
  password: config.db.password,
  logging: false,
});

export async function initDb(): Promise<void> {
  await sequelize.authenticate();
  const { User } = await import('./models/User');
  const { Template } = await import('./models/Template');
  await User.sync({ alter: true });
  await Template.sync({ alter: true });
}
