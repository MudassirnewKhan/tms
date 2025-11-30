import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { PrismaClient } from '@prisma/client';
const router = Router();
const prisma = new PrismaClient();

router.post('/register', async (req, res) => {
  const { email, password } = req.body;
  const hashedPassword = await bcrypt.hash(password, 10);
  try {
    const user = await prisma.user.create({ data: { email, password: hashedPassword } });
    res.status(201).json({ userId: user.id });
  } catch { res.status(400).json({ error: 'User exists' }); }
});

router.post('/login', async (req, res) => {
  const { email, password } = req.body;
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user || !(await bcrypt.compare(password, user.password))) return res.status(401).send('Invalid');

  const accessToken = jwt.sign({ userId: user.id }, 'secret-key', { expiresIn: '15m' });
  const refreshToken = jwt.sign({ userId: user.id }, 'refresh-secret', { expiresIn: '7d' });
  res.json({ accessToken, refreshToken });
});

export default router;