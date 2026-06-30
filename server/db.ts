import fs from 'fs';
import path from 'path';
import mongoose from 'mongoose';

// Ensure data folder exists for the JSON-file database fallback
const DATA_DIR = path.join(process.cwd(), 'data');
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}
const DB_FILE = path.join(DATA_DIR, 'db.json');

// Interface definitions
export interface IStudent {
  _id: string;
  name: string;
  email: string;
  passwordHash: string;
  department: string;
  year: string;
  phone: string;
  profileImage?: string;
  isAdmin?: boolean;
  createdAt: string;
}

export interface ITask {
  _id: string;
  studentId: string;
  title: string;
  description: string;
  priority: 'Low' | 'Medium' | 'High';
  category: 'Assignment' | 'Project' | 'Exam' | 'Personal';
  dueDate: string;
  status: 'Pending' | 'Completed';
  createdAt: string;
}

// 1. MONGOOSE SCHEMA & MODEL SETUP (Used if MONGODB_URI is provided)
const StudentSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  passwordHash: { type: String, required: true },
  department: { type: String, required: true },
  year: { type: String, required: true },
  phone: { type: String, required: true },
  profileImage: { type: String },
  isAdmin: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now }
});

const TaskSchema = new mongoose.Schema({
  studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true },
  title: { type: String, required: true },
  description: { type: String, required: true },
  priority: { type: String, enum: ['Low', 'Medium', 'High'], required: true },
  category: { type: String, enum: ['Assignment', 'Project', 'Exam', 'Personal'], required: true },
  dueDate: { type: Date, required: true },
  status: { type: String, enum: ['Pending', 'Completed'], default: 'Pending' },
  createdAt: { type: Date, default: Date.now }
});

let MongooseStudent: mongoose.Model<any>;
let MongooseTask: mongoose.Model<any>;

try {
  MongooseStudent = mongoose.model('Student', StudentSchema);
  MongooseTask = mongoose.model('Task', TaskSchema);
} catch (e) {
  MongooseStudent = mongoose.model('Student');
  MongooseTask = mongoose.model('Task');
}

// 2. FILE DATABASE SETUP (Used if MONGODB_URI is not set or fails to connect)
interface IFileDB {
  students: IStudent[];
  tasks: ITask[];
}

function loadFileDB(): IFileDB {
  if (!fs.existsSync(DB_FILE)) {
    // Seed with a default Admin if the file does not exist
    const initial: IFileDB = {
      students: [
        {
          _id: 'admin-id-123',
          name: 'System Admin',
          email: 'admin@stms.com',
          passwordHash: '$2a$10$C8bV78P81h4G0Kszh/xM6OInLymjH.wBv68yqj279H8bK6vH5T6F6', // bcrypt hash for 'admin123'
          department: 'Administration',
          year: 'N/A',
          phone: '1234567890',
          isAdmin: true,
          createdAt: new Date().toISOString()
        }
      ],
      tasks: []
    };
    fs.writeFileSync(DB_FILE, JSON.stringify(initial, null, 2));
    return initial;
  }
  try {
    const data = fs.readFileSync(DB_FILE, 'utf-8');
    return JSON.parse(data);
  } catch (err) {
    console.error('Error reading JSON DB file, resetting database:', err);
    return { students: [], tasks: [] };
  }
}

function saveFileDB(db: IFileDB) {
  fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2));
}

// 3. UNIFIED SERVICE INTERFACE
class DatabaseService {
  private useMongo = false;

  async init() {
    const mongoUri = process.env.MONGODB_URI;
    if (mongoUri) {
      try {
        console.log('Attempting MongoDB connection...');
        await mongoose.connect(mongoUri, {
          serverSelectionTimeoutMS: 5000,
        });
        this.useMongo = true;
        console.log('MongoDB successfully connected using Mongoose.');
        
        // Ensure default Admin exists in MongoDB as well
        const adminExists = await MongooseStudent.findOne({ email: 'admin@stms.com' });
        if (!adminExists) {
          await MongooseStudent.create({
            name: 'System Admin',
            email: 'admin@stms.com',
            passwordHash: '$2a$10$C8bV78P81h4G0Kszh/xM6OInLymjH.wBv68yqj279H8bK6vH5T6F6', // admin123
            department: 'Administration',
            year: 'N/A',
            phone: '1234567890',
            isAdmin: true,
            createdAt: new Date()
          });
          console.log('Default Admin seeded into MongoDB');
        }
      } catch (err) {
        console.error('MongoDB connection failed. Falling back to persistent local JSON storage:', err);
        this.useMongo = false;
      }
    } else {
      console.log('No MONGODB_URI found in environment. Using persistent local JSON database.');
      this.useMongo = false;
    }
  }

  get isConnectedToMongo() {
    return this.useMongo;
  }

  // STUDENT COLLECTION OPERATIONS
  students = {
    find: async (filter: Partial<IStudent> = {}): Promise<IStudent[]> => {
      if (this.useMongo) {
        const mongoDocs = await MongooseStudent.find(filter).lean();
        return mongoDocs.map(doc => ({ ...doc, _id: doc._id.toString() } as IStudent));
      } else {
        const db = loadFileDB();
        return db.students.filter(student => {
          return Object.entries(filter).every(([key, value]) => {
            return (student as any)[key] === value;
          });
        });
      }
    },

    findOne: async (filter: Partial<IStudent>): Promise<IStudent | null> => {
      if (this.useMongo) {
        const doc = await MongooseStudent.findOne(filter).lean();
        return doc ? ({ ...doc, _id: doc._id.toString() } as IStudent) : null;
      } else {
        const db = loadFileDB();
        const found = db.students.find(student => {
          return Object.entries(filter).every(([key, value]) => {
            return (student as any)[key] === value;
          });
        });
        return found || null;
      }
    },

    findById: async (id: string): Promise<IStudent | null> => {
      if (this.useMongo) {
        if (!mongoose.Types.ObjectId.isValid(id)) return null;
        const doc = await MongooseStudent.findById(id).lean();
        return doc ? ({ ...doc, _id: doc._id.toString() } as IStudent) : null;
      } else {
        const db = loadFileDB();
        return db.students.find(s => s._id === id) || null;
      }
    },

    create: async (studentData: Omit<IStudent, '_id' | 'createdAt'>): Promise<IStudent> => {
      if (this.useMongo) {
        const doc = await MongooseStudent.create({
          ...studentData,
          createdAt: new Date()
        });
        return { ...doc.toObject(), _id: doc._id.toString() } as IStudent;
      } else {
        const db = loadFileDB();
        const newStudent: IStudent = {
          _id: 'std_' + Math.random().toString(36).substr(2, 9),
          ...studentData,
          createdAt: new Date().toISOString()
        };
        db.students.push(newStudent);
        saveFileDB(db);
        return newStudent;
      }
    },

    findByIdAndUpdate: async (id: string, update: Partial<Omit<IStudent, '_id'>>): Promise<IStudent | null> => {
      if (this.useMongo) {
        if (!mongoose.Types.ObjectId.isValid(id)) return null;
        const doc = await MongooseStudent.findByIdAndUpdate(id, { $set: update }, { new: true }).lean();
        return doc ? ({ ...doc, _id: doc._id.toString() } as IStudent) : null;
      } else {
        const db = loadFileDB();
        const index = db.students.findIndex(s => s._id === id);
        if (index === -1) return null;
        db.students[index] = { ...db.students[index], ...update };
        saveFileDB(db);
        return db.students[index];
      }
    },

    findByIdAndDelete: async (id: string): Promise<boolean> => {
      if (this.useMongo) {
        if (!mongoose.Types.ObjectId.isValid(id)) return false;
        const res = await MongooseStudent.findByIdAndDelete(id);
        // Also cascade delete tasks belonging to this student
        await MongooseTask.deleteMany({ studentId: id });
        return !!res;
      } else {
        const db = loadFileDB();
        const initialLen = db.students.length;
        db.students = db.students.filter(s => s._id !== id);
        db.tasks = db.tasks.filter(t => t.studentId !== id); // cascade delete tasks
        saveFileDB(db);
        return db.students.length < initialLen;
      }
    }
  };

  // TASK COLLECTION OPERATIONS
  tasks = {
    find: async (filter: Partial<ITask> = {}): Promise<ITask[]> => {
      if (this.useMongo) {
        const query: any = {};
        if (filter.studentId) {
          query.studentId = filter.studentId;
        }
        if (filter.status) {
          query.status = filter.status;
        }
        if (filter.priority) {
          query.priority = filter.priority;
        }
        if (filter.category) {
          query.category = filter.category;
        }
        
        const mongoDocs = await MongooseTask.find(query).lean();
        return mongoDocs.map(doc => ({
          ...doc,
          _id: doc._id.toString(),
          studentId: doc.studentId.toString(),
          dueDate: doc.dueDate ? new Date(doc.dueDate).toISOString() : '',
          createdAt: doc.createdAt ? new Date(doc.createdAt).toISOString() : ''
        } as ITask));
      } else {
        const db = loadFileDB();
        return db.tasks.filter(task => {
          return Object.entries(filter).every(([key, value]) => {
            if (value === undefined) return true;
            return (task as any)[key] === value;
          });
        });
      }
    },

    findOne: async (filter: Partial<ITask>): Promise<ITask | null> => {
      if (this.useMongo) {
        const doc = await MongooseTask.findOne(filter).lean();
        return doc ? ({
          ...doc,
          _id: doc._id.toString(),
          studentId: doc.studentId.toString(),
          dueDate: doc.dueDate ? new Date(doc.dueDate).toISOString() : ''
        } as ITask) : null;
      } else {
        const db = loadFileDB();
        const found = db.tasks.find(task => {
          return Object.entries(filter).every(([key, value]) => {
            return (task as any)[key] === value;
          });
        });
        return found || null;
      }
    },

    findById: async (id: string): Promise<ITask | null> => {
      if (this.useMongo) {
        if (!mongoose.Types.ObjectId.isValid(id)) return null;
        const doc = await MongooseTask.findById(id).lean();
        return doc ? ({
          ...doc,
          _id: doc._id.toString(),
          studentId: doc.studentId.toString(),
          dueDate: doc.dueDate ? new Date(doc.dueDate).toISOString() : ''
        } as ITask) : null;
      } else {
        const db = loadFileDB();
        return db.tasks.find(t => t._id === id) || null;
      }
    },

    create: async (taskData: Omit<ITask, '_id' | 'createdAt'>): Promise<ITask> => {
      if (this.useMongo) {
        const doc = await MongooseTask.create({
          ...taskData,
          dueDate: new Date(taskData.dueDate),
          createdAt: new Date()
        });
        return {
          ...doc.toObject(),
          _id: doc._id.toString(),
          studentId: doc.studentId.toString(),
          dueDate: doc.dueDate ? new Date(doc.dueDate).toISOString() : ''
        } as ITask;
      } else {
        const db = loadFileDB();
        const newTask: ITask = {
          _id: 'task_' + Math.random().toString(36).substr(2, 9),
          ...taskData,
          createdAt: new Date().toISOString()
        };
        db.tasks.push(newTask);
        saveFileDB(db);
        return newTask;
      }
    },

    findByIdAndUpdate: async (id: string, update: Partial<Omit<ITask, '_id'>>): Promise<ITask | null> => {
      if (this.useMongo) {
        if (!mongoose.Types.ObjectId.isValid(id)) return null;
        const formattedUpdate: any = { ...update };
        if (update.dueDate) {
          formattedUpdate.dueDate = new Date(update.dueDate);
        }
        const doc = await MongooseTask.findByIdAndUpdate(id, { $set: formattedUpdate }, { new: true }).lean();
        return doc ? ({
          ...doc,
          _id: doc._id.toString(),
          studentId: doc.studentId.toString(),
          dueDate: doc.dueDate ? new Date(doc.dueDate).toISOString() : ''
        } as ITask) : null;
      } else {
        const db = loadFileDB();
        const index = db.tasks.findIndex(t => t._id === id);
        if (index === -1) return null;
        db.tasks[index] = { ...db.tasks[index], ...update };
        saveFileDB(db);
        return db.tasks[index];
      }
    },

    findByIdAndDelete: async (id: string): Promise<boolean> => {
      if (this.useMongo) {
        if (!mongoose.Types.ObjectId.isValid(id)) return false;
        const res = await MongooseTask.findByIdAndDelete(id);
        return !!res;
      } else {
        const db = loadFileDB();
        const initialLen = db.tasks.length;
        db.tasks = db.tasks.filter(t => t._id !== id);
        saveFileDB(db);
        return db.tasks.length < initialLen;
      }
    }
  };
}

export const db = new DatabaseService();
