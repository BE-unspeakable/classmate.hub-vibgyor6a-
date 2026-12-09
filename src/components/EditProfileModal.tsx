import React, { useState, useEffect } from 'react';
import { StudentAccount } from '../types';
import { storageService } from '../services/storageService';
import { 
  X, 
  User, 
  Check, 
  Sparkles, 
  AlertCircle, 
  Eye, 
  EyeOff, 
  Lock, 
  GraduationCap, 
  Smile,
  ShieldCheck
} from 'lucide-react';

interface EditProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser: StudentAccount | null;
  onUpdateProfile: (updated: StudentAccount) => void;
}

const AVATAR_PRESETS = [
  '🎓', '📚', '🚀', '⭐', '🦁', '🦉', '🧠', '🔬', 
  '⚽', '🎯', '🎨', '✏️', '💻', '🏆', '🌟', '⚡', 
  '🐱', '🐶', '🦄', '🌊'
];

export const EditProfileModal: React.FC<EditProfileModalProps> = ({
  isOpen,
  onClose,
  currentUser,
  onUpdateProfile,
}) => {
  const [fullName, setFullName] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [avatar, setAvatar] = useState('🎓');
  const [bio, setBio] = useState('');
  const [grade, setGrade] = useState('Class 6-A');
  const [error, setError] = useState<string | null>(null);
  const [isSaved, setIsSaved] = useState(false);

  // Sync state whenever modal opens or currentUser changes
  useEffect(() => {
    if (currentUser && isOpen) {
      setFullName(currentUser.fullName || '');
      setUsername(currentUser.username || '');
      setPassword(currentUser.password || '');
      setAvatar(currentUser.avatar || '🎓');
      setBio(currentUser.bio || '');
      setGrade(currentUser.grade || 'Class 6-A');
      setError(null);
      setIsSaved(false);
      setShowPassword(false);
    }
  }, [currentUser, isOpen]);

  // Handle ESC key press
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    if (isOpen) {
      window.addEventListener('keydown', handleKeyDown);
      // Prevent body scroll behind modal
      document.body.style.overflow = 'hidden';
    }
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = '';
    };
  }, [isOpen, onClose]);

  if (!isOpen || !currentUser) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const cleanFullName = fullName.trim();
    const cleanUsername = username.trim();
    const cleanPassword = password.trim();

    if (!cleanFullName) {
      setError('Full name cannot be empty.');
      return;
    }
    if (!cleanUsername) {
      setError('Username cannot be empty.');
      return;
    }
    if (cleanUsername.length < 3) {
      setError('Username must be at least 3 characters long.');
      return;
    }
    if (!cleanPassword) {
      setError('Password cannot be empty.');
      return;
    }

    // Check if username is taken by another account
    const allStudents = storageService.getStudents();
    const isTaken = allStudents.some(
      s => s.id !== currentUser.id && s.username.toLowerCase() === cleanUsername.toLowerCase()
    );
    if (isTaken) {
      setError('This username is already taken by another student. Please choose a different one.');
      return;
    }

    const updatedAccount: StudentAccount = {
      ...currentUser,
      fullName: cleanFullName,
      username: cleanUsername,
      password: cleanPassword,
      avatar: avatar.trim() || '🎓',
      bio: bio.trim(),
      grade: grade.trim() || 'Class 6-A',
    };

    onUpdateProfile(updatedAccount);
    setIsSaved(true);
    setTimeout(() => {
      setIsSaved(false);
      onClose();
    }, 600);
  };

  const isImageAvatar = avatar.startsWith('/') || avatar.startsWith('http');

  return (
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 md:p-6 bg-slate-950/70 backdrop-blur-sm overflow-y-auto overscroll-contain animate-fade-in"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="edit-profile-title"
    >
      {/* Dialog Box Container: Scalable across small phones, tablets, landscape, and desktop */}
      <div 
        className="relative w-full max-w-lg sm:max-w-xl max-h-[92dvh] sm:max-h-[85vh] my-auto flex flex-col bg-white rounded-2xl sm:rounded-3xl shadow-2xl border border-slate-200 overflow-hidden text-slate-800"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Sticky Header: Pinned at the top */}
        <div className="shrink-0 px-5 py-4 sm:px-6 sm:py-5 border-b border-slate-200 bg-white flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-600 shrink-0">
              <User className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h2 id="edit-profile-title" className="text-base sm:text-lg font-bold text-slate-900 truncate">
                Edit Student Profile
              </h2>
              <p className="text-xs text-slate-500 truncate">
                Update display name, password, or profile avatar
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-xl transition-colors shrink-0"
            title="Close dialog"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Modal Body: Allows full vertical scrolling across any small or landscape screen */}
        <div className="flex-1 overflow-y-auto overscroll-contain px-5 py-4 sm:px-6 sm:py-5 space-y-5">
          {/* Error Message */}
          {error && (
            <div className="p-3.5 bg-rose-50 border border-rose-200 text-rose-800 rounded-xl text-xs flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
              <span className="font-medium leading-relaxed">{error}</span>
            </div>
          )}

          {/* Live Preview Pill */}
          <div className="p-3.5 sm:p-4 rounded-2xl bg-gradient-to-r from-slate-900 to-indigo-950 text-white flex items-center gap-3.5 shadow-sm border border-slate-800">
            <div className="w-12 h-12 rounded-2xl bg-indigo-600/80 border border-indigo-400/40 flex items-center justify-center text-2xl shadow-sm shrink-0 overflow-hidden">
              {isImageAvatar ? (
                <img src={avatar} alt="Avatar" className="w-full h-full object-cover" />
              ) : (
                <span>{avatar || '🎓'}</span>
              )}
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <span className="text-sm font-bold text-white truncate">
                  {fullName || 'Your Name'}
                </span>
                <span className="text-[10px] font-semibold bg-indigo-500/30 text-indigo-200 border border-indigo-400/30 px-1.5 py-0.5 rounded">
                  {grade || 'Class 6-A'}
                </span>
              </div>
              <p className="text-xs text-slate-300 font-mono truncate">
                @{username || 'username'}
              </p>
            </div>
          </div>

          {/* Form Fields */}
          <form id="edit-profile-form" onSubmit={handleSubmit} className="space-y-4">
            {/* Full Name */}
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Full Name / Display Name
              </label>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="e.g. Reyansh Gupta, Adhya Sharma..."
                className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all font-medium text-slate-800"
                required
              />
            </div>

            {/* Username */}
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Username
              </label>
              <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 font-mono text-sm">
                  @
                </span>
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="username"
                  className="w-full pl-8 pr-3.5 py-2.5 text-sm bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all font-mono text-slate-800"
                  required
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                  Password
                </label>
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="text-xs text-indigo-600 hover:text-indigo-800 font-semibold flex items-center gap-1"
                >
                  {showPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  <span>{showPassword ? 'Hide' : 'Show'}</span>
                </button>
              </div>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter account password"
                  className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all text-slate-800"
                  required
                />
              </div>
            </div>

            {/* Grade / Class & Bio in 2 columns on tablet+ */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Class / Section
                </label>
                <input
                  type="text"
                  value={grade}
                  onChange={(e) => setGrade(e.target.value)}
                  placeholder="e.g. Class 6-A"
                  className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all text-slate-800"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Status / Motto
                </label>
                <input
                  type="text"
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  placeholder="e.g. Science enthusiast, Math wizard..."
                  className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all text-slate-800"
                />
              </div>
            </div>

            {/* Avatar Selection: Highly scrollable & responsive grid */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                  Choose Profile Avatar
                </label>
                <span className="text-[11px] text-slate-400">
                  Select icon or type custom emoji below
                </span>
              </div>

              {/* Grid of Avatars: Scales properly on small screens */}
              <div className="grid grid-cols-5 sm:grid-cols-10 gap-2 p-2 bg-slate-50 border border-slate-200 rounded-2xl max-h-36 overflow-y-auto overscroll-contain">
                {AVATAR_PRESETS.map((emoji) => (
                  <button
                    key={emoji}
                    type="button"
                    onClick={() => setAvatar(emoji)}
                    className={`h-10 rounded-xl text-lg flex items-center justify-center transition-all ${
                      avatar === emoji
                        ? 'bg-indigo-600 text-white shadow-sm ring-2 ring-indigo-400 scale-105 font-bold'
                        : 'bg-white hover:bg-slate-100 border border-slate-200/80 text-slate-700 hover:scale-105'
                    }`}
                    title={`Select ${emoji}`}
                  >
                    <span>{emoji}</span>
                  </button>
                ))}
              </div>

              {/* Custom Emoji / URL input option */}
              <div className="mt-2.5 flex items-center gap-2">
                <input
                  type="text"
                  value={avatar}
                  onChange={(e) => setAvatar(e.target.value)}
                  placeholder="Custom emoji or image url..."
                  className="flex-1 px-3 py-1.5 text-xs bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-500 font-mono"
                />
                <button
                  type="button"
                  onClick={() => setAvatar('/graduation-cap-avatar.svg')}
                  className="px-2.5 py-1.5 text-xs font-semibold text-indigo-600 hover:text-indigo-800 bg-indigo-50 hover:bg-indigo-100 rounded-lg transition-colors border border-indigo-200 shrink-0"
                >
                  Reset to Cap 🎓
                </button>
              </div>
            </div>
          </form>
        </div>

        {/* Sticky Footer: Pinned at bottom, always accessible even when scrolling */}
        <div className="shrink-0 px-5 py-3.5 sm:px-6 sm:py-4 border-t border-slate-200 bg-slate-50 flex items-center justify-between gap-3">
          <div className="hidden sm:flex items-center gap-1.5 text-xs text-slate-500">
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            <span>Changes save locally</span>
          </div>

          <div className="flex items-center gap-2.5 w-full sm:w-auto justify-end">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 sm:flex-none px-4 py-2.5 text-xs font-semibold text-slate-700 hover:text-slate-900 bg-white hover:bg-slate-100 border border-slate-300 rounded-xl transition-colors shadow-2xs"
            >
              Cancel
            </button>

            <button
              type="submit"
              form="edit-profile-form"
              disabled={isSaved}
              className={`flex-1 sm:flex-none px-5 py-2.5 text-xs font-bold rounded-xl shadow-md transition-all flex items-center justify-center gap-1.5 ${
                isSaved
                  ? 'bg-emerald-600 text-white'
                  : 'bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 text-white shadow-indigo-600/20'
              }`}
            >
              {isSaved ? (
                <>
                  <Check className="w-4 h-4 text-white" />
                  <span>Profile Saved!</span>
                </>
              ) : (
                <>
                  <span>Save Changes</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
