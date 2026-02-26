import bcrypt from 'bcryptjs';
import { User } from './models/User';

export async function seedAdmin(): Promise<void> {
  const count = await User.count();
  if (count > 0) return;
  const hash = await bcrypt.hash('admin', 10);
  await User.create({ login: 'admin', passwordHash: hash, role: 'ADMIN' });
}
