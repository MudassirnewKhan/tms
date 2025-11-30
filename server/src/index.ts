import express from 'express';
import cors from 'cors';
import authRoutes from './auth';
import taskRoutes from './tasks';

const app = express();
app.use(cors({ origin: 'http://localhost:3000' })); // Allow Next.js to connect
app.use(express.json());

app.use('/auth', authRoutes);
app.use('/tasks', taskRoutes);

app.listen(5000, () => console.log('✅ Server running on http://localhost:5000'));