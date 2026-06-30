import React, { useState, useEffect } from 'react';
import { Users, CheckCircle, Clock, AlertTriangle, Trash2, Search, Filter, ShieldAlert, BarChart3, TrendingUp, Sparkles, Mail, Phone, Calendar, Bookmark } from 'lucide-react';
import { adminAPI } from '../api';
import { AdminAnalytics } from '../types';

export default function AdminPanel() {
  const [analytics, setAnalytics] = useState<AdminAnalytics | null>(null);
  const [students, setStudents] = useState<any[]>([]);
  const [tasks, setTasks] = useState<any[]>([]);
  const [activeTab, setActiveTab] = useState<'analytics' | 'students' | 'tasks'>('analytics');
  
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Search & Filter state
  const [studentSearch, setStudentSearch] = useState('');
  const [taskSearch, setTaskSearch] = useState('');
  const [taskFilterStatus, setTaskFilterStatus] = useState('');
  const [taskFilterPriority, setTaskFilterPriority] = useState('');

  // Delete student confirmation modal
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [confirmDeleteName, setConfirmDeleteName] = useState('');

  useEffect(() => {
    fetchAdminData();
  }, []);

  const fetchAdminData = async () => {
    setLoading(true);
    setError('');
    try {
      const [analyticsData, studentsData, tasksData] = await Promise.all([
        adminAPI.getAnalytics(),
        adminAPI.getStudents(),
        adminAPI.getTasks(),
      ]);
      setAnalytics(analyticsData);
      setStudents(studentsData);
      setTasks(tasksData);
    } catch (err: any) {
      console.error('Error fetching admin data:', err);
      setError(err.response?.data?.message || 'Failed to retrieve administrator registries.');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteStudent = async (id: string) => {
    try {
      await adminAPI.deleteStudent(id);
      setConfirmDeleteId(null);
      // Reload data
      fetchAdminData();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to delete student.');
    }
  };

  // Filter lists
  const filteredStudents = students.filter(s => 
    s.name.toLowerCase().includes(studentSearch.toLowerCase()) ||
    s.email.toLowerCase().includes(studentSearch.toLowerCase()) ||
    s.department.toLowerCase().includes(studentSearch.toLowerCase())
  );

  const filteredTasks = tasks.filter(t => {
    const matchesSearch = t.title.toLowerCase().includes(taskSearch.toLowerCase()) || 
                          (t.studentName && t.studentName.toLowerCase().includes(taskSearch.toLowerCase()));
    const matchesStatus = taskFilterStatus ? t.status === taskFilterStatus : true;
    const matchesPriority = taskFilterPriority ? t.priority === taskFilterPriority : true;
    return matchesSearch && matchesStatus && matchesPriority;
  });

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <div className="h-10 w-10 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
        <p className="text-sm font-medium text-gray-500 dark:text-gray-400 mt-4">Loading Admin registries...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6" id="admin-panel-container">
      {/* Admin Title Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white rounded-2xl p-6 relative overflow-hidden shadow-md">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(99,102,241,0.15),transparent_60%)]"></div>
        <div className="relative flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-indigo-500/20 rounded-xl text-indigo-400 border border-indigo-500/30">
              <ShieldAlert className="w-6 h-6 animate-pulse" />
            </div>
            <div>
              <h2 className="text-lg font-bold">Admin Management Hub</h2>
              <p className="text-xs text-gray-400 mt-0.5">Control center, registries audits, and aggregate analytics.</p>
            </div>
          </div>
          
          {/* Sub Navigation */}
          <div className="flex gap-1.5 bg-slate-850/85 p-1 rounded-xl border border-slate-700/50 self-start md:self-auto">
            <button
              onClick={() => setActiveTab('analytics')}
              className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-all ${activeTab === 'analytics' ? 'bg-indigo-600 text-white shadow-sm' : 'text-gray-400 hover:text-white'}`}
            >
              Analytics
            </button>
            <button
              onClick={() => setActiveTab('students')}
              className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-all ${activeTab === 'students' ? 'bg-indigo-600 text-white shadow-sm' : 'text-gray-400 hover:text-white'}`}
            >
              Students ({students.length})
            </button>
            <button
              onClick={() => setActiveTab('tasks')}
              className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-all ${activeTab === 'tasks' ? 'bg-indigo-600 text-white shadow-sm' : 'text-gray-400 hover:text-white'}`}
            >
              Global Tasks ({tasks.length})
            </button>
          </div>
        </div>
      </div>

      {error && (
        <div className="p-4 bg-rose-50 dark:bg-rose-950/20 text-rose-600 dark:text-rose-400 text-sm font-semibold rounded-xl border border-rose-100 dark:border-rose-900/50 flex items-center gap-2">
          <AlertTriangle className="w-5 h-5 shrink-0" />
          {error}
        </div>
      )}

      {/* ----------------===================================---------------- */}
      {/*                            ANALYTICS TAB                             */}
      {/* ------------------------------------------------------------------- */}
      {activeTab === 'analytics' && analytics && (
        <div className="space-y-6 animate-in fade-in duration-200">
          {/* Summary Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 p-5 rounded-2xl shadow-sm flex items-center justify-between">
              <div>
                <span className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Total Students</span>
                <p className="text-2xl font-bold text-gray-900 dark:text-white mt-1">{analytics.summary.totalStudents}</p>
              </div>
              <div className="p-3 bg-sky-50 dark:bg-sky-950/30 rounded-xl text-sky-600 dark:text-sky-400">
                <Users className="w-6 h-6" />
              </div>
            </div>

            <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 p-5 rounded-2xl shadow-sm flex items-center justify-between">
              <div>
                <span className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Completed Tasks</span>
                <p className="text-2xl font-bold text-gray-900 dark:text-white mt-1">{analytics.summary.completedTasks}</p>
              </div>
              <div className="p-3 bg-emerald-50 dark:bg-emerald-950/30 rounded-xl text-emerald-600 dark:text-emerald-400">
                <CheckCircle className="w-6 h-6" />
              </div>
            </div>

            <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 p-5 rounded-2xl shadow-sm flex items-center justify-between">
              <div>
                <span className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Pending Tasks</span>
                <p className="text-2xl font-bold text-gray-900 dark:text-white mt-1">{analytics.summary.pendingTasks}</p>
              </div>
              <div className="p-3 bg-amber-50 dark:bg-amber-950/30 rounded-xl text-amber-600 dark:text-amber-400">
                <Clock className="w-6 h-6" />
              </div>
            </div>

            <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 p-5 rounded-2xl shadow-sm flex items-center justify-between">
              <div>
                <span className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Completion Rate</span>
                <p className="text-2xl font-bold text-gray-900 dark:text-white mt-1">{analytics.summary.globalCompletionRate}%</p>
              </div>
              <div className="p-3 bg-indigo-50 dark:bg-indigo-950/30 rounded-xl text-indigo-600 dark:text-indigo-400">
                <TrendingUp className="w-6 h-6" />
              </div>
            </div>
          </div>

          {/* Graphical Bento Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Category distribution */}
            <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 p-5 rounded-2xl shadow-sm">
              <div className="flex items-center gap-1.5 mb-4">
                <Bookmark className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                <h3 className="text-sm font-bold text-gray-900 dark:text-white">Task Category Breakdown</h3>
              </div>
              <div className="space-y-4">
                {Object.entries(analytics.categoryCounts).map(([cat, count]) => {
                  const maxVal = Math.max(...(Object.values(analytics.categoryCounts) as number[]), 1);
                  const widthPercent = Math.round(((count as number) / maxVal) * 100);
                  const colors = {
                    Assignment: 'bg-indigo-500',
                    Project: 'bg-sky-500',
                    Exam: 'bg-rose-500',
                    Personal: 'bg-emerald-500',
                  };

                  return (
                    <div key={cat} className="space-y-1.5">
                      <div className="flex justify-between items-center text-xs">
                        <span className="font-semibold text-gray-700 dark:text-gray-300">{cat}</span>
                        <span className="font-bold text-gray-900 dark:text-white">{count} tasks</span>
                      </div>
                      <div className="h-2 w-full bg-gray-100 dark:bg-slate-800 rounded-full overflow-hidden">
                        <div
                          className={`h-full ${colors[cat as keyof typeof colors] || 'bg-gray-500'} rounded-full transition-all duration-1000`}
                          style={{ width: `${widthPercent}%` }}
                        ></div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Priority distribution */}
            <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 p-5 rounded-2xl shadow-sm">
              <div className="flex items-center gap-1.5 mb-4">
                <BarChart3 className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                <h3 className="text-sm font-bold text-gray-900 dark:text-white">Tasks by Priority Levels</h3>
              </div>
              <div className="space-y-4">
                {Object.entries(analytics.priorityCounts).map(([priority, count]) => {
                  const maxVal = Math.max(...(Object.values(analytics.priorityCounts) as number[]), 1);
                  const widthPercent = Math.round(((count as number) / maxVal) * 100);
                  const colors = {
                    High: 'bg-rose-500',
                    Medium: 'bg-amber-500',
                    Low: 'bg-sky-500',
                  };

                  return (
                    <div key={priority} className="space-y-1.5">
                      <div className="flex justify-between items-center text-xs">
                        <span className="font-semibold text-gray-700 dark:text-gray-300">{priority} Priority</span>
                        <span className="font-bold text-gray-900 dark:text-white">{count} tasks</span>
                      </div>
                      <div className="h-2 w-full bg-gray-100 dark:bg-slate-800 rounded-full overflow-hidden">
                        <div
                          className={`h-full ${colors[priority as keyof typeof colors] || 'bg-gray-500'} rounded-full transition-all duration-1000`}
                          style={{ width: `${widthPercent}%` }}
                        ></div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Student completion rankings */}
          <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-amber-500" />
                <h3 className="text-sm font-bold text-gray-900 dark:text-white">Student Leaderboard (Task Completion Rates)</h3>
              </div>
            </div>
            
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-gray-100 dark:border-slate-800 text-gray-500 dark:text-gray-400 font-bold">
                    <th className="pb-3 pt-1 pl-2">Rank</th>
                    <th className="pb-3 pt-1">Student Name</th>
                    <th className="pb-3 pt-1">Department</th>
                    <th className="pb-3 pt-1 text-center">Total Tasks</th>
                    <th className="pb-3 pt-1 text-center">Completed</th>
                    <th className="pb-3 pt-1 text-right pr-2">Completion Rate</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 dark:divide-slate-800/50">
                  {analytics.studentStats.slice(0, 10).map((student, index) => {
                    let medal = '';
                    if (index === 0) medal = '🥇';
                    else if (index === 1) medal = '🥈';
                    else if (index === 2) medal = '🥉';

                    return (
                      <tr key={student.studentId} className="hover:bg-gray-50/50 dark:hover:bg-slate-800/30 transition-colors">
                        <td className="py-3.5 pl-2 font-bold text-gray-900 dark:text-white">
                          {medal ? medal : `#${index + 1}`}
                        </td>
                        <td className="py-3.5 font-semibold text-gray-900 dark:text-white">
                          {student.name}
                        </td>
                        <td className="py-3.5 text-gray-600 dark:text-gray-400">
                          {student.department}
                        </td>
                        <td className="py-3.5 text-center font-medium text-gray-800 dark:text-gray-200">
                          {student.totalTasks}
                        </td>
                        <td className="py-3.5 text-center font-medium text-emerald-600 dark:text-emerald-400">
                          {student.completedTasks}
                        </td>
                        <td className="py-3.5 text-right pr-2">
                          <div className="flex items-center justify-end gap-2">
                            <span className="font-bold text-gray-900 dark:text-white">{student.completionRate}%</span>
                            <div className="w-16 h-1.5 bg-gray-100 dark:bg-slate-800 rounded-full overflow-hidden shrink-0 hidden sm:block">
                              <div className="h-full bg-indigo-600" style={{ width: `${student.completionRate}%` }}></div>
                            </div>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                  {analytics.studentStats.length === 0 && (
                    <tr>
                      <td colSpan={6} className="text-center py-8 text-gray-500 dark:text-gray-400">
                        No students enrolled yet.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ----------------===================================---------------- */}
      {/*                            STUDENTS TAB                              */}
      {/* ------------------------------------------------------------------- */}
      {activeTab === 'students' && (
        <div className="space-y-4 animate-in fade-in duration-200">
          {/* Header & Search */}
          <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 p-4 rounded-2xl shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <h3 className="text-sm font-bold text-gray-900 dark:text-white flex items-center gap-1.5">
              <Users className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
              Registered Student Registry ({students.length})
            </h3>
            
            <div className="relative w-full sm:w-72">
              <input
                type="text"
                placeholder="Search students..."
                value={studentSearch}
                onChange={(e) => setStudentSearch(e.target.value)}
                className="w-full pl-9 pr-4 py-1.5 text-xs rounded-xl border border-gray-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all placeholder:text-gray-450"
              />
              <Search className="absolute left-3 top-2 w-3.5 h-3.5 text-gray-400" />
            </div>
          </div>

          {/* Student Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredStudents.map((student) => (
              <div
                key={student._id}
                className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 p-5 rounded-2xl shadow-sm hover:shadow-md transition-all flex flex-col gap-4 group hover:scale-[1.01]"
              >
                <div className="flex items-center gap-3">
                  <img
                    src={student.profileImage || `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(student.name)}`}
                    alt={student.name}
                    className="w-12 h-12 rounded-full object-cover border border-indigo-100 dark:border-slate-800 bg-indigo-50 dark:bg-indigo-950/20 shrink-0"
                    referrerPolicy="no-referrer"
                  />
                  <div className="min-w-0 flex-1">
                    <h4 className="text-sm font-bold text-gray-900 dark:text-white truncate group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                      {student.name}
                    </h4>
                    <span className="text-[10px] font-bold bg-slate-50 dark:bg-slate-850 text-slate-600 dark:text-slate-400 border border-slate-100 dark:border-slate-800 px-2.5 py-0.5 rounded-full inline-block mt-1">
                      {student.department} • Year {student.year}
                    </span>
                  </div>
                </div>

                <div className="space-y-1.5 text-xs border-t border-gray-50 dark:border-slate-850 pt-3 flex-1">
                  <div className="flex items-center gap-2 text-gray-600 dark:text-gray-400">
                    <Mail className="w-3.5 h-3.5 shrink-0 text-indigo-500" />
                    <span className="truncate">{student.email}</span>
                  </div>
                  <div className="flex items-center gap-2 text-gray-600 dark:text-gray-400">
                    <Phone className="w-3.5 h-3.5 shrink-0 text-indigo-500" />
                    <span>{student.phone}</span>
                  </div>
                  <div className="flex items-center gap-2 text-gray-600 dark:text-gray-400">
                    <Calendar className="w-3.5 h-3.5 shrink-0 text-indigo-500" />
                    <span>Enrolled: {new Date(student.createdAt).toLocaleDateString()}</span>
                  </div>
                </div>

                <div className="border-t border-gray-50 dark:border-slate-850 pt-3 flex justify-end">
                  <button
                    onClick={() => {
                      setConfirmDeleteId(student._id);
                      setConfirmDeleteName(student.name);
                    }}
                    className="flex items-center gap-1.5 text-[11px] font-semibold text-rose-600 hover:text-white border border-rose-100 dark:border-rose-900/50 hover:bg-rose-600 dark:hover:bg-rose-600/90 px-3 py-1.5 rounded-xl transition-all shadow-sm"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Deregister Student
                  </button>
                </div>
              </div>
            ))}

            {filteredStudents.length === 0 && (
              <div className="col-span-full bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 p-12 text-center text-gray-500 dark:text-gray-400 rounded-2xl">
                <Users className="w-12 h-12 mx-auto text-gray-300 mb-2" />
                <p className="text-sm font-semibold">No students matched search filters</p>
                <p className="text-xs text-gray-400 mt-1">Try refining your search keyword.</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ----------------===================================---------------- */}
      {/*                              TASKS TAB                               */}
      {/* ------------------------------------------------------------------- */}
      {activeTab === 'tasks' && (
        <div className="space-y-4 animate-in fade-in duration-200">
          {/* Header, Search & Filter row */}
          <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 p-4 rounded-2xl shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
            <h3 className="text-sm font-bold text-gray-900 dark:text-white flex items-center gap-1.5">
              <Bookmark className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
              Global Tasks Directory ({filteredTasks.length})
            </h3>
            
            <div className="flex flex-wrap items-center gap-2.5">
              {/* Search */}
              <div className="relative w-full sm:w-60">
                <input
                  type="text"
                  placeholder="Search title, student name..."
                  value={taskSearch}
                  onChange={(e) => setTaskSearch(e.target.value)}
                  className="w-full pl-9 pr-4 py-1.5 text-xs rounded-xl border border-gray-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all"
                />
                <Search className="absolute left-3 top-2 w-3.5 h-3.5 text-gray-400" />
              </div>

              {/* Priority Select */}
              <select
                value={taskFilterPriority}
                onChange={(e) => setTaskFilterPriority(e.target.value)}
                className="px-3 py-1.5 text-xs rounded-xl border border-gray-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-gray-700 dark:text-gray-300 cursor-pointer outline-none focus:ring-1 focus:ring-indigo-500"
              >
                <option value="">All Priorities</option>
                <option value="High">High</option>
                <option value="Medium">Medium</option>
                <option value="Low">Low</option>
              </select>

              {/* Status Select */}
              <select
                value={taskFilterStatus}
                onChange={(e) => setTaskFilterStatus(e.target.value)}
                className="px-3 py-1.5 text-xs rounded-xl border border-gray-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-gray-700 dark:text-gray-300 cursor-pointer outline-none focus:ring-1 focus:ring-indigo-500"
              >
                <option value="">All Statuses</option>
                <option value="Pending">Pending</option>
                <option value="Completed">Completed</option>
              </select>
            </div>
          </div>

          {/* Tasks table */}
          <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-gray-100 dark:border-slate-800 text-gray-500 dark:text-gray-400 font-bold bg-gray-50/50 dark:bg-slate-900/50">
                    <th className="p-3 pl-4">Student</th>
                    <th className="p-3">Task Details</th>
                    <th className="p-3">Category</th>
                    <th className="p-3">Priority</th>
                    <th className="p-3">Due Date</th>
                    <th className="p-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 dark:divide-slate-800/50">
                  {filteredTasks.map((task) => {
                    const isCompleted = task.status === 'Completed';
                    const priorityColors = {
                      High: 'bg-rose-50 text-rose-700 dark:bg-rose-950/20 dark:text-rose-400 border-rose-100 dark:border-rose-900/50',
                      Medium: 'bg-amber-50 text-amber-700 dark:bg-amber-950/20 dark:text-amber-400 border-amber-100 dark:border-amber-900/50',
                      Low: 'bg-sky-50 text-sky-700 dark:bg-sky-950/20 dark:text-sky-400 border-sky-100 dark:border-sky-900/50',
                    };

                    return (
                      <tr key={task._id} className="hover:bg-gray-50/50 dark:hover:bg-slate-800/20 transition-colors">
                        <td className="p-3.5 pl-4">
                          <p className="font-bold text-gray-950 dark:text-white">{task.studentName}</p>
                          <span className="text-[10px] text-gray-500 dark:text-gray-400 block">{task.studentDept}</span>
                        </td>
                        <td className="p-3.5 max-w-xs">
                          <p className={`font-semibold text-gray-900 dark:text-white truncate ${isCompleted ? 'line-through text-gray-400 dark:text-gray-500' : ''}`}>
                            {task.title}
                          </p>
                          {task.description && (
                            <span className="text-[10px] text-gray-500 dark:text-gray-400 block truncate mt-0.5">
                              {task.description}
                            </span>
                          )}
                        </td>
                        <td className="p-3.5 font-medium text-gray-700 dark:text-gray-300">
                          {task.category}
                        </td>
                        <td className="p-3.5">
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${priorityColors[task.priority as keyof typeof priorityColors]}`}>
                            {task.priority}
                          </span>
                        </td>
                        <td className="p-3.5 text-gray-600 dark:text-gray-400 font-medium">
                          {new Date(task.dueDate).toLocaleDateString()}
                        </td>
                        <td className="p-3.5">
                          <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold inline-flex items-center gap-1 ${isCompleted ? 'bg-emerald-50 text-emerald-700 border border-emerald-100' : 'bg-amber-50 text-amber-700 border border-amber-100'}`}>
                            <span className={`w-1.5 h-1.5 rounded-full ${isCompleted ? 'bg-emerald-600' : 'bg-amber-600'}`}></span>
                            {task.status}
                          </span>
                        </td>
                      </tr>
                    );
                  })}

                  {filteredTasks.length === 0 && (
                    <tr>
                      <td colSpan={6} className="text-center py-12 text-gray-500 dark:text-gray-400">
                        <Bookmark className="w-10 h-10 mx-auto text-gray-300 mb-2" />
                        <p className="text-xs font-semibold">No global tasks match filters</p>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ----------------===================================---------------- */}
      {/*                       CONFIRMATION DIALOG MODAL                      */}
      {/* ------------------------------------------------------------------- */}
      {confirmDeleteId && (
        <div className="fixed inset-0 z-[100] overflow-y-auto">
          {/* Backdrop */}
          <div className="fixed inset-0 bg-slate-950/40 backdrop-blur-xs" onClick={() => setConfirmDeleteId(null)}></div>
          
          <div className="flex min-h-full items-center justify-center p-4 text-center">
            <div className="relative w-full max-w-md transform overflow-hidden rounded-2xl bg-white dark:bg-slate-900 p-6 text-left align-middle shadow-2xl border border-gray-100 dark:border-slate-800 animate-in fade-in zoom-in-95 duration-150">
              <div className="flex items-center gap-3 text-rose-600">
                <AlertTriangle className="w-6 h-6 shrink-0" />
                <h3 className="text-base font-bold text-gray-900 dark:text-white">Deregister Student Profile?</h3>
              </div>
              
              <p className="text-xs text-gray-600 dark:text-gray-300 mt-3 leading-relaxed">
                Are you absolutely sure you want to deregister <strong className="text-gray-900 dark:text-white font-semibold">"{confirmDeleteName}"</strong>? This will permanently delete their account and CASCADE delete all of their {tasks.filter(t => t.studentId === confirmDeleteId).length} tasks.
              </p>
              
              <div className="bg-rose-50 dark:bg-rose-950/20 p-3 rounded-xl border border-rose-100 dark:border-rose-900/30 text-[10px] text-rose-700 dark:text-rose-400 font-semibold mt-4">
                WARNING: This action is destructive and cannot be undone.
              </div>

              <div className="flex justify-end gap-2 mt-6 border-t border-gray-100 dark:border-slate-800 pt-4">
                <button
                  onClick={() => setConfirmDeleteId(null)}
                  className="px-4 py-2 text-xs font-semibold rounded-xl border border-gray-200 dark:border-slate-800 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-slate-800 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={() => handleDeleteStudent(confirmDeleteId)}
                  className="px-4 py-2 text-xs font-semibold rounded-xl bg-rose-600 hover:bg-rose-700 text-white shadow-md shadow-rose-600/10 hover:shadow-rose-600/20 transition-all"
                  id="confirm-delete-student-btn"
                >
                  Deregister Student
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
