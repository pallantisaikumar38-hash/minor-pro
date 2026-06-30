import React from 'react';
import { Calendar, CheckCircle, Clock, AlertCircle, PlayCircle, Trophy, BookOpen, ChevronRight, BarChart3 } from 'lucide-react';
import CircularProgressBar from './CircularProgressBar';
import { Task, Student } from '../types';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';

interface DashboardHomeProps {
  user: Student | null;
  tasks: Task[];
  onNavigateToTab: (tab: string) => void;
  onTaskClick?: (taskId: string) => void;
}

export default function DashboardHome({
  user,
  tasks,
  onNavigateToTab,
  onTaskClick,
}: DashboardHomeProps) {
  
  const now = new Date();
  
  // Calculate Task Stats
  const totalTasks = tasks.length;
  const completedTasks = tasks.filter(t => t.status === 'Completed').length;
  const pendingTasks = tasks.filter(t => t.status === 'Pending').length;

  // Today's Tasks
  const todaysTasks = tasks.filter((t) => {
    const taskDate = new Date(t.dueDate);
    return (
      taskDate.getDate() === now.getDate() &&
      taskDate.getMonth() === now.getMonth() &&
      taskDate.getFullYear() === now.getFullYear()
    );
  });

  const completionRate = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  // Overdue tasks
  const overdueTasks = tasks.filter(t => t.status === 'Pending' && new Date(t.dueDate).getTime() < now.getTime());

  // Dynamic greeting based on time of day
  const hour = now.getHours();
  let greetingMsg = 'Welcome back';
  if (hour < 12) greetingMsg = 'Good Morning';
  else if (hour < 18) greetingMsg = 'Good Afternoon';
  else greetingMsg = 'Good Evening';

  // Prepare Chart Data (Task Completion Rate by Category)
  const categories: Array<'Assignment' | 'Project' | 'Exam' | 'Personal'> = ['Assignment', 'Project', 'Exam', 'Personal'];
  const chartData = categories.map(cat => {
    const catTasks = tasks.filter(t => t.category === cat);
    const catCompleted = catTasks.filter(t => t.status === 'Completed').length;
    const rate = catTasks.length > 0 ? Math.round((catCompleted / catTasks.length) * 100) : 0;
    return {
      category: cat,
      tasksCount: catTasks.length,
      completedCount: catCompleted,
      completionRate: rate,
    };
  });

  const COLORS = ['#6366f1', '#3b82f6', '#f43f5e', '#10b981'];

  return (
    <div className="space-y-6" id="dashboard-home-view">
      
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-indigo-600 via-violet-600 to-indigo-750 text-white rounded-3xl p-6 md:p-8 relative overflow-hidden shadow-lg shadow-indigo-600/10">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_120%,rgba(255,255,255,0.15),transparent_50%)]"></div>
        <div className="relative flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6">
          <div className="space-y-1.5">
            <span className="text-xs font-bold uppercase tracking-widest text-indigo-100 bg-indigo-500/25 px-3 py-1 rounded-full border border-indigo-400/25">
              Portal Overview
            </span>
            <h2 className="text-xl md:text-2xl font-black mt-2">
              {greetingMsg}, {user?.name || 'Student'}!
            </h2>
            <p className="text-xs md:text-sm text-indigo-100 max-w-md font-medium leading-relaxed">
              {completionRate === 100 && totalTasks > 0
                ? "Incredible job! You have fully completed all tasks on your checklist!"
                : completionRate >= 70
                ? "Keep pushing! You're making remarkable academic progress today."
                : "Organization is key. Plan your assignments, labs, and exams below!"}
            </p>
          </div>
          
          <div className="shrink-0 flex items-center justify-center bg-white/10 backdrop-blur-md rounded-2xl p-4 border border-white/15">
            <CircularProgressBar percentage={completionRate} size={110} colorClass="stroke-white" bgColorClass="stroke-white/20" />
          </div>
        </div>
      </div>

      {/* Metrics Cards Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4" id="dashboard-metrics-grid">
        {/* Total Tasks */}
        <div
          onClick={() => onNavigateToTab('tasks')}
          className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 p-5 rounded-2xl shadow-sm hover:shadow-md transition-all cursor-pointer group hover:scale-[1.01]"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Total Tasks</span>
            <div className="p-2.5 bg-indigo-50 dark:bg-indigo-950/30 rounded-xl text-indigo-600 dark:text-indigo-400 transition-colors">
              <BookOpen className="w-5 h-5" />
            </div>
          </div>
          <p className="text-2xl font-bold text-gray-900 dark:text-white mt-4">{totalTasks}</p>
          <span className="text-[10px] font-bold text-indigo-600 dark:text-indigo-400 mt-1 flex items-center gap-0.5">
            View planner <ChevronRight className="w-3 h-3" />
          </span>
        </div>

        {/* Pending Tasks */}
        <div
          onClick={() => onNavigateToTab('tasks')}
          className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 p-5 rounded-2xl shadow-sm hover:shadow-md transition-all cursor-pointer group hover:scale-[1.01]"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Pending</span>
            <div className="p-2.5 bg-amber-50 dark:bg-amber-950/30 rounded-xl text-amber-600 dark:text-amber-400 transition-colors">
              <Clock className="w-5 h-5" />
            </div>
          </div>
          <p className="text-2xl font-bold text-gray-900 dark:text-white mt-4">{pendingTasks}</p>
          <span className="text-[10px] font-semibold text-gray-500 mt-1 block">
            {overdueTasks.length > 0 ? `${overdueTasks.length} are overdue` : 'No overdue tasks'}
          </span>
        </div>

        {/* Completed Tasks */}
        <div
          onClick={() => onNavigateToTab('tasks')}
          className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 p-5 rounded-2xl shadow-sm hover:shadow-md transition-all cursor-pointer group hover:scale-[1.01]"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Completed</span>
            <div className="p-2.5 bg-emerald-50 dark:bg-emerald-950/30 rounded-xl text-emerald-600 dark:text-emerald-400 transition-colors">
              <CheckCircle className="w-5 h-5" />
            </div>
          </div>
          <p className="text-2xl font-bold text-gray-900 dark:text-white mt-4">{completedTasks}</p>
          <span className="text-[10px] font-semibold text-emerald-600 dark:text-emerald-400 mt-1 block flex items-center gap-1">
            <Trophy className="w-3.5 h-3.5" />
            {completionRate}% success rate
          </span>
        </div>

        {/* Today's Tasks */}
        <div
          onClick={() => onNavigateToTab('calendar')}
          className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 p-5 rounded-2xl shadow-sm hover:shadow-md transition-all cursor-pointer group hover:scale-[1.01]"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Today's Slate</span>
            <div className="p-2.5 bg-rose-50 dark:bg-rose-950/30 rounded-xl text-rose-600 dark:text-rose-400 transition-colors">
              <Calendar className="w-5 h-5" />
            </div>
          </div>
          <p className="text-2xl font-bold text-gray-900 dark:text-white mt-4">{todaysTasks.length}</p>
          <span className="text-[10px] font-bold text-rose-600 dark:text-rose-400 mt-1 flex items-center gap-0.5">
            View calendar <ChevronRight className="w-3 h-3" />
          </span>
        </div>
      </div>

      {/* Bento Grid layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Task Progress Chart */}
        <div className="lg:col-span-2 bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 p-5 rounded-2xl shadow-sm flex flex-col">
          <div className="flex items-center gap-1.5 mb-4">
            <BarChart3 className="w-4.5 h-4.5 text-indigo-600 dark:text-indigo-400" />
            <h3 className="text-sm font-bold text-gray-900 dark:text-white">Task Completion Rate by Category</h3>
          </div>
          
          <div className="flex-1 h-64 min-h-[240px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 10, right: 10, left: -25, bottom: 5 }}>
                <XAxis dataKey="category" tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: '#64748b', fontSize: 11 }} domain={[0, 100]} axisLine={false} tickLine={false} />
                <Tooltip
                  cursor={{ fill: 'rgba(99, 102, 241, 0.05)' }}
                  contentStyle={{
                    borderRadius: '12px',
                    border: '1px solid #e2e8f0',
                    fontSize: '11px',
                    fontWeight: '600'
                  }}
                />
                <Bar dataKey="completionRate" fill="#6366f1" radius={[8, 8, 0, 0]} barSize={40}>
                  {chartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Priority Warnings / Urgent panel */}
        <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 p-5 rounded-2xl shadow-sm flex flex-col">
          <div className="flex items-center gap-1.5 border-b border-gray-100 dark:border-slate-800 pb-3 mb-4">
            <AlertCircle className="w-4.5 h-4.5 text-rose-500" />
            <h3 className="text-sm font-bold text-gray-900 dark:text-white">Urgent & Overdue Tasks</h3>
          </div>

          <div className="flex-1 overflow-y-auto max-h-[250px] space-y-3 pr-1">
            {overdueTasks.length === 0 && tasks.filter(t => t.status === 'Pending' && t.priority === 'High').length === 0 ? (
              <div className="text-center py-12 text-gray-500 dark:text-gray-400">
                <CheckCircle className="w-9 h-9 mx-auto text-emerald-500 mb-2" />
                <p className="text-xs font-semibold">No urgent action items!</p>
                <p className="text-[10px] text-gray-400 mt-1">Excellent job staying ahead.</p>
              </div>
            ) : (
              [...overdueTasks, ...tasks.filter(t => t.status === 'Pending' && t.priority === 'High' && !overdueTasks.includes(t))].map((task) => {
                const isOverdue = new Date(task.dueDate).getTime() < now.getTime();
                return (
                  <div
                    key={task._id}
                    onClick={() => onTaskClick && onTaskClick(task._id)}
                    className={`p-3 rounded-xl border cursor-pointer hover:shadow-sm transition-all hover:scale-[1.01] flex flex-col gap-1.5
                      ${isOverdue 
                        ? 'bg-rose-50/40 dark:bg-rose-950/10 border-rose-100 dark:border-rose-950/40 text-rose-800 dark:text-rose-400' 
                        : 'bg-amber-50/40 dark:bg-amber-950/10 border-amber-100 dark:border-amber-950/40 text-amber-800 dark:text-amber-400'}
                    `}
                  >
                    <div className="flex justify-between items-start gap-2">
                      <span className="text-xs font-bold truncate text-gray-900 dark:text-white">
                        {task.title}
                      </span>
                      <span className={`text-[8px] font-black px-2 py-0.5 rounded-full uppercase shrink-0
                        ${isOverdue ? 'bg-rose-500 text-white' : 'bg-amber-500 text-white'}
                      `}>
                        {isOverdue ? 'Overdue' : 'Urgent'}
                      </span>
                    </div>
                    
                    <p className="text-[10px] text-gray-650 dark:text-gray-300 line-clamp-1">
                      {task.description || 'No description provided.'}
                    </p>

                    <span className="text-[9px] font-bold text-gray-500 dark:text-gray-400 block pt-1 border-t border-gray-100/30">
                      Due: {new Date(task.dueDate).toLocaleDateString()}
                    </span>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
