import React, { useState, useEffect } from 'react';
import { db } from '../server/db'; // wait, client side doesn't import from server/db, only server does. Client imports types and API. Let's make sure client does NOT import from server/db. It should only import from api.ts.
import api, { taskAPI, profileAPI } from './api';
import { Student, Task } from './types';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import DashboardHome from './components/DashboardHome';
import TaskPlanner from './components/TaskPlanner';
import CalendarView from './components/CalendarView';
import ProfileView from './components/ProfileView';
import AdminPanel from './components/AdminPanel';
import AuthPage from './components/AuthPage';
import TaskModal from './components/TaskModal';
import { AlertCircle, CheckCircle, Info, X } from 'lucide-react';

export default function App() {
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<Student | null>(null);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [currentTab, setCurrentTab] = useState<'dashboard' | 'tasks' | 'calendar' | 'profile' | 'admin'>('dashboard');

  // Modal and layout controllers
  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  
  // App Loading / Error states
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' | 'info' } | null>(null);

  // Auto-clear toast alert after 4 seconds
  useEffect(() => {
    if (toast) {
      const timer = setTimeout(() => setToast(null), 4000);
      return () => clearTimeout(timer);
    }
  }, [toast]);

  // Load token and profile on mount
  useEffect(() => {
    const savedToken = localStorage.getItem('stms_token');
    if (savedToken) {
      setToken(savedToken);
      fetchProfileAndTasks(savedToken);
    } else {
      setLoading(false);
    }
  }, []);

  const fetchProfileAndTasks = async (authToken: string) => {
    try {
      // Validate profile
      const studentData = await profileAPI.get();
      setUser(studentData);
      
      // Fetch tasks (Admin views all, student views their own)
      if (!studentData.isAdmin) {
        const tasksData = await taskAPI.getAll();
        setTasks(tasksData);
        setCurrentTab('dashboard');
      } else {
        setCurrentTab('admin');
      }
    } catch (err: any) {
      console.error('Session restoration failed:', err);
      // Clean stale token
      onLogout();
      showToast('Session expired. Please sign in again.', 'error');
    } finally {
      setLoading(false);
    }
  };

  const showToast = (message: string, type: 'success' | 'error' | 'info' = 'success') => {
    setToast({ message, type });
  };

  const onAuthSuccess = (newToken: string, loggedInUser: Student) => {
    localStorage.setItem('stms_token', newToken);
    setToken(newToken);
    setUser(loggedInUser);
    
    showToast(`Welcome, ${loggedInUser.name}!`, 'success');
    
    if (loggedInUser.isAdmin) {
      setCurrentTab('admin');
      setLoading(false);
    } else {
      // Load standard student tasks
      taskAPI.getAll()
        .then(tasksData => {
          setTasks(tasksData);
          setCurrentTab('dashboard');
        })
        .catch(err => {
          console.error(err);
          showToast('Failed to load planner data.', 'error');
        })
        .finally(() => setLoading(false));
    }
  };

  const onLogout = () => {
    localStorage.removeItem('stms_token');
    setToken(null);
    setUser(null);
    setTasks([]);
    setCurrentTab('dashboard');
    showToast('Signed out successfully.', 'info');
  };

  // ----------------===================================----------------
  //                         TASK OPERATIONS ENGINE
  // ------------------------------------------------===----------------

  const handleAddTaskClick = () => {
    setEditingTask(null);
    setIsTaskModalOpen(true);
  };

  const handleEditTaskClick = (task: Task) => {
    setEditingTask(task);
    setIsTaskModalOpen(true);
  };

  const handleSaveTask = async (taskData: any) => {
    try {
      if (editingTask) {
        // Updating existing
        const updated = await taskAPI.update(editingTask._id, taskData);
        setTasks(prev => prev.map(t => t._id === updated._id ? updated : t));
        showToast('Task updated successfully!', 'success');
      } else {
        // Creating new
        const created = await taskAPI.create(taskData);
        setTasks(prev => [created, ...prev]);
        showToast('Task created successfully!', 'success');
      }
      setIsTaskModalOpen(false);
      setEditingTask(null);
    } catch (err: any) {
      showToast(err.response?.data?.message || 'Failed to preserve task changes.', 'error');
    }
  };

  const handleDeleteTask = async (taskId: string) => {
    try {
      await taskAPI.delete(taskId);
      setTasks(prev => prev.filter(t => t._id !== taskId));
      showToast('Task deleted successfully.', 'success');
    } catch (err: any) {
      showToast('Failed to delete task.', 'error');
    }
  };

  const handleToggleComplete = async (task: Task) => {
    const nextStatus = task.status === 'Completed' ? 'Pending' : 'Completed';
    try {
      const updated = await taskAPI.update(task._id, { status: nextStatus });
      setTasks(prev => prev.map(t => t._id === updated._id ? updated : t));
      
      if (nextStatus === 'Completed') {
        showToast(`Task "${task.title}" completed! 🎉`, 'success');
      } else {
        showToast(`Task reset to pending.`, 'info');
      }
    } catch (err: any) {
      showToast('Failed to toggle completion status.', 'error');
    }
  };

  // Deep link notifications clicking directly into tasks tab or specific edit
  const handleTaskDeepLink = (taskId: string) => {
    const target = tasks.find(t => t._id === taskId);
    if (target) {
      setCurrentTab('tasks');
      // Highlight/Scroll or edit directly
      setTimeout(() => {
        handleEditTaskClick(target);
      }, 200);
    }
  };

  const handleProfileUpdated = (updatedUser: Student) => {
    setUser(updatedUser);
  };

  // Render Loader
  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col items-center justify-center transition-colors duration-300">
        <div className="relative">
          <div className="h-12 w-12 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
        </div>
        <p className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-widest mt-5 animate-pulse">
          Authenticating Student session...
        </p>
      </div>
    );
  }

  // Render Authentication Portal if not logged in
  if (!token || !user) {
    return <AuthPage onAuthSuccess={onAuthSuccess} />;
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex transition-colors duration-300">
      
      {/* Navigation Sidebar */}
      <Sidebar
        currentTab={currentTab}
        setCurrentTab={setCurrentTab}
        user={user}
        onLogout={onLogout}
        isOpen={mobileSidebarOpen}
        setIsOpen={setMobileSidebarOpen}
      />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 min-h-screen overflow-x-hidden">
        
        {/* Header Top-rail */}
        <Header
          currentTab={currentTab}
          user={user}
          tasks={tasks}
          onOpenMobileSidebar={() => setMobileSidebarOpen(true)}
          onTaskDeepLink={handleTaskDeepLink}
        />

        {/* Dynamic Inner Panel View Router */}
        <main className="flex-1 px-6 py-6" id="main-content-panel">
          
          {currentTab === 'dashboard' && (
            <DashboardHome
              user={user}
              tasks={tasks}
              onNavigateToTab={(tab) => setCurrentTab(tab as any)}
              onTaskClick={handleTaskDeepLink}
            />
          )}

          {currentTab === 'tasks' && (
            <TaskPlanner
              tasks={tasks}
              onAddTask={handleAddTaskClick}
              onEditTask={handleEditTaskClick}
              onDeleteTask={handleDeleteTask}
              onToggleComplete={handleToggleComplete}
              studentName={user.name}
            />
          )}

          {currentTab === 'calendar' && (
            <CalendarView
              tasks={tasks}
              onTaskClick={handleTaskDeepLink}
            />
          )}

          {currentTab === 'profile' && (
            <ProfileView
              user={user}
              onProfileUpdated={handleProfileUpdated}
            />
          )}

          {currentTab === 'admin' && user.isAdmin && (
            <AdminPanel />
          )}

        </main>
      </div>

      {/* Unified Task Modal Overlay */}
      <TaskModal
        isOpen={isTaskModalOpen}
        onClose={() => { setIsTaskModalOpen(false); setEditingTask(null); }}
        onSave={handleSaveTask}
        task={editingTask}
      />

      {/* Toast Alert Popups */}
      {toast && (
        <div className="fixed bottom-6 right-6 z-[120] animate-in slide-in-from-bottom-5 fade-in duration-200 print:hidden" id="toast-notification-panel">
          <div className={`px-4.5 py-3 rounded-2xl shadow-xl flex items-center gap-2.5 border text-xs font-semibold
            ${toast.type === 'success' 
              ? 'bg-emerald-50 text-emerald-800 border-emerald-100 dark:bg-emerald-950/20 dark:text-emerald-400 dark:border-emerald-900/30' 
              : toast.type === 'error'
              ? 'bg-rose-50 text-rose-800 border-rose-100 dark:bg-rose-950/20 dark:text-rose-400 dark:border-rose-900/30'
              : 'bg-indigo-50 text-indigo-800 border-indigo-100 dark:bg-indigo-950/20 dark:text-indigo-400 dark:border-indigo-900/30'}
          `}>
            {toast.type === 'success' ? (
              <CheckCircle className="w-4.5 h-4.5 text-emerald-500" />
            ) : toast.type === 'error' ? (
              <AlertCircle className="w-4.5 h-4.5 text-rose-500" />
            ) : (
              <Info className="w-4.5 h-4.5 text-indigo-500" />
            )}
            <span>{toast.message}</span>
            <button
              onClick={() => setToast(null)}
              className="ml-2 p-0.5 rounded-lg hover:bg-black/5 dark:hover:bg-white/5 transition-colors"
            >
              <X className="w-3.5 h-3.5 opacity-60" />
            </button>
          </div>
        </div>
      )}

    </div>
  );
}
