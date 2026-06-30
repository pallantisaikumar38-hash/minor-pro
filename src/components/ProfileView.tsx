import React, { useState, useEffect } from 'react';
import { User, Mail, Phone, BookOpen, GraduationCap, Calendar, Save, AlertTriangle, Sparkles, CheckCircle2 } from 'lucide-react';
import { Student } from '../types';
import { profileAPI } from '../api';

interface ProfileViewProps {
  user: Student | null;
  onProfileUpdated: (updatedUser: Student) => void;
}

export default function ProfileView({ user, onProfileUpdated }: ProfileViewProps) {
  const [name, setName] = useState('');
  const [department, setDepartment] = useState('');
  const [year, setYear] = useState('');
  const [phone, setPhone] = useState('');
  const [profileImage, setProfileImage] = useState('');
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    if (user) {
      setName(user.name);
      setDepartment(user.department);
      setYear(user.year);
      setPhone(user.phone);
      setProfileImage(user.profileImage || '');
    }
  }, [user]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');

    if (!name.trim() || !department.trim() || !year.trim() || !phone.trim()) {
      setError('All profile fields are required.');
      setLoading(false);
      return;
    }

    try {
      const response = await profileAPI.update({
        name: name.trim(),
        department: department.trim(),
        year: year.trim(),
        phone: phone.trim(),
        profileImage: profileImage.trim(),
      });
      onProfileUpdated(response.student);
      setSuccess('Profile updated successfully!');
      
      // Auto-fade success message
      setTimeout(() => setSuccess(''), 3000);
    } catch (err: any) {
      console.error('Profile update error:', err);
      setError(err.response?.data?.message || 'Failed to update profile settings.');
    } finally {
      setLoading(false);
    }
  };

  const generateRandomAvatar = () => {
    const randomSeed = Math.random().toString(36).substring(7);
    const newAvatar = `https://api.dicebear.com/7.x/adventurer/svg?seed=${randomSeed}`;
    setProfileImage(newAvatar);
  };

  const defaultAvatar = `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(user?.name || 'Student')}`;

  return (
    <div className="max-w-3xl mx-auto" id="student-profile-panel">
      <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-3xl overflow-hidden shadow-sm flex flex-col">
        
        {/* Banner */}
        <div className="h-32 bg-gradient-to-r from-indigo-500 via-purple-500 to-indigo-600 relative shrink-0">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_120%,rgba(255,255,255,0.1),transparent_40%)]"></div>
        </div>

        {/* Form Body */}
        <div className="px-6 pb-8 -mt-12 relative flex-1">
          <form onSubmit={handleSubmit} className="space-y-6">
            
            {/* Header Avatar Row */}
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div className="flex items-end gap-4">
                <div className="relative group shrink-0">
                  <img
                    src={profileImage || defaultAvatar}
                    alt={user?.name || 'Student'}
                    className="w-24 h-24 rounded-2xl object-cover border-4 border-white dark:border-slate-900 bg-gray-50 shadow-md ring-1 ring-gray-100 dark:ring-slate-800"
                    referrerPolicy="no-referrer"
                    id="profile-avatar-display"
                  />
                </div>
                
                <div className="pb-1 min-w-0">
                  <h3 className="text-base font-bold text-gray-900 dark:text-white truncate">
                    {user?.name || 'Academic Student'}
                  </h3>
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                    {user?.email}
                  </p>
                </div>
              </div>

              {/* Generate avatar button */}
              <button
                type="button"
                onClick={generateRandomAvatar}
                className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-xl bg-indigo-50 text-indigo-600 dark:bg-indigo-950/40 dark:text-indigo-400 border border-indigo-100 dark:border-indigo-900/50 hover:bg-indigo-100 dark:hover:bg-indigo-950/60 transition-colors shadow-sm self-start sm:self-auto"
                id="btn-generate-avatar"
              >
                <Sparkles className="w-3.5 h-3.5" />
                Randomize Avatar
              </button>
            </div>

            {/* Alert messages */}
            {error && (
              <div className="p-4 bg-rose-50 dark:bg-rose-950/20 text-rose-600 dark:text-rose-400 text-xs font-semibold rounded-xl border border-rose-100 dark:border-rose-900/50 flex items-center gap-2">
                <AlertTriangle className="w-4.5 h-4.5 shrink-0" />
                {error}
              </div>
            )}

            {success && (
              <div className="p-4 bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 dark:text-emerald-400 text-xs font-semibold rounded-xl border border-emerald-100 dark:border-emerald-900/50 flex items-center gap-2">
                <CheckCircle2 className="w-4.5 h-4.5 shrink-0" />
                {success}
              </div>
            )}

            {/* Edit Fields Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 pt-4 border-t border-gray-100 dark:border-slate-850">
              
              {/* Name */}
              <div>
                <label className="block text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2">
                  Full Name
                </label>
                <div className="relative">
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 text-xs rounded-xl border border-gray-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all"
                    placeholder="e.g. Alex Mercer"
                    id="profile-name-input"
                  />
                  <User className="absolute left-3.5 top-3 w-4 h-4 text-gray-400" />
                </div>
              </div>

              {/* Email (Read Only) */}
              <div>
                <label className="block text-xs font-bold text-gray-400 dark:text-gray-500 uppercase tracking-wider mb-2">
                  Registered Email (Linked)
                </label>
                <div className="relative">
                  <input
                    type="email"
                    value={user?.email || ''}
                    disabled
                    className="w-full pl-10 pr-4 py-2.5 text-xs rounded-xl border border-gray-100 dark:border-slate-850 bg-gray-50/50 dark:bg-slate-900/20 text-gray-400 dark:text-gray-500 outline-none cursor-not-allowed"
                    id="profile-email-readonly"
                  />
                  <Mail className="absolute left-3.5 top-3 w-4 h-4 text-gray-400" />
                </div>
              </div>

              {/* Department */}
              <div>
                <label className="block text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2">
                  Department / Major
                </label>
                <div className="relative">
                  <input
                    type="text"
                    value={department}
                    onChange={(e) => setDepartment(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 text-xs rounded-xl border border-gray-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all"
                    placeholder="e.g. Computer Science Engineering"
                    id="profile-dept-input"
                  />
                  <BookOpen className="absolute left-3.5 top-3 w-4 h-4 text-gray-400" />
                </div>
              </div>

              {/* Year */}
              <div>
                <label className="block text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2">
                  Academic Year
                </label>
                <div className="relative">
                  <select
                    value={year}
                    onChange={(e) => setYear(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 text-xs rounded-xl border border-gray-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none cursor-pointer"
                    id="profile-year-select"
                  >
                    <option value="1">1st Year (Freshman)</option>
                    <option value="2">2nd Year (Sophomore)</option>
                    <option value="3">3rd Year (Junior)</option>
                    <option value="4">4th Year (Senior)</option>
                  </select>
                  <GraduationCap className="absolute left-3.5 top-3 w-4 h-4 text-gray-400 pointer-events-none" />
                </div>
              </div>

              {/* Mobile Number */}
              <div>
                <label className="block text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2">
                  Mobile Number
                </label>
                <div className="relative">
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 text-xs rounded-xl border border-gray-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all"
                    placeholder="e.g. +1 (555) 019-2834"
                    id="profile-phone-input"
                  />
                  <Phone className="absolute left-3.5 top-3 w-4 h-4 text-gray-400" />
                </div>
              </div>

              {/* Optional custom Avatar url field */}
              <div>
                <label className="block text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2">
                  Custom Avatar URL (Optional)
                </label>
                <input
                  type="url"
                  value={profileImage}
                  onChange={(e) => setProfileImage(e.target.value)}
                  className="w-full px-4 py-2.5 text-xs rounded-xl border border-gray-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all"
                  placeholder="https://example.com/my-photo.jpg"
                  id="profile-avatar-url-input"
                />
              </div>

            </div>

            {/* Footer Save Button */}
            <div className="flex justify-end pt-4 border-t border-gray-100 dark:border-slate-850">
              <button
                type="submit"
                disabled={loading}
                className="flex items-center gap-1.5 px-6 py-2.5 text-xs font-semibold rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white shadow-md shadow-indigo-600/10 hover:scale-[1.01] transition-all disabled:opacity-50 cursor-pointer"
                id="profile-submit-btn"
              >
                <Save className="w-4 h-4" />
                {loading ? 'Saving Profile...' : 'Save Profile Changes'}
              </button>
            </div>

          </form>
        </div>

      </div>
    </div>
  );
}
