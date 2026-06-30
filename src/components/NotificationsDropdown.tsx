import React, { useState } from 'react';
import { Bell, Calendar, AlertTriangle, CheckCircle, Info, Trash2 } from 'lucide-react';
import { Task } from '../types';

interface NotificationsDropdownProps {
  tasks: Task[];
  onTaskClick?: (taskId: string) => void;
}

export default function NotificationsDropdown({ tasks, onTaskClick }: NotificationsDropdownProps) {
  const [isOpen, setIsOpen] = useState(false);

  // Calculate notifications dynamically
  const now = new Date();
  const oneDayMs = 24 * 60 * 60 * 1000;

  const notifications: Array<{
    id: string;
    taskId: string;
    type: 'upcoming' | 'overdue' | 'completed';
    title: string;
    message: string;
    date: Date;
  }> = [];

  tasks.forEach((task) => {
    const dueDate = new Date(task.dueDate);
    const timeDiff = dueDate.getTime() - now.getTime();

    if (task.status === 'Pending') {
      if (timeDiff < 0) {
        // Overdue
        notifications.push({
          id: `overdue-${task._id}`,
          taskId: task._id,
          type: 'overdue',
          title: 'Overdue Task Alert',
          message: `"${task.title}" is overdue! (Due: ${dueDate.toLocaleDateString()})`,
          date: dueDate,
        });
      } else if (timeDiff <= oneDayMs) {
        // Upcoming in next 24 hours
        notifications.push({
          id: `upcoming-${task._id}`,
          taskId: task._id,
          type: 'upcoming',
          title: 'Upcoming Task Due Soon',
          message: `"${task.title}" is due within 24 hours!`,
          date: dueDate,
        });
      }
    } else if (task.status === 'Completed') {
      // Recently completed (e.g., completed today/recently)
      const createdAt = new Date(task.createdAt);
      // We'll just show them as completed accomplishments
      notifications.push({
        id: `completed-${task._id}`,
        taskId: task._id,
        type: 'completed',
        title: 'Task Completed',
        message: `Great job completing "${task.title}"!`,
        date: now, // recent action
      });
    }
  });

  // Sort: Overdue first, then upcoming, then completed
  notifications.sort((a, b) => {
    const priority = { overdue: 1, upcoming: 2, completed: 3 };
    return priority[a.type] - priority[b.type];
  });

  const unreadCount = notifications.filter(n => n.type !== 'completed').length;

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="relative p-2 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-full transition-colors focus:outline-none"
        aria-label="Toggle notifications"
        id="notifications-bell-btn"
      >
        <Bell className="w-6 h-6" />
        {unreadCount > 0 && (
          <span className="absolute top-1.5 right-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-rose-500 text-[10px] font-bold text-white ring-2 ring-white dark:ring-slate-900 animate-pulse">
            {unreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <>
          {/* Backdrop to close */}
          <div className="fixed inset-0 z-40" onClick={() => setIsOpen(false)}></div>

          <div className="absolute right-0 mt-2 w-80 max-h-[480px] bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl shadow-xl z-50 overflow-hidden flex flex-col transition-all duration-200 animate-in fade-in slide-in-from-top-3">
            <div className="p-4 border-b border-gray-100 dark:border-slate-800 flex justify-between items-center bg-gray-50 dark:bg-slate-900">
              <h3 className="text-sm font-semibold text-gray-900 dark:text-white">Alerts & Notifications</h3>
              <span className="text-[11px] font-medium bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400 px-2 py-0.5 rounded-full">
                {notifications.length} Total
              </span>
            </div>

            <div className="flex-1 overflow-y-auto max-h-[350px] divide-y divide-gray-100 dark:divide-slate-800">
              {notifications.length === 0 ? (
                <div className="p-8 text-center text-gray-500 dark:text-gray-400">
                  <Bell className="w-8 h-8 mx-auto text-gray-300 mb-2" />
                  <p className="text-xs">No active task alerts.</p>
                  <p className="text-[10px] mt-1 text-gray-400">You're all caught up!</p>
                </div>
              ) : (
                notifications.map((notif) => {
                  let Icon = Info;
                  let iconBg = 'bg-blue-50 text-blue-500 dark:bg-blue-950 dark:text-blue-400';
                  let borderLeft = 'border-l-4 border-l-blue-500';

                  if (notif.type === 'overdue') {
                    Icon = AlertTriangle;
                    iconBg = 'bg-rose-50 text-rose-500 dark:bg-rose-950 dark:text-rose-400';
                    borderLeft = 'border-l-4 border-l-rose-500';
                  } else if (notif.type === 'upcoming') {
                    Icon = Calendar;
                    iconBg = 'bg-amber-50 text-amber-500 dark:bg-amber-950 dark:text-amber-400';
                    borderLeft = 'border-l-4 border-l-amber-500';
                  } else if (notif.type === 'completed') {
                    Icon = CheckCircle;
                    iconBg = 'bg-emerald-50 text-emerald-500 dark:bg-emerald-950 dark:text-emerald-400';
                    borderLeft = 'border-l-4 border-l-emerald-500';
                  }

                  return (
                    <div
                      key={notif.id}
                      onClick={() => {
                        if (onTaskClick) onTaskClick(notif.taskId);
                        setIsOpen(false);
                      }}
                      className={`p-3.5 flex gap-3 cursor-pointer hover:bg-gray-50 dark:hover:bg-slate-800/50 transition-colors ${borderLeft}`}
                    >
                      <div className={`p-1.5 h-8 w-8 rounded-lg shrink-0 flex items-center justify-center ${iconBg}`}>
                        <Icon className="w-5 h-5" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex justify-between items-start">
                          <p className="text-xs font-semibold text-gray-900 dark:text-white truncate">
                            {notif.title}
                          </p>
                        </div>
                        <p className="text-[11px] text-gray-600 dark:text-gray-300 mt-0.5 leading-snug">
                          {notif.message}
                        </p>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
