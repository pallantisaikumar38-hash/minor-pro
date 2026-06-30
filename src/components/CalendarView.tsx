import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon, Clock, Tag } from 'lucide-react';
import { Task } from '../types';

interface CalendarViewProps {
  tasks: Task[];
  onTaskClick?: (taskId: string) => void;
}

export default function CalendarView({ tasks, onTaskClick }: CalendarViewProps) {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<Date | null>(new Date());

  const currentYear = currentDate.getFullYear();
  const currentMonth = currentDate.getMonth();

  // Helper to get number of days in month
  const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();

  // Helper to get the starting day index of the month (0 = Sunday, 1 = Monday, etc.)
  const firstDayIndex = new Date(currentYear, currentMonth, 1).getDay();

  // Month names
  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  // Navigate months
  const prevMonth = () => {
    setCurrentDate(new Date(currentYear, currentMonth - 1, 1));
  };

  const nextMonth = () => {
    setCurrentDate(new Date(currentYear, currentMonth + 1, 1));
  };

  // Check if a task is due on a specific year/month/day
  const getTasksForDay = (day: number) => {
    return tasks.filter((task) => {
      const taskDate = new Date(task.dueDate);
      return (
        taskDate.getDate() === day &&
        taskDate.getMonth() === currentMonth &&
        taskDate.getFullYear() === currentYear
      );
    });
  };

  // Generate grid cells
  const cells = [];
  // Empty slots for days before the 1st of the month
  for (let i = 0; i < firstDayIndex; i++) {
    cells.push(<div key={`empty-${i}`} className="h-16 border border-gray-100 dark:border-slate-800 bg-gray-50/50 dark:bg-slate-900/30"></div>);
  }

  // Days of the month
  for (let day = 1; day <= daysInMonth; day++) {
    const dayTasks = getTasksForDay(day);
    const isSelected = selectedDate && 
                      selectedDate.getDate() === day && 
                      selectedDate.getMonth() === currentMonth && 
                      selectedDate.getFullYear() === currentYear;
    
    const isToday = new Date().getDate() === day && 
                    new Date().getMonth() === currentMonth && 
                    new Date().getFullYear() === currentYear;

    cells.push(
      <div
        key={`day-${day}`}
        onClick={() => setSelectedDate(new Date(currentYear, currentMonth, day))}
        className={`h-20 p-1.5 border border-gray-100 dark:border-slate-800 flex flex-col justify-between cursor-pointer transition-colors relative group
          ${isSelected ? 'bg-indigo-50/50 dark:bg-indigo-950/20 border-indigo-200 dark:border-indigo-900' : 'hover:bg-gray-50 dark:hover:bg-slate-800/40 bg-white dark:bg-slate-900'}
        `}
      >
        <div className="flex justify-between items-center">
          <span
            className={`text-xs font-semibold rounded-full h-5 w-5 flex items-center justify-center transition-colors
              ${isToday ? 'bg-indigo-600 text-white font-bold' : 'text-gray-700 dark:text-gray-300'}
              ${isSelected && !isToday ? 'text-indigo-600 dark:text-indigo-400 font-bold' : ''}
            `}
          >
            {day}
          </span>
          {dayTasks.length > 0 && (
            <span className="text-[9px] font-bold bg-gray-100 dark:bg-slate-800 text-gray-600 dark:text-gray-400 px-1 py-0.2 rounded">
              {dayTasks.length}
            </span>
          )}
        </div>

        {/* Task Indicators */}
        <div className="flex flex-col gap-0.5 mt-1 overflow-hidden max-h-[44px]">
          {dayTasks.slice(0, 2).map((task) => {
            const isCompleted = task.status === 'Completed';
            const priorityColors = {
              High: 'bg-rose-500',
              Medium: 'bg-amber-500',
              Low: 'bg-sky-500',
            };

            return (
              <div
                key={task._id}
                className={`text-[9px] truncate px-1 py-0.5 rounded flex items-center gap-1 font-medium select-none
                  ${isCompleted 
                    ? 'bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 dark:text-emerald-400 line-through' 
                    : 'bg-slate-50 dark:bg-slate-800 text-gray-700 dark:text-gray-300'}
                `}
              >
                <span className={`w-1 h-1 rounded-full ${priorityColors[task.priority]} shrink-0`} />
                <span className="truncate">{task.title}</span>
              </div>
            );
          })}
          {dayTasks.length > 2 && (
            <div className="text-[8px] font-semibold text-center text-gray-500 dark:text-gray-400">
              +{dayTasks.length - 2} more
            </div>
          )}
        </div>
      </div>
    );
  }

  const selectedDateTasks = selectedDate ? getTasksForDay(selectedDate.getDate()) : [];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6" id="calendar-view-panel">
      {/* Calendar Grid */}
      <div className="lg:col-span-2 bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm">
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-2">
            <CalendarIcon className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
            <h3 className="text-base font-bold text-gray-900 dark:text-white">
              {monthNames[currentMonth]} {currentYear}
            </h3>
          </div>
          <div className="flex items-center gap-1">
            <button
              onClick={prevMonth}
              className="p-1.5 rounded-lg border border-gray-200 dark:border-slate-800 text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-slate-800 transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              onClick={nextMonth}
              className="p-1.5 rounded-lg border border-gray-200 dark:border-slate-800 text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-slate-800 transition-colors"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Day of Week Headers */}
        <div className="grid grid-cols-7 gap-px text-center mb-1">
          {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => (
            <div key={d} className="text-xs font-semibold text-gray-500 dark:text-gray-400 py-2">
              {d}
            </div>
          ))}
        </div>

        {/* Days Grid */}
        <div className="grid grid-cols-7 gap-px bg-gray-100 dark:bg-slate-800 rounded-xl overflow-hidden border border-gray-100 dark:border-slate-800">
          {cells}
        </div>
      </div>

      {/* Selected Day Task Panel */}
      <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm flex flex-col h-full">
        <div className="border-b border-gray-100 dark:border-slate-800 pb-3 mb-4">
          <h4 className="text-sm font-bold text-gray-900 dark:text-white">
            Tasks for Selected Date
          </h4>
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
            {selectedDate ? selectedDate.toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }) : 'No date selected'}
          </p>
        </div>

        <div className="flex-1 overflow-y-auto max-h-[340px] space-y-3 pr-1">
          {selectedDateTasks.length === 0 ? (
            <div className="text-center py-12 text-gray-500 dark:text-gray-400">
              <CalendarIcon className="w-10 h-10 mx-auto text-gray-300 dark:text-slate-800 mb-2" />
              <p className="text-xs font-medium">No tasks scheduled</p>
              <p className="text-[10px] text-gray-400 mt-1">Enjoy your free day!</p>
            </div>
          ) : (
            selectedDateTasks.map((task) => {
              const priorityColors = {
                High: 'bg-rose-50 text-rose-700 dark:bg-rose-950/30 dark:text-rose-400 border-rose-100 dark:border-rose-900/50',
                Medium: 'bg-amber-50 text-amber-700 dark:bg-amber-950/30 dark:text-amber-400 border-amber-100 dark:border-amber-900/50',
                Low: 'bg-sky-50 text-sky-700 dark:bg-sky-950/30 dark:text-sky-400 border-sky-100 dark:border-sky-900/50',
              };

              return (
                <div
                  key={task._id}
                  onClick={() => onTaskClick && onTaskClick(task._id)}
                  className="p-3 bg-gray-50/50 dark:bg-slate-900/50 border border-gray-100 dark:border-slate-800/80 rounded-xl hover:shadow-sm cursor-pointer transition-all hover:scale-[1.01] flex flex-col gap-2"
                >
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-xs font-semibold text-gray-900 dark:text-white truncate">
                      {task.title}
                    </span>
                    <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full border ${priorityColors[task.priority]}`}>
                      {task.priority}
                    </span>
                  </div>

                  {task.description && (
                    <p className="text-[10px] text-gray-600 dark:text-gray-400 line-clamp-2">
                      {task.description}
                    </p>
                  )}

                  <div className="flex items-center justify-between text-[9px] text-gray-500 dark:text-gray-400 pt-1 border-t border-gray-100/50 dark:border-slate-800/50">
                    <span className="flex items-center gap-1">
                      <Tag className="w-3 h-3 text-indigo-500" />
                      {task.category}
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {task.status}
                    </span>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
