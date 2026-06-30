import React, { useState } from 'react';
import { Mail, Lock, User, Phone, BookOpen, GraduationCap, ArrowRight, ShieldCheck, AlertTriangle, CheckCircle, GraduationCap as GradIcon } from 'lucide-react';
import { authAPI } from '../api';
import { Student } from '../types';

interface AuthPageProps {
  onAuthSuccess: (token: string, student: Student) => void;
}

export default function AuthPage({ onAuthSuccess }: AuthPageProps) {
  const [isLogin, setIsLogin] = useState(true);
  const [isAdminLogin, setIsAdminLogin] = useState(false);
  
  // Login Form States
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  
  // Register Form States
  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regDepartment, setRegDepartment] = useState('Computer Science');
  const [regYear, setRegYear] = useState('1');
  const [regPhone, setRegPhone] = useState('');

  // Status indicators
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');

    if (!loginEmail || !loginPassword) {
      setError('Please provide both email and password.');
      setLoading(false);
      return;
    }

    try {
      const response = await authAPI.login({
        email: loginEmail.trim(),
        password: loginPassword,
      });

      setSuccess('Logged in successfully! Redirecting...');
      setTimeout(() => {
        onAuthSuccess(response.token, response.student);
      }, 1000);
    } catch (err: any) {
      console.error('Login failure:', err);
      setError(err.response?.data?.message || 'Invalid credentials. Please verify your email and password.');
    } finally {
      setLoading(false);
    }
  };

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');

    if (!regName.trim() || !regEmail.trim() || !regPassword || !regDepartment || !regPhone.trim()) {
      setError('Please complete all required registration fields.');
      setLoading(false);
      return;
    }

    try {
      const response = await authAPI.register({
        name: regName.trim(),
        email: regEmail.trim(),
        password: regPassword,
        department: regDepartment,
        year: regYear,
        phone: regPhone.trim(),
      });

      setSuccess('Account registered successfully! Logging you in...');
      setTimeout(() => {
        onAuthSuccess(response.token, response.student);
      }, 1000);
    } catch (err: any) {
      console.error('Registration failure:', err);
      setError(err.response?.data?.message || 'Registration failed. Email might already be registered.');
    } finally {
      setLoading(false);
    }
  };

  const toggleLoginType = (isAdmin: boolean) => {
    setIsAdminLogin(isAdmin);
    setError('');
    if (isAdmin) {
      setLoginEmail('admin@stms.com');
      setLoginPassword('admin123');
    } else {
      setLoginEmail('');
      setLoginPassword('');
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col justify-center py-12 sm:px-6 lg:px-8 transition-colors duration-300">
      
      {/* Brand Header */}
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center">
        <div className="mx-auto h-12 w-12 rounded-2xl bg-indigo-600 flex items-center justify-center text-white shadow-lg shadow-indigo-600/10">
          <GradIcon className="w-7 h-7" />
        </div>
        <h2 className="mt-4 text-xl font-black text-gray-900 dark:text-white tracking-tight">
          Student Task Management
        </h2>
        <p className="mt-1 text-xs text-gray-500 dark:text-gray-400 font-medium">
          Organize your assignments, track project deadlines, and view analytics.
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white dark:bg-slate-900 py-8 px-4 border border-gray-200 dark:border-slate-800 shadow-xl rounded-3xl sm:px-10 transition-colors duration-300">
          
          {/* Auth Tab Segments */}
          <div className="flex border-b border-gray-100 dark:border-slate-800 pb-5 mb-6">
            <button
              onClick={() => { setIsLogin(true); toggleLoginType(false); }}
              className={`flex-1 text-center pb-2.5 text-xs font-bold border-b-2 transition-all cursor-pointer
                ${isLogin && !isAdminLogin
                  ? 'border-indigo-600 text-indigo-600 dark:text-indigo-400'
                  : 'border-transparent text-gray-450 hover:text-gray-700 dark:hover:text-gray-300'}
              `}
              id="auth-tab-student-login"
            >
              Student Sign In
            </button>
            <button
              onClick={() => { setIsLogin(true); toggleLoginType(true); }}
              className={`flex-1 text-center pb-2.5 text-xs font-bold border-b-2 transition-all cursor-pointer
                ${isLogin && isAdminLogin
                  ? 'border-indigo-600 text-indigo-600 dark:text-indigo-400'
                  : 'border-transparent text-gray-450 hover:text-gray-700 dark:hover:text-gray-300'}
              `}
              id="auth-tab-admin-login"
            >
              Admin Portal
            </button>
            <button
              onClick={() => { setIsLogin(false); setError(''); }}
              className={`flex-1 text-center pb-2.5 text-xs font-bold border-b-2 transition-all cursor-pointer
                ${!isLogin
                  ? 'border-indigo-600 text-indigo-600 dark:text-indigo-400'
                  : 'border-transparent text-gray-450 hover:text-gray-700 dark:hover:text-gray-300'}
              `}
              id="auth-tab-register"
            >
              Enroll Profile
            </button>
          </div>

          {/* Messages */}
          {error && (
            <div className="mb-5 p-3.5 bg-rose-50 dark:bg-rose-950/20 border border-rose-100 dark:border-rose-900/40 text-rose-600 dark:text-rose-450 rounded-2xl text-xs font-semibold flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              {error}
            </div>
          )}

          {success && (
            <div className="mb-5 p-3.5 bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-100 dark:border-emerald-900/40 text-emerald-600 dark:text-emerald-450 rounded-2xl text-xs font-semibold flex items-center gap-2">
              <CheckCircle className="w-4 h-4 shrink-0 animate-bounce" />
              {success}
            </div>
          )}

          {/* Admin Credentials Help Banner */}
          {isLogin && isAdminLogin && (
            <div className="mb-5 p-3 bg-indigo-50/50 dark:bg-indigo-950/20 border border-indigo-100 dark:border-indigo-950 text-[11px] text-indigo-600 dark:text-indigo-400 rounded-xl leading-relaxed">
              <p className="font-bold">🔑 System Seed Admin Credentials:</p>
              <p className="mt-1">Email: <code className="bg-indigo-100/60 dark:bg-indigo-950/80 px-1 py-0.2 rounded font-mono">admin@stms.com</code></p>
              <p>Password: <code className="bg-indigo-100/60 dark:bg-indigo-950/80 px-1 py-0.2 rounded font-mono font-bold">admin123</code></p>
            </div>
          )}

          {/* SIGN IN FORM */}
          {isLogin ? (
            <form onSubmit={handleLoginSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2">
                  Email Address
                </label>
                <div className="relative">
                  <input
                    type="email"
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                    required
                    placeholder="e.g. student@stms.com"
                    className="w-full pl-10 pr-4 py-2.5 text-xs rounded-xl border border-gray-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all placeholder:text-gray-400"
                    id="login-email-input"
                  />
                  <Mail className="absolute left-3.5 top-3 w-4 h-4 text-gray-400" />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2">
                  Password
                </label>
                <div className="relative">
                  <input
                    type="password"
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    required
                    placeholder="••••••••"
                    className="w-full pl-10 pr-4 py-2.5 text-xs rounded-xl border border-gray-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all placeholder:text-gray-450"
                    id="login-password-input"
                  />
                  <Lock className="absolute left-3.5 top-3 w-4 h-4 text-gray-400" />
                </div>
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full flex items-center justify-center gap-1.5 py-2.5 px-4 rounded-xl text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 shadow-md shadow-indigo-600/10 hover:scale-[1.01] transition-all disabled:opacity-50 cursor-pointer"
                  id="login-submit-btn"
                >
                  {loading ? (
                    <div className="w-4.5 h-4.5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  ) : (
                    <>
                      {isAdminLogin ? 'Enter Admin Panel' : 'Sign In'}
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </div>
            </form>
          ) : (
            /* ENROLL PROFILE / REGISTRATION FORM */
            <form onSubmit={handleRegisterSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2">
                  Full Name *
                </label>
                <div className="relative">
                  <input
                    type="text"
                    value={regName}
                    onChange={(e) => setRegName(e.target.value)}
                    required
                    placeholder="Alex Mercer"
                    className="w-full pl-10 pr-4 py-2.5 text-xs rounded-xl border border-gray-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all placeholder:text-gray-400"
                    id="register-name-input"
                  />
                  <User className="absolute left-3.5 top-3 w-4 h-4 text-gray-400" />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2">
                  Email Address *
                </label>
                <div className="relative">
                  <input
                    type="email"
                    value={regEmail}
                    onChange={(e) => setRegEmail(e.target.value)}
                    required
                    placeholder="alex@stms.com"
                    className="w-full pl-10 pr-4 py-2.5 text-xs rounded-xl border border-gray-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all placeholder:text-gray-400"
                    id="register-email-input"
                  />
                  <Mail className="absolute left-3.5 top-3 w-4 h-4 text-gray-400" />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2">
                  Password *
                </label>
                <div className="relative">
                  <input
                    type="password"
                    value={regPassword}
                    onChange={(e) => setRegPassword(e.target.value)}
                    required
                    placeholder="Min 6 characters"
                    className="w-full pl-10 pr-4 py-2.5 text-xs rounded-xl border border-gray-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all placeholder:text-gray-450"
                    id="register-password-input"
                  />
                  <Lock className="absolute left-3.5 top-3 w-4 h-4 text-gray-400" />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2">
                    Department *
                  </label>
                  <select
                    value={regDepartment}
                    onChange={(e) => setRegDepartment(e.target.value)}
                    className="w-full px-3 py-2.5 text-xs rounded-xl border border-gray-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none cursor-pointer"
                    id="register-dept-select"
                  >
                    <option value="Computer Science">Computer Science</option>
                    <option value="Information Tech">Information Tech</option>
                    <option value="Electrical Eng">Electrical Eng</option>
                    <option value="Mechanical Eng">Mechanical Eng</option>
                    <option value="Civil Engineering">Civil Engineering</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2">
                    Academic Year *
                  </label>
                  <select
                    value={regYear}
                    onChange={(e) => setRegYear(e.target.value)}
                    className="w-full px-3 py-2.5 text-xs rounded-xl border border-gray-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none cursor-pointer"
                    id="register-year-select"
                  >
                    <option value="1">1st Year</option>
                    <option value="2">2nd Year</option>
                    <option value="3">3rd Year</option>
                    <option value="4">4th Year</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2">
                  Mobile Number *
                </label>
                <div className="relative">
                  <input
                    type="tel"
                    value={regPhone}
                    onChange={(e) => setRegPhone(e.target.value)}
                    required
                    placeholder="+1 (555) 019-2834"
                    className="w-full pl-10 pr-4 py-2.5 text-xs rounded-xl border border-gray-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all placeholder:text-gray-400"
                    id="register-phone-input"
                  />
                  <Phone className="absolute left-3.5 top-3 w-4 h-4 text-gray-400" />
                </div>
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full flex items-center justify-center gap-1.5 py-2.5 px-4 rounded-xl text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 shadow-md shadow-indigo-600/10 hover:scale-[1.01] transition-all disabled:opacity-50 cursor-pointer"
                  id="register-submit-btn"
                >
                  {loading ? (
                    <div className="w-4.5 h-4.5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  ) : (
                    <>
                      Enroll & Join Portal
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </div>
            </form>
          )}

        </div>
      </div>
    </div>
  );
}
