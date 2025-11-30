import { Router } from 'express';
import { PrismaClient } from '@prisma/client';
import { authenticateToken, AuthRequest } from './middleware'; // Ensure path is correct

const router = Router();
const prisma = new PrismaClient();

// 1. GET TASKS (With Pagination, Search, & Filter)
router.get('/', authenticateToken, async (req: AuthRequest, res) => {
  try {
    const { page = 1, limit = 5, search, status } = req.query;
    const userId = req.user!.userId;

    // Build the filters dynamically
    const where: any = { userId };

    // Filter by Status (TODO / DONE)
    if (status) {
      where.status = String(status);
    }

    // Search by Title (Case Insensitive)
    if (search) {
      where.title = { 
        contains: String(search),
        mode: 'insensitive' // Critical for Postgres/Neon
      };
    }

    const [tasks, total] = await Promise.all([
      prisma.task.findMany({
        where,
        skip: (Number(page) - 1) * Number(limit),
        take: Number(limit),
        orderBy: { createdAt: 'desc' }, // Newest first
      }),
      prisma.task.count({ where }),
    ]);

    res.json({
      data: tasks,
      pagination: {
        total,
        page: Number(page),
        totalPages: Math.ceil(total / Number(limit)),
      },
    });
  } catch (error) {
    res.status(500).json({ error: 'Error fetching tasks' });
  }
});

// 2. CREATE TASK
router.post('/', authenticateToken, async (req: AuthRequest, res) => {
  try {
    const { title } = req.body;
    if (!title) return res.status(400).json({ error: 'Title is required' });

    const task = await prisma.task.create({
      data: { 
        title, 
        userId: req.user!.userId 
      }
    });
    res.status(201).json(task);
  } catch (error) {
    res.status(400).json({ error: 'Failed to create task' });
  }
});

// 3. UPDATE TASK (Edit Title or Toggle Status) - NEW!
router.patch('/:id', authenticateToken, async (req: AuthRequest, res) => {
  try {
    const { id } = req.params;
    const { title, status } = req.body;
    const userId = req.user!.userId;

    // Security Check: Ensure the task belongs to the user
    const existingTask = await prisma.task.findFirst({
      where: { id, userId }
    });

    if (!existingTask) {
      return res.status(404).json({ error: 'Task not found' });
    }

    // Perform Update
    const updatedTask = await prisma.task.update({
      where: { id },
      data: { 
        ...(title && { title }),   // Only update title if sent
        ...(status && { status })  // Only update status if sent
      }
    });

    res.json(updatedTask);
  } catch (error) {
    res.status(500).json({ error: 'Failed to update task' });
  }
});

// 4. DELETE TASK
router.delete('/:id', authenticateToken, async (req: AuthRequest, res) => {
  try {
    const { id } = req.params;
    const userId = req.user!.userId;

    // Use deleteMany to ensure we only delete if it belongs to user
    const result = await prisma.task.deleteMany({
      where: { id, userId }
    });

    if (result.count === 0) {
      return res.status(404).json({ error: 'Task not found' });
    }

    res.json({ message: 'Deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete task' });
  }
});

export default router;