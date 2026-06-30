export interface Student {
  _id: string;
  name: string;
  email: string;
  department: string;
  year: string;
  phone: string;
  profileImage?: string;
  isAdmin?: boolean;
  createdAt: string;
}

export interface Task {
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

export interface NotificationItem {
  id: string;
  type: 'upcoming' | 'overdue' | 'completed';
  message: string;
  taskTitle: string;
  timestamp: string;
}

export interface DashboardStats {
  totalTasks: number;
  pendingTasks: number;
  completedTasks: number;
  todaysTasks: number;
  completionRate: number;
}

export interface AdminAnalytics {
  summary: {
    totalStudents: number;
    totalTasks: number;
    completedTasks: number;
    pendingTasks: number;
    globalCompletionRate: number;
  };
  priorityCounts: {
    High: number;
    Medium: number;
    Low: number;
  };
  categoryCounts: {
    Assignment: number;
    Project: number;
    Exam: number;
    Personal: number;
  };
  studentStats: Array<{
    studentId: string;
    name: string;
    email: string;
    department: string;
    totalTasks: number;
    completedTasks: number;
    completionRate: number;
  }>;
}
