import { Router, Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { config } from '../config';
import { User } from '../models/User';
import { auth, AuthRequest, JwtPayload } from '../middleware/auth';

const router = Router();

router.post('/login', async (req: Request, res: Response): Promise<void> => {
  const { login, password } = req.body as { login?: string; password?: string };
  if (!login || !password) {
    res.status(400).json({ error: 'login and password required' });
    return;
  }
  const user = await User.findOne({ where: { login } });
  if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
    res.status(401).json({ error: 'Invalid credentials' });
    return;
  }
  const payload: JwtPayload = { userId: user.id, login: user.login, role: user.role };
  const token = jwt.sign(
    payload,
    config.jwtSecret,
    { expiresIn: config.jwtExpires } as jwt.SignOptions
  );
  res.json({ token, user: { id: user.id, login: user.login, role: user.role } });
});

router.get('/me', auth, (req: AuthRequest, res: Response): void => {
  if (!req.payload) {
    res.status(401).json({ error: 'Unauthorized' });
    return;
  }
  res.json({ id: req.payload.userId, login: req.payload.login, role: req.payload.role });
});

export default router;
