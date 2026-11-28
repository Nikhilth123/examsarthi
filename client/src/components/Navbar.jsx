import React, { useState } from 'react';
import { NavLink, Link, useNavigate } from 'react-router-dom';
import { 
  Code2, Terminal, BookOpen, Trophy, Sparkles, Sun, Moon, 
  LogIn, LogOut, User as UserIcon, Settings, Target, ChevronDown, CheckCircle2 
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { EXAMS_CONFIG } from '../utils/constants';

export default function Navbar({ onOpenAuth, onOpenExamOnboarding }) {
  const { user, logout } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);

  const currentExamConfig = EXAMS_CONFIG[user?.targetExam] || EXAMS_CONFIG.GATE;

  const navLinkClass = ({ isActive }) => 
    `px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors flex items-center space-x-1.5 ${
      isActive 
        ? 'text-slate-900 dark:text-white font-bold bg-slate-100 dark:bg-neutral-800' 
        : 'text-slate-600 dark:text-neutral-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-50 dark:hover:bg-neutral-900'
    }`;

  return (
    <header className="sticky top-0 z-40 bg-white/95 dark:bg-[#1a1a1a]/95 backdrop-blur-md border-b border-slate-200 dark:border-neutral-800 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between h-14">
          {/* Left: Brand Logo & Main Nav */}
          <div className="flex items-center space-x-6 sm:space-x-8">
            <Link to="/" className="flex items-center space-x-2.5 group">
              <div className="w-8 h-8 rounded-lg bg-amber-500 dark:bg-amber-500 text-white flex items-center justify-center font-black text-sm shadow-sm group-hover:scale-105 transition-transform">
                <Terminal className="w-4 h-4 stroke-[2.5]" />
              </div>
              <div className="flex items-center space-x-1.5">
                <span className="font-extrabold text-base tracking-tight text-slate-900 dark:text-white">
                  ExamSarthi
                </span>
                <span className="text-[10px] font-mono font-bold px-1.5 py-0.5 rounded bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20">
                  EXAMS
                </span>
              </div>
            </Link>

            {/* LeetCode-Style Nav Links */}
            <nav className="hidden md:flex items-center space-x-1">
              <NavLink to="/problems" className={navLinkClass}>
                <span>Problems</span>
              </NavLink>

              <NavLink to="/contest" className={navLinkClass}>
                <span>Contest</span>
              </NavLink>

              <NavLink to="/mock" className={navLinkClass}>
                <span>Mock Test</span>
              </NavLink>

              {user && (
                <NavLink to="/history" className={navLinkClass}>
                  <span>Submissions</span>
                </NavLink>
              )}
            </nav>
          </div>

          {/* Right: Target Exam Badge, Theme Switcher & User Profile Menu */}
          <div className="flex items-center space-x-3">
            {/* Target Exam Pill */}
            {user ? (
              <button
                onClick={onOpenExamOnboarding}
                className="flex items-center space-x-1.5 px-2.5 py-1 rounded-md text-xs font-semibold bg-slate-100 dark:bg-neutral-800 hover:bg-slate-200 dark:hover:bg-neutral-700 text-slate-700 dark:text-neutral-200 border border-slate-200 dark:border-neutral-700 transition-colors"
                title="Change your target examination"
              >
                <Target className="w-3.5 h-3.5 text-amber-500" />
                <span className="hidden sm:inline text-slate-400 dark:text-neutral-500">Target:</span>
                <span className="font-bold">{currentExamConfig.name}</span>
                <ChevronDown className="w-3 h-3 text-slate-400" />
              </button>
            ) : (
              <button
                onClick={onOpenExamOnboarding}
                className="hidden sm:flex items-center space-x-1 px-2.5 py-1 rounded-md text-xs font-medium text-slate-600 dark:text-neutral-400 hover:text-slate-900 dark:hover:text-white"
              >
                <Target className="w-3.5 h-3.5 text-amber-500" />
                <span>5 Exams Supported</span>
              </button>
            )}

            {/* Dark / Light Mode Toggle */}
            <button
              onClick={toggleTheme}
              title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              className="p-1.5 rounded-lg text-slate-500 dark:text-neutral-400 hover:text-slate-800 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-neutral-800 transition-colors"
            >
              {isDark ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4" />}
            </button>

            {/* User Account / Auth Actions */}
            {user ? (
              <div className="relative">
                <button
                  onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                  className="flex items-center space-x-2 p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-neutral-800 transition-colors"
                >
                  <div className="w-7 h-7 rounded-md bg-slate-200 dark:bg-neutral-700 overflow-hidden border border-slate-300 dark:border-neutral-600 flex items-center justify-center">
                    {user.avatar ? (
                      <img src={user.avatar} alt="Avatar" className="w-full h-full object-cover" />
                    ) : (
                      <span className="text-xs font-bold text-slate-700 dark:text-neutral-200">
                        {user.username ? user.username[0].toUpperCase() : 'U'}
                      </span>
                    )}
                  </div>
                  <span className="hidden md:inline text-xs font-semibold text-slate-700 dark:text-neutral-300 max-w-[100px] truncate">
                    {user.username}
                  </span>
                  <ChevronDown className="w-3 h-3 text-slate-400" />
                </button>

                {/* Dropdown Menu */}
                {userDropdownOpen && (
                  <div 
                    onMouseLeave={() => setUserDropdownOpen(false)}
                    className="absolute right-0 mt-1.5 w-52 bg-white dark:bg-[#262626] rounded-xl border border-slate-200 dark:border-neutral-700 shadow-xl py-1.5 text-xs z-50 animate-in fade-in duration-100"
                  >
                    <div className="px-3.5 py-2 border-b border-slate-100 dark:border-neutral-700/80">
                      <p className="font-bold text-slate-900 dark:text-white truncate">{user.username}</p>
                      <p className="text-[11px] text-slate-500 dark:text-neutral-400 truncate font-mono">{user.email}</p>
                      <span className="inline-block mt-1 text-[10px] font-bold px-1.5 py-0.2 rounded bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20">
                        Target: {currentExamConfig.name}
                      </span>
                    </div>

                    <Link
                      to="/profile"
                      onClick={() => setUserDropdownOpen(false)}
                      className="flex items-center space-x-2 px-3.5 py-2 text-slate-700 dark:text-neutral-200 hover:bg-slate-50 dark:hover:bg-neutral-800 transition-colors"
                    >
                      <UserIcon className="w-3.5 h-3.5 text-slate-400" />
                      <span>My Profile & Standing</span>
                    </Link>

                    <Link
                      to="/history"
                      onClick={() => setUserDropdownOpen(false)}
                      className="flex items-center space-x-2 px-3.5 py-2 text-slate-700 dark:text-neutral-200 hover:bg-slate-50 dark:hover:bg-neutral-800 transition-colors"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5 text-slate-400" />
                      <span>Submissions History</span>
                    </Link>

                    <Link
                      to="/settings"
                      onClick={() => setUserDropdownOpen(false)}
                      className="flex items-center space-x-2 px-3.5 py-2 text-slate-700 dark:text-neutral-200 hover:bg-slate-50 dark:hover:bg-neutral-800 transition-colors"
                    >
                      <Settings className="w-3.5 h-3.5 text-slate-400" />
                      <span>Settings & Target Exam</span>
                    </Link>

                    <div className="border-t border-slate-100 dark:border-neutral-700/80 my-1" />

                    <button
                      onClick={() => {
                        setUserDropdownOpen(false);
                        logout();
                        navigate('/');
                      }}
                      className="w-full flex items-center space-x-2 px-3.5 py-2 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 text-left transition-colors"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      <span>Sign Out</span>
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <button
                onClick={onOpenAuth}
                className="flex items-center space-x-1.5 px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold transition-all shadow-sm"
              >
                <LogIn className="w-3.5 h-3.5" />
                <span>Sign In</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
