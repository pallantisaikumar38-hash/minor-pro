import React, { useState } from 'react';
import { Search, Filter, Calendar, Tag, AlertCircle, CheckSquare, Square, Edit, Trash2, Plus, ArrowUpDown, LayoutGrid, List } from 'lucide-react';
import { Task } from '../types';
import ExportButtons from './ExportButtons';

interface TaskPlannerProps {
  tasks: Task[];
  onAddTask: () => void;
  onEditTask: (task: Task) => void;
  onDeleteTask: (taskId: string) => void;
  onToggleComplete: (task: Task) => void;
  studentName?: string;
}

export default function TaskPlanner({
  tasks,
  onAddTask,
  onEditTask,
  onDeleteTask,
  onToggleComplete,
  studentName = 'Student',
}: TaskPlannerProps) {
  
  const [search, setSearch] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [sortBy, setSortBy] = useState('dueDate'); // dueDate, priority, createdAt
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  // Confirmation state for deleting a task
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [confirmDeleteTitle, setConfirmDeleteTitle] = useState('');

  // Apply search & filters
  let filteredTasks = tasks.filter((task) => {
    const matchesSearch = task.title.toLowerCase().includes(search.toLowerCase()) || 
                          task.description.toLowerCase().includes(search.toLowerCase());
    const matchesPriority = priorityFilter ? task.priority === priorityFilter : true;
    const matchesCategory = categoryFilter ? task.category === categoryFilter : true;
    const matchesStatus = statusFilter ? task.status === statusFilter : true;

    return matchesSearch && matchesPriority && matchesCategory && matchesStatus;
  });

  // Sort tasks
  filteredTasks = [...filteredTasks].sort((a, b) => {
    if (sortBy === 'dueDate') {
      return new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime();
    } else if (sortBy === 'createdAt') {
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    } else if (sortBy === 'priority') {
      const weight = { High: 3, Medium: 2, Low: 1 };
      return weight[b.priority] - weight[a.priority];
    }
    return 0;
  });

  const getPriorityColor = (p: 'Low' | 'Medium' | 'High') => {
    switch (p) {
      case 'High':
        return 'bg-rose-50 text-rose-700 dark:bg-rose-950/20 dark:text-rose-400 border-rose-100 dark:border-rose-900/40';
      case 'Medium':
        return 'bg-amber-50 text-amber-700 dark:bg-amber-950/20 dark:text-amber-400 border-amber-100 dark:border-amber-900/40';
      case 'Low':
        return 'bg-sky-50 text-sky-700 dark:bg-sky-950/20 dark:text-sky-400 border-sky-100 dark:border-sky-900/40';
    }
  };

  const getCategoryColor = (c: string) => {
    switch (c) {
      case 'Assignment':
        return 'text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/20';
      case 'Project':
        return 'text-sky-600 dark:text-sky-400 bg-sky-50 dark:bg-sky-950/20';
      case 'Exam':
        return 'text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/20';
      case 'Personal':
        return 'text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/20';
      default:
        return 'text-gray-650 dark:text-gray-400 bg-gray-50 dark:bg-slate-800';
    }
  };

  return (
    <div className="space-y-6" id="task-planner-view">
      
      {/* Search, Filter, Action Bar */}
      <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 p-5 rounded-2xl shadow-sm flex flex-col gap-4 print:hidden">
        
        {/* Row 1: Search & Create Button */}
        <div className="flex flex-col sm:flex-row gap-3 sm:items-center justify-between">
          <div className="relative flex-1">
            <input
              type="text"
              placeholder="Search tasks by title or description..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 text-xs rounded-xl border border-gray-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all placeholder:text-gray-400"
              id="task-search-input"
            />
            <Search className="absolute left-3.5 top-3 w-4 h-4 text-gray-400" />
          </div>

          <div className="flex items-center gap-2">
            {/* View Mode Toggle */}
            <div className="flex bg-gray-50 dark:bg-slate-950 p-1 rounded-xl border border-gray-250/20">
              <button
                onClick={() => setViewMode('grid')}
                className={`p-1.5 rounded-lg ${viewMode === 'grid' ? 'bg-white dark:bg-slate-800 shadow-sm text-indigo-600 dark:text-indigo-400' : 'text-gray-500'}`}
                title="Grid view"
              >
                <LayoutGrid className="w-4 h-4" />
              </button>
              <button
                onClick={() => setViewMode('list')}
                className={`p-1.5 rounded-lg ${viewMode === 'list' ? 'bg-white dark:bg-slate-800 shadow-sm text-indigo-600 dark:text-indigo-400' : 'text-gray-500'}`}
                title="List view"
              >
                <List className="w-4 h-4" />
              </button>
            </div>

            <button
              onClick={onAddTask}
              className="flex items-center gap-1.5 px-5 py-2.5 text-xs font-semibold rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white shadow-md shadow-indigo-600/10 hover:shadow-indigo-600/20 hover:scale-[1.01] transition-all cursor-pointer"
              id="add-task-modal-btn"
            >
              <Plus className="w-4 h-4 shrink-0" />
              New Task
            </button>
          </div>
        </div>

        {/* Row 2: Filters, Sorting & Export utilities */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pt-4 border-t border-gray-100 dark:border-slate-850">
          <div className="flex flex-wrap items-center gap-2.5">
            {/* Category Select */}
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="px-3.5 py-2 text-xs rounded-xl border border-gray-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-gray-700 dark:text-gray-300 cursor-pointer outline-none focus:ring-1 focus:ring-indigo-500"
              id="filter-category-select"
            >
              <option value="">All Categories</option>
              <option value="Assignment">Assignment</option>
              <option value="Project">Project</option>
              <option value="Exam">Exam</option>
              <option value="Personal">Personal</option>
            </select>

            {/* Priority Select */}
            <select
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value)}
              className="px-3.5 py-2 text-xs rounded-xl border border-gray-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-gray-700 dark:text-gray-300 cursor-pointer outline-none focus:ring-1 focus:ring-indigo-500"
              id="filter-priority-select"
            >
              <option value="">All Priorities</option>
              <option value="High">High Priority</option>
              <option value="Medium">Medium Priority</option>
              <option value="Low">Low Priority</option>
            </select>

            {/* Status Select */}
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3.5 py-2 text-xs rounded-xl border border-gray-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-gray-700 dark:text-gray-300 cursor-pointer outline-none focus:ring-1 focus:ring-indigo-500"
              id="filter-status-select"
            >
              <option value="">All Status</option>
              <option value="Pending">Pending</option>
              <option value="Completed">Completed</option>
            </select>

            {/* Sort Order */}
            <div className="flex items-center gap-1.5 text-xs text-gray-500 dark:text-gray-400">
              <ArrowUpDown className="w-3.5 h-3.5 text-gray-400" />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="bg-transparent font-medium text-gray-750 dark:text-gray-300 cursor-pointer outline-none border-none py-1"
                id="sort-by-select"
              >
                <option value="dueDate">Due Date</option>
                <option value="priority">Priority weight</option>
                <option value="createdAt">Creation date</option>
              </select>
            </div>
          </div>

          {/* Export components */}
          <ExportButtons tasks={filteredTasks} studentName={studentName} />
        </div>
      </div>

      {/* Grid view of Tasks */}
      {viewMode === 'grid' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4" id="tasks-grid-container">
          {filteredTasks.map((task) => {
            const isCompleted = task.status === 'Completed';
            const isOverdue = task.status === 'Pending' && new Date(task.dueDate).getTime() < new Date().getTime();

            return (
              <div
                key={task._id}
                className={`bg-white dark:bg-slate-900 border p-5 rounded-2xl shadow-sm hover:shadow-md transition-all flex flex-col gap-4 relative group hover:scale-[1.01]
                  ${isCompleted 
                    ? 'border-gray-200 dark:border-slate-850 opacity-80' 
                    : isOverdue 
                    ? 'border-rose-100 dark:border-rose-950/40 bg-rose-50/10' 
                    : 'border-gray-200 dark:border-slate-800'}
                `}
              >
                {/* Checkbox and Title */}
                <div className="flex items-start gap-3">
                  <button
                    onClick={() => onToggleComplete(task)}
                    className="p-0.5 mt-0.5 rounded-lg text-gray-400 hover:text-indigo-600 hover:bg-gray-50 dark:hover:bg-slate-800 transition-colors"
                    id={`task-toggle-btn-${task._id}`}
                    title={isCompleted ? "Mark as pending" : "Mark as completed"}
                  >
                    {isCompleted ? (
                      <CheckSquare className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                    ) : (
                      <Square className="w-5 h-5 text-gray-350 dark:text-gray-600" />
                    )}
                  </button>

                  <div className="min-w-0 flex-1">
                    <h3 className={`text-sm font-semibold text-gray-900 dark:text-white truncate ${isCompleted ? 'line-through text-gray-400 dark:text-gray-500' : ''}`}>
                      {task.title}
                    </h3>
                    <div className="flex items-center gap-1.5 mt-1">
                      <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full ${getCategoryColor(task.category)}`}>
                        {task.category}
                      </span>
                      <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full border ${getPriorityColor(task.priority)}`}>
                        {task.priority}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Description */}
                <p className={`text-xs text-gray-600 dark:text-gray-400 leading-relaxed line-clamp-3 min-h-[54px] ${isCompleted ? 'text-gray-400 dark:text-gray-500' : ''}`}>
                  {task.description || <em className="text-gray-400">No additional details.</em>}
                </p>

                {/* Date and Operations footer */}
                <div className="border-t border-gray-50 dark:border-slate-850 pt-3.5 flex items-center justify-between mt-auto">
                  <span className={`text-[10px] font-bold flex items-center gap-1
                    ${isOverdue ? 'text-rose-600' : 'text-gray-500 dark:text-gray-400'}
                  `}>
                    <Calendar className="w-3.5 h-3.5" />
                    Due: {new Date(task.dueDate).toLocaleDateString()}
                    {isOverdue && <span className="font-semibold text-rose-500 animate-pulse">(Overdue)</span>}
                  </span>

                  {/* Actions (Only visible in Hover or always on Mobile) */}
                  <div className="flex items-center gap-1 opacity-100 md:opacity-0 md:group-hover:opacity-100 transition-opacity">
                    <button
                      onClick={() => onEditTask(task)}
                      className="p-1.5 rounded-lg text-gray-500 hover:bg-gray-100 dark:hover:bg-slate-800 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
                      id={`task-edit-btn-${task._id}`}
                      title="Edit task"
                    >
                      <Edit className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => {
                        setConfirmDeleteId(task._id);
                        setConfirmDeleteTitle(task.title);
                      }}
                      className="p-1.5 rounded-lg text-gray-500 hover:bg-rose-50 dark:hover:bg-rose-950/20 hover:text-rose-600 transition-colors"
                      id={`task-delete-btn-${task._id}`}
                      title="Delete task"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}

          {filteredTasks.length === 0 && (
            <div className="col-span-full bg-white dark:bg-slate-900 border border-gray-250/20 p-16 text-center text-gray-500 dark:text-gray-400 rounded-2xl">
              <CheckSquare className="w-12 h-12 mx-auto text-gray-300 dark:text-slate-800 mb-2" />
              <p className="text-sm font-semibold">No active tasks match current filters</p>
              <p className="text-xs text-gray-400 mt-1">Try resetting the dropdown filters or add a new task!</p>
            </div>
          )}
        </div>
      ) : (
        /* List / Table view of Tasks */
        <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl shadow-sm overflow-hidden" id="tasks-list-container">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-gray-100 dark:border-slate-800 text-gray-500 dark:text-gray-400 font-bold bg-gray-50/50 dark:bg-slate-900/50">
                  <th className="p-3.5 pl-4 w-12"></th>
                  <th className="p-3.5">Task Title</th>
                  <th className="p-3.5">Category</th>
                  <th className="p-3.5">Priority</th>
                  <th className="p-3.5">Due Date</th>
                  <th className="p-3.5 text-right pr-4">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-slate-800/50">
                {filteredTasks.map((task) => {
                  const isCompleted = task.status === 'Completed';
                  const isOverdue = task.status === 'Pending' && new Date(task.dueDate).getTime() < new Date().getTime();

                  return (
                    <tr key={task._id} className="hover:bg-gray-50/50 dark:hover:bg-slate-800/20 transition-colors">
                      <td className="p-3.5 pl-4">
                        <button
                          onClick={() => onToggleComplete(task)}
                          className="p-0.5 rounded-lg text-gray-400 hover:text-indigo-600 hover:bg-gray-50 dark:hover:bg-slate-800"
                        >
                          {isCompleted ? (
                            <CheckSquare className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                          ) : (
                            <Square className="w-5 h-5 text-gray-300 dark:text-gray-600" />
                          )}
                        </button>
                      </td>
                      <td className="p-3.5">
                        <p className={`font-semibold text-gray-900 dark:text-white truncate max-w-xs ${isCompleted ? 'line-through text-gray-450 dark:text-gray-500' : ''}`}>
                          {task.title}
                        </p>
                        {task.description && (
                          <span className="text-[10px] text-gray-500 truncate max-w-xs block mt-0.5">
                            {task.description}
                          </span>
                        )}
                      </td>
                      <td className="p-3.5">
                        <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold ${getCategoryColor(task.category)}`}>
                          {task.category}
                        </span>
                      </td>
                      <td className="p-3.5">
                        <span className={`px-2.5 py-0.5 rounded-full text-[9px] font-bold border ${getPriorityColor(task.priority)}`}>
                          {task.priority}
                        </span>
                      </td>
                      <td className="p-3.5 font-semibold">
                        <span className={`flex items-center gap-1 ${isOverdue ? 'text-rose-600' : 'text-gray-600 dark:text-gray-400'}`}>
                          {new Date(task.dueDate).toLocaleDateString()}
                          {isOverdue && <span className="text-[9px] font-bold text-rose-500">(Overdue)</span>}
                        </span>
                      </td>
                      <td className="p-3.5 text-right pr-4">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            onClick={() => onEditTask(task)}
                            className="p-1 rounded bg-gray-50 dark:bg-slate-800 border border-gray-150/20 text-gray-505 hover:text-indigo-600"
                            title="Edit task"
                          >
                            <Edit className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => {
                              setConfirmDeleteId(task._id);
                              setConfirmDeleteTitle(task.title);
                            }}
                            className="p-1 rounded bg-rose-50/50 dark:bg-rose-950/20 border border-rose-100 dark:border-rose-900/20 text-rose-650 hover:text-rose-700"
                            title="Delete task"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}

                {filteredTasks.length === 0 && (
                  <tr>
                    <td colSpan={6} className="text-center py-12 text-gray-500 dark:text-gray-400">
                      <CheckSquare className="w-10 h-10 mx-auto text-gray-300 mb-2" />
                      <p className="text-xs">No active tasks match current filters</p>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Confirmation Dialog before Task Delete */}
      {confirmDeleteId && (
        <div className="fixed inset-0 z-[100] overflow-y-auto" id="delete-confirmation-dialog">
          {/* Backdrop */}
          <div className="fixed inset-0 bg-slate-950/40 backdrop-blur-xs" onClick={() => setConfirmDeleteId(null)}></div>

          <div className="flex min-h-full items-center justify-center p-4 text-center">
            <div className="relative w-full max-w-md transform overflow-hidden rounded-2xl bg-white dark:bg-slate-900 p-6 text-left align-middle shadow-2xl border border-gray-100 dark:border-slate-800 animate-in fade-in zoom-in-95 duration-150">
              
              <div className="flex items-center gap-3 text-rose-600">
                <AlertCircle className="w-6 h-6 shrink-0" />
                <h3 className="text-base font-bold text-gray-900 dark:text-white">Delete Task?</h3>
              </div>

              <p className="text-xs text-gray-600 dark:text-gray-300 mt-3 leading-relaxed">
                Are you sure you want to permanently delete task <strong className="text-gray-900 dark:text-white font-semibold">"{confirmDeleteTitle}"</strong>? This operation is irreversible.
              </p>

              <div className="flex justify-end gap-2 mt-6 border-t border-gray-100 dark:border-slate-800 pt-4">
                <button
                  onClick={() => setConfirmDeleteId(null)}
                  className="px-4 py-2 text-xs font-semibold rounded-xl border border-gray-200 dark:border-slate-800 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-slate-800 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={() => {
                    onDeleteTask(confirmDeleteId);
                    setConfirmDeleteId(null);
                  }}
                  className="px-4 py-2 text-xs font-semibold rounded-xl bg-rose-600 hover:bg-rose-700 text-white shadow-md shadow-rose-600/10 hover:shadow-rose-600/20 transition-all"
                  id="confirm-delete-task-btn"
                >
                  Delete Task
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
