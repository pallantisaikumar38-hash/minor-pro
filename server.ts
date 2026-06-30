import express, { Response } from 'express';
import path from 'path';
import cors from 'cors';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';
import { createServer as createViteServer } from 'vite';
import { db } from './server/db';
import { authenticateToken, requireAdmin, AuthenticatedRequest } from './server/middleware';

dotenv.config();

const app = express();
const PORT = 3000;
const JWT_SECRET = process.env.JWT_SECRET || 'stms_secret_key_123';

app.use(cors());
app.use(express.json({ limit: '10mb' }));

// Utility for signing JWT tokens
function generateToken(userId: string, email: string, isAdmin: boolean): string {
  return jwt.sign({ userId, email, isAdmin }, JWT_SECRET, { expiresIn: '7d' });
}

// ----------------===================================----------------
//                           AUTHENTICATION MODULE
// ----------------===================================----------------

// Student Registration
app.post('/api/auth/register', async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { name, email, password, department, year, phone, profileImage } = req.body;

    if (!name || !email || !password || !department || !year || !phone) {
      return res.status(400).json({ message: 'All required fields must be provided' });
    }

    const existingStudent = await db.students.findOne({ email: email.toLowerCase() });
    if (existingStudent) {
      return res.status(400).json({ message: 'A student with this email already exists' });
    }

    const passwordHash = await bcrypt.hash(password, 10);

    const student = await db.students.create({
      name,
      email: email.toLowerCase(),
      passwordHash,
      department,
      year,
      phone,
      profileImage: profileImage || '',
      isAdmin: false
    });

    const token = generateToken(student._id, student.email, !!student.isAdmin);

    const { passwordHash: _, ...studentWithoutPassword } = student;
    return res.status(201).json({
      message: 'Student registered successfully',
      token,
      student: studentWithoutPassword
    });
  } catch (err: any) {
    console.error('Registration error:', err);
    return res.status(500).json({ message: 'Internal server error during registration', error: err.message });
  }
});

// Student & Admin Login
app.post('/api/auth/login', async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required' });
    }

    const student = await db.students.findOne({ email: email.toLowerCase() });
    if (!student) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    const isMatch = await bcrypt.compare(password, student.passwordHash);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    const token = generateToken(student._id, student.email, !!student.isAdmin);

    const { passwordHash: _, ...studentWithoutPassword } = student;
    return res.status(200).json({
      message: 'Logged in successfully',
      token,
      student: studentWithoutPassword
    });
  } catch (err: any) {
    console.error('Login error:', err);
    return res.status(500).json({ message: 'Internal server error during login' });
  }
});

// ----------------===================================----------------
//                             TASK MANAGEMENT
// ------------------------------------------------===----------------

// GET /api/tasks (With Search, Filter, Sort)
app.get('/api/tasks', authenticateToken, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.user!.userId;
    const isAdmin = req.user!.isAdmin;

    // By default, students fetch only their own tasks.
    // If admin, they can optionally pass ?studentId=xxx or fetch all tasks
    const queryStudentId = req.query.studentId as string;
    const targetStudentId = isAdmin && queryStudentId ? queryStudentId : (isAdmin ? undefined : userId);

    const filter: any = {};
    if (targetStudentId) {
      filter.studentId = targetStudentId;
    }

    let tasks = await db.tasks.find(filter);

    // Apply client-side filters specified in query params
    const { status, priority, category, search, sortBy } = req.query;

    if (status) {
      tasks = tasks.filter(t => t.status === status);
    }
    if (priority) {
      tasks = tasks.filter(t => t.priority === priority);
    }
    if (category) {
      tasks = tasks.filter(t => t.category === category);
    }
    if (search) {
      const searchStr = (search as string).toLowerCase();
      tasks = tasks.filter(t => t.title.toLowerCase().includes(searchStr) || t.description.toLowerCase().includes(searchStr));
    }

    // Sort tasks
    if (sortBy === 'dueDate') {
      tasks.sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime());
    } else if (sortBy === 'createdAt') {
      tasks.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    } else if (sortBy === 'priority') {
      const priorityWeight = { High: 3, Medium: 2, Low: 1 };
      tasks.sort((a, b) => priorityWeight[b.priority] - priorityWeight[a.priority]);
    } else {
      // Default to sorting by due date ascending
      tasks.sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime());
    }

    return res.status(200).json(tasks);
  } catch (err: any) {
    console.error('Fetch tasks error:', err);
    return res.status(500).json({ message: 'Failed to fetch tasks' });
  }
});

// POST /api/tasks (Create Task)
app.post('/api/tasks', authenticateToken, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { title, description, priority, category, dueDate } = req.body;
    const userId = req.user!.userId;

    if (!title || !priority || !category || !dueDate) {
      return res.status(400).json({ message: 'Missing required task fields' });
    }

    const task = await db.tasks.create({
      studentId: userId,
      title,
      description: description || '',
      priority,
      category,
      dueDate,
      status: 'Pending'
    });

    return res.status(201).json(task);
  } catch (err: any) {
    console.error('Create task error:', err);
    return res.status(500).json({ message: 'Failed to create task' });
  }
});

// PUT /api/tasks/:id (Update Task / Mark completed)
app.put('/api/tasks/:id', authenticateToken, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const taskId = req.params.id;
    const userId = req.user!.userId;
    const isAdmin = req.user!.isAdmin;

    const task = await db.tasks.findById(taskId);
    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    // Verify task ownership unless user is Admin
    if (!isAdmin && task.studentId !== userId) {
      return res.status(403).json({ message: 'Unauthorized to update this task' });
    }

    const { title, description, priority, category, dueDate, status } = req.body;
    const updateFields: any = {};
    if (title !== undefined) updateFields.title = title;
    if (description !== undefined) updateFields.description = description;
    if (priority !== undefined) updateFields.priority = priority;
    if (category !== undefined) updateFields.category = category;
    if (dueDate !== undefined) updateFields.dueDate = dueDate;
    if (status !== undefined) updateFields.status = status;

    const updatedTask = await db.tasks.findByIdAndUpdate(taskId, updateFields);
    return res.status(200).json(updatedTask);
  } catch (err: any) {
    console.error('Update task error:', err);
    return res.status(500).json({ message: 'Failed to update task' });
  }
});

// DELETE /api/tasks/:id (Delete Task)
app.delete('/api/tasks/:id', authenticateToken, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const taskId = req.params.id;
    const userId = req.user!.userId;
    const isAdmin = req.user!.isAdmin;

    const task = await db.tasks.findById(taskId);
    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    // Verify ownership unless user is Admin
    if (!isAdmin && task.studentId !== userId) {
      return res.status(403).json({ message: 'Unauthorized to delete this task' });
    }

    const success = await db.tasks.findByIdAndDelete(taskId);
    if (success) {
      return res.status(200).json({ message: 'Task deleted successfully' });
    } else {
      return res.status(400).json({ message: 'Failed to delete task' });
    }
  } catch (err: any) {
    console.error('Delete task error:', err);
    return res.status(500).json({ message: 'Failed to delete task' });
  }
});

// ----------------===================================----------------
//                               PROFILE
// ------------------------------------------------===----------------

// GET /api/profile (Retrieve Profile)
app.get('/api/profile', authenticateToken, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.user!.userId;
    const student = await db.students.findById(userId);
    if (!student) {
      return res.status(404).json({ message: 'Profile not found' });
    }

    const { passwordHash: _, ...studentWithoutPassword } = student;
    return res.status(200).json(studentWithoutPassword);
  } catch (err: any) {
    console.error('Get profile error:', err);
    return res.status(500).json({ message: 'Failed to retrieve profile' });
  }
});

// PUT /api/profile (Update Profile)
app.put('/api/profile', authenticateToken, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.user!.userId;
    const { name, department, year, phone, profileImage } = req.body;

    const updateFields: any = {};
    if (name) updateFields.name = name;
    if (department) updateFields.department = department;
    if (year) updateFields.year = year;
    if (phone) updateFields.phone = phone;
    if (profileImage !== undefined) updateFields.profileImage = profileImage;

    const updatedStudent = await db.students.findByIdAndUpdate(userId, updateFields);
    if (!updatedStudent) {
      return res.status(404).json({ message: 'Profile not found' });
    }

    const { passwordHash: _, ...studentWithoutPassword } = updatedStudent;
    return res.status(200).json({
      message: 'Profile updated successfully',
      student: studentWithoutPassword
    });
  } catch (err: any) {
    console.error('Update profile error:', err);
    return res.status(500).json({ message: 'Failed to update profile' });
  }
});

// ----------------===================================----------------
//                            ADMIN MODULE APIs
// ------------------------------------------------===----------------

// GET /api/admin/students (View all students)
app.get('/api/admin/students', authenticateToken, requireAdmin, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const allStudents = await db.students.find();
    // Filter out credentials and admin users from simple student list
    const studentsOnly = allStudents
      .filter(s => !s.isAdmin)
      .map(({ passwordHash: _, ...s }) => s);

    return res.status(200).json(studentsOnly);
  } catch (err: any) {
    console.error('Admin view students error:', err);
    return res.status(500).json({ message: 'Failed to retrieve student registry' });
  }
});

// DELETE /api/admin/students/:id (Delete student and cascade delete tasks)
app.delete('/api/admin/students/:id', authenticateToken, requireAdmin, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const targetStudentId = req.params.id;
    const success = await db.students.findByIdAndDelete(targetStudentId);
    if (success) {
      return res.status(200).json({ message: 'Student and associated tasks successfully deleted' });
    } else {
      return res.status(404).json({ message: 'Student not found or deletion failed' });
    }
  } catch (err: any) {
    console.error('Admin delete student error:', err);
    return res.status(500).json({ message: 'Failed to delete student' });
  }
});

// GET /api/admin/tasks (View all tasks from all students)
app.get('/api/admin/tasks', authenticateToken, requireAdmin, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const allTasks = await db.tasks.find();
    const allStudents = await db.students.find();

    // Map tasks to include student information for rich tables
    const studentMap = new Map(allStudents.map(s => [s._id, s]));
    const tasksWithStudent = allTasks.map(task => {
      const student = studentMap.get(task.studentId);
      return {
        ...task,
        studentName: student ? student.name : 'Unknown Student',
        studentEmail: student ? student.email : 'N/A',
        studentDept: student ? student.department : 'N/A'
      };
    });

    return res.status(200).json(tasksWithStudent);
  } catch (err: any) {
    console.error('Admin fetch tasks error:', err);
    return res.status(500).json({ message: 'Failed to fetch global task registry' });
  }
});

// GET /api/admin/analytics (Aggregate dashboard statistics)
app.get('/api/admin/analytics', authenticateToken, requireAdmin, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const students = await db.students.find({ isAdmin: { $ne: true } as any }); // standard query doesn't evaluate $ne in memory wrapper easily, so lets do it cleanly:
    const actualStudents = students.filter(s => !s.isAdmin);
    const tasks = await db.tasks.find();

    const totalStudents = actualStudents.length;
    const totalTasks = tasks.length;
    const completedTasks = tasks.filter(t => t.status === 'Completed').length;
    const pendingTasks = tasks.filter(t => t.status === 'Pending').length;

    // Tasks by priority
    const priorityCounts = { High: 0, Medium: 0, Low: 0 };
    // Tasks by category
    const categoryCounts = { Assignment: 0, Project: 0, Exam: 0, Personal: 0 };

    tasks.forEach(t => {
      if (t.priority in priorityCounts) priorityCounts[t.priority]++;
      if (t.category in categoryCounts) categoryCounts[t.category]++;
    });

    // Compute leaderboards/rankings for students: completion rate, total tasks, completed tasks
    const studentStats = actualStudents.map(student => {
      const studentTasks = tasks.filter(t => t.studentId === student._id);
      const total = studentTasks.length;
      const completed = studentTasks.filter(t => t.status === 'Completed').length;
      const rate = total > 0 ? Math.round((completed / total) * 100) : 0;
      return {
        studentId: student._id,
        name: student.name,
        email: student.email,
        department: student.department,
        totalTasks: total,
        completedTasks: completed,
        completionRate: rate
      };
    });

    // Sort studentStats by completion rate descending
    studentStats.sort((a, b) => b.completionRate - a.completionRate || b.completedTasks - a.completedTasks);

    return res.status(200).json({
      summary: {
        totalStudents,
        totalTasks,
        completedTasks,
        pendingTasks,
        globalCompletionRate: totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0
      },
      priorityCounts,
      categoryCounts,
      studentStats
    });
  } catch (err: any) {
    console.error('Admin fetch analytics error:', err);
    return res.status(500).json({ message: 'Failed to calculate analytics' });
  }
});

// ----------------===================================----------------
//                             VITE MIDDLEWARE
// ------------------------------------------------===----------------

async function startServer() {
  // Initialize the database layer (connects to Mongo or sets up fallback JSON file)
  await db.init();

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`STMS Server running on http://0.0.0.0:${PORT}`);
    console.log(`Database engine: ${db.isConnectedToMongo ? 'Mongoose (MongoDB)' : 'Local Persistent JSON File'}`);
  });
}

startServer();
