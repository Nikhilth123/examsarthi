import React, { useState } from 'react';
import { X, User, Mail, Lock, Sparkles, ArrowRight, ShieldCheck, KeyRound, Terminal, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { api } from '../utils/api';

export default function AuthModal({ isOpen, onClose }) {
  // authMode: 'login' | 'register' | 'forgot'
  const [authMode, setAuthMode] = useState('login');
  const [identifier, setIdentifier] = useState(''); // username or email
  const [email, setEmail] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [loading, setLoading] = useState(false);

  const { login, register } = useAuth();

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');
    setLoading(true);

    try {
      if (authMode === 'register') {
        if (!username.trim() || !email.trim()) {
          setError('Please provide your username and valid email.');
          setLoading(false);
          return;
        }
        const res = await register(username.trim(), email.trim(), password);
        if (res.success) {
          onClose();
        } else {
          setError(res.error || 'Registration failed. Please check details.');
        }
      } else if (authMode === 'forgot') {
        if (!identifier.trim()) {
          setError('Please enter your username or registered email.');
          setLoading(false);
          return;
        }
        if (password.length < 4) {
          setError('New password must be at least 4 characters long.');
          setLoading(false);
          return;
        }
        if (password !== confirmPassword) {
          setError('Passwords do not match. Please re-enter.');
          setLoading(false);
          return;
        }

        const res = await api.forgotPassword(identifier.trim(), password);
        if (res.success) {
          setSuccessMsg(res.message || 'Password reset successfully! Logging you in...');
          // Automatically log the user in with their new password
          const loginRes = await login(identifier.trim(), password);
          if (loginRes.success) {
            setTimeout(() => {
              onClose();
            }, 1000);
          } else {
            setAuthMode('login');
          }
        } else {
          setError(res.error || 'Failed to reset password. Please verify your username or email.');
        }
      } else {
        if (!identifier.trim()) {
          setError('Please enter your username or email.');
          setLoading(false);
          return;
        }
        const res = await login(identifier.trim(), password);
        if (res.success) {
          onClose();
        } else {
          setError(res.error || 'Authentication failed. Please verify credentials.');
        }
      }
    } catch (err) {
      setError('Connection error with authentication server.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4 animate-in fade-in duration-200">
      <div className="bg-white dark:bg-[#1e1e1e] rounded-2xl border border-slate-200 dark:border-neutral-800 shadow-2xl w-full max-w-md overflow-hidden relative text-slate-900 dark:text-neutral-100 transition-colors">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-lg hover:bg-slate-100 dark:hover:bg-neutral-800 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="p-7">
          {/* Header */}
          <div className="text-center mb-6">
            <div className="w-11 h-11 rounded-xl bg-amber-500 text-white flex items-center justify-center mx-auto mb-3 shadow-md">
              {authMode === 'forgot' ? (
                <KeyRound className="w-5 h-5 stroke-[2.5]" />
              ) : (
                <Terminal className="w-5 h-5 stroke-[2.5]" />
              )}
            </div>
            <h3 className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
              {authMode === 'register'
                ? 'Join ExamSarthi'
                : authMode === 'forgot'
                ? 'Reset Password'
                : 'Sign In to ExamSarthi'}
            </h3>
            <p className="text-xs text-slate-500 dark:text-neutral-400 mt-1">
              {authMode === 'register'
                ? 'Save your progress across GATE, ISRO, BARC, UGC NET & NIELIT'
                : authMode === 'forgot'
                ? 'Enter your username or email and choose your new password'
                : 'Access 27-year question banks, verified proofs, and real-time ranks'}
            </p>
          </div>

          {/* Admin Credentials Quick Hint */}
          {authMode === 'login' && (
            <div className="mb-4 p-3 rounded-xl bg-amber-500/10 border border-amber-500/20 text-xs flex items-center justify-between text-amber-800 dark:text-amber-300">
              <div className="flex items-center space-x-2">
                <ShieldCheck className="w-4 h-4 text-amber-500 flex-shrink-0" />
                <span>
                  Admin: <strong className="font-mono">nikhilth121</strong> • Pass: <strong className="font-mono">123456</strong>
                </span>
              </div>
              <button
                type="button"
                onClick={() => {
                  setIdentifier('nikhilth121');
                  setPassword('123456');
                }}
                className="text-[11px] font-bold text-amber-600 dark:text-amber-400 underline hover:opacity-80"
              >
                Auto-fill
              </button>
            </div>
          )}

          {error && (
            <div className="mb-4 p-3 rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 text-xs font-medium">
              {error}
            </div>
          )}

          {successMsg && (
            <div className="mb-4 p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300 text-xs font-medium flex items-center space-x-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-500 flex-shrink-0" />
              <span>{successMsg}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {authMode === 'register' && (
              <>
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-neutral-300 mb-1.5">
                    Username
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                    <input
                      type="text"
                      required
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      placeholder="e.g. rahul_gate26"
                      className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-300 dark:border-neutral-700 bg-slate-50 dark:bg-neutral-900 text-xs text-slate-900 dark:text-white focus:border-amber-500 outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-neutral-300 mb-1.5">
                    Email Address
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="rahul@example.com"
                      className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-300 dark:border-neutral-700 bg-slate-50 dark:bg-neutral-900 text-xs text-slate-900 dark:text-white focus:border-amber-500 outline-none"
                    />
                  </div>
                </div>
              </>
            )}

            {authMode !== 'register' && (
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-neutral-300 mb-1.5">
                  {authMode === 'forgot' ? 'Username or Registered Email' : 'Username or Email'}
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                  <input
                    type="text"
                    required
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    placeholder={authMode === 'forgot' ? 'Enter username or email' : 'Enter your username or email'}
                    className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-300 dark:border-neutral-700 bg-slate-50 dark:bg-neutral-900 text-xs text-slate-900 dark:text-white focus:border-amber-500 outline-none"
                  />
                </div>
              </div>
            )}

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-bold text-slate-700 dark:text-neutral-300">
                  {authMode === 'forgot' ? 'New Password' : 'Password'}
                </label>
                {authMode === 'login' && (
                  <button
                    type="button"
                    onClick={() => {
                      setAuthMode('forgot');
                      setError('');
                      setSuccessMsg('');
                    }}
                    className="text-[11px] font-bold text-amber-500 hover:text-amber-400 hover:underline transition-colors"
                  >
                    Forgot Password?
                  </button>
                )}
              </div>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={authMode === 'forgot' ? 'Enter at least 4 characters' : '••••••••'}
                  className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-300 dark:border-neutral-700 bg-slate-50 dark:bg-neutral-900 text-xs text-slate-900 dark:text-white focus:border-amber-500 outline-none"
                />
              </div>
            </div>

            {authMode === 'forgot' && (
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-neutral-300 mb-1.5">
                  Confirm New Password
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                  <input
                    type="password"
                    required
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Repeat new password"
                    className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-300 dark:border-neutral-700 bg-slate-50 dark:bg-neutral-900 text-xs text-slate-900 dark:text-white focus:border-amber-500 outline-none"
                  />
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-xl bg-amber-500 hover:bg-amber-600 disabled:opacity-50 text-white font-extrabold text-xs shadow-md transition-all flex items-center justify-center space-x-2"
            >
              <span>
                {loading
                  ? 'Verifying with ExamSarthi...'
                  : authMode === 'register'
                  ? 'Register Account'
                  : authMode === 'forgot'
                  ? 'Reset Password & Sign In'
                  : 'Sign In'}
              </span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          {/* Mode Toggles */}
          <div className="mt-5 pt-4 border-t border-slate-100 dark:border-neutral-800 text-center space-y-2">
            {authMode === 'forgot' ? (
              <button
                type="button"
                onClick={() => {
                  setAuthMode('login');
                  setError('');
                  setSuccessMsg('');
                }}
                className="text-xs font-bold text-amber-500 hover:underline transition-all"
              >
                ← Back to Sign In
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setAuthMode(authMode === 'register' ? 'login' : 'register');
                  setError('');
                  setSuccessMsg('');
                }}
                className="text-xs font-bold text-amber-600 dark:text-amber-400 hover:underline transition-all"
              >
                {authMode === 'register'
                  ? 'Already have an account? Sign In here'
                  : "Don't have an account? Create one now"}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
