import { Router, Response } from 'express';
import bcrypt from 'bcryptjs';
import { User } from '../models/User';
import { auth, requireRole, AuthRequest } from '../middleware/auth';
import { Role } from '../models/User';

const router = Router();
router.use(auth, requireRole('ADMIN'));

router.get('/', async (_req: AuthRequest, res: Response): Promise<void> => {
  const users = await User.findAll({
    attributes: ['id', 'login', 'role', 'createdAt'],
    order: [['id', 'ASC']],
  });
  res.json(users);
});

router.post('/', async (req: AuthRequest, res: Response): Promise<void> => {
  const { login, password, role } = req.body as { login?: string; password?: string; role?: Role };
  if (!login || !password) {
    res.status(400).json({ error: 'login and password required' });
    return;
  }
  const r = role === 'ADMIN' ? 'ADMIN' : 'USER';
  const existing = await User.findOne({ where: { login } });
  if (existing) {
    res.status(409).json({ error: 'Login already exists' });
    return;
  }
  const hash = await bcrypt.hash(password, 10);
  const user = await User.create({ login, passwordHash: hash, role: r });
  res.status(201).json({ id: user.id, login: user.login, role: user.role, createdAt: user.createdAt });
});

router.patch('/:id', async (req: AuthRequest, res: Response): Promise<void> => {
  const id = parseInt(req.params.id, 10);
  if (isNaN(id)) {
    res.status(400).json({ error: 'Invalid id' });
    return;
  }
  const user = await User.findByPk(id);
  if (!user) {
    res.status(404).json({ error: 'User not found' });
    return;
  }
  const { password, role } = req.body as { password?: string; role?: Role };
  if (password) user.passwordHash = await bcrypt.hash(password, 10);
  if (role === 'ADMIN' || role === 'USER') user.role = role;
  await user.save();
  res.json({ id: user.id, login: user.login, role: user.role });
});

router.delete('/:id', async (req: AuthRequest, res: Response): Promise<void> => {
  const id = parseInt(req.params.id, 10);
  if (isNaN(id)) {
    res.status(400).json({ error: 'Invalid id' });
    return;
  }
  const user = await User.findByPk(id);
  if (!user) {
    res.status(404).json({ error: 'User not found' });
    return;
  }
  await user.destroy();
  res.status(204).send();
});

export default router;
