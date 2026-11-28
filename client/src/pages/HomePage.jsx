import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { 
  Terminal, BookOpen, Trophy, Zap, ArrowRight, CheckCircle2, 
  Target, Sparkles, Shield, Plane, Rocket, Atom, GraduationCap, ChevronRight, BarChart3 
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { EXAMS_CONFIG } from '../utils/constants';

export default function HomePage({ onOpenAuth, onOpenExamOnboarding }) {
  const { user } = useAuth();
  const navigate = useNavigate();

  const currentExamKey = user?.targetExam || 'GATE';
  const currentExamConfig = EXAMS_CONFIG[currentExamKey] || EXAMS_CONFIG.GATE;

  const totalSolved = (user?.solvedQuestions || []).filter(s => s.isCorrect).length;
  const examTotalQuestions = currentExamConfig.pyqCount || 540;
  const solvedPercent = Math.min(100, Math.round((totalSolved / examTotalQuestions) * 100));

  const getExamIcon = (id) => {
    switch (id) {
      case 'ISRO': return Rocket;
      case 'BARC': return Atom;
      case 'UGCNET': return GraduationCap;
      case 'NIELIT': return Shield;
      default: return Plane;
    }
  };

  const CurrentIcon = getExamIcon(currentExamKey);

  // ----------------------------------------------------------------------
  // SCENARIO 1: NOT LOGGED IN -> Clean LeetCode-Style Developer Landing
  // ----------------------------------------------------------------------
  if (!user) {
    return (
      <div className="max-w-6xl mx-auto px-4 py-12 sm:py-20 transition-colors">
        {/* Hero Section */}
        <div className="text-center max-w-3xl mx-auto space-y-5 mb-16">
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-600 dark:text-amber-400 text-xs font-bold">
            <Sparkles className="w-3.5 h-3.5" />
            <span>ExamSarthi • The National Multi-Exam Intelligence Platform</span>
          </div>

          <h1 className="text-4xl sm:text-6xl font-extrabold text-slate-900 dark:text-white tracking-tight leading-[1.15]">
            Master National Engineering Exams with <span className="text-amber-500">ExamSarthi</span>
          </h1>

          <p className="text-slate-600 dark:text-neutral-300 text-base sm:text-lg max-w-2xl mx-auto leading-relaxed">
            Your dedicated preparation mentor for <strong>GATE, ISRO, BARC, UGC NET & NIELIT</strong>. Continuous infinite-scroll problem sets, verified mathematical proofs, adaptive assessments, and live All-India competitive rankings.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-3">
            <Link
              to="/problems"
              className="flex items-center space-x-2 px-6 py-3 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-extrabold text-sm shadow-md transition-all hover:scale-[1.02]"
            >
              <span>Explore Problems</span>
              <ArrowRight className="w-4 h-4" />
            </Link>

            <button
              onClick={onOpenAuth}
              className="px-6 py-3 rounded-xl bg-slate-100 dark:bg-neutral-800 hover:bg-slate-200 dark:hover:bg-neutral-700 text-slate-800 dark:text-neutral-200 font-bold text-sm transition-all"
            >
              Sign In to Save Progress
            </button>
          </div>
        </div>

        {/* 4 Core Pillars */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-16">
          <div className="p-5 rounded-2xl bg-white dark:bg-[#262626] border border-slate-200 dark:border-neutral-800 shadow-sm flex flex-col justify-between">
            <div>
              <div className="w-10 h-10 rounded-xl bg-sky-500/10 text-sky-600 dark:text-sky-400 flex items-center justify-center mb-3">
                <BookOpen className="w-5 h-5" />
              </div>
              <h3 className="text-sm font-extrabold text-slate-900 dark:text-white mb-1">
                Authentic Question Banks
              </h3>
              <p className="text-xs text-slate-500 dark:text-neutral-400 leading-relaxed">
                Complete archive of previous year questions (2000–2026) covering all core syllabus disciplines.
              </p>
            </div>
            <Link to="/problems" className="mt-4 text-xs font-bold text-sky-600 dark:text-sky-400 flex items-center space-x-1 hover:underline">
              <span>View Problems</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="p-5 rounded-2xl bg-white dark:bg-[#262626] border border-slate-200 dark:border-neutral-800 shadow-sm flex flex-col justify-between">
            <div>
              <div className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mb-3">
                <CheckCircle2 className="w-5 h-5" />
              </div>
              <h3 className="text-sm font-extrabold text-slate-900 dark:text-white mb-1">
                100% Verified Proofs
              </h3>
              <p className="text-xs text-slate-500 dark:text-neutral-400 leading-relaxed">
                Step-by-step mathematical derivations for every question. Understand the exact formulas and traps.
              </p>
            </div>
            <Link to="/problems" className="mt-4 text-xs font-bold text-emerald-600 dark:text-emerald-400 flex items-center space-x-1 hover:underline">
              <span>Test Proofs</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="p-5 rounded-2xl bg-white dark:bg-[#262626] border border-slate-200 dark:border-neutral-800 shadow-sm flex flex-col justify-between">
            <div>
              <div className="w-10 h-10 rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400 flex items-center justify-center mb-3">
                <Trophy className="w-5 h-5" />
              </div>
              <h3 className="text-sm font-extrabold text-slate-900 dark:text-white mb-1">
                All-India Contests
              </h3>
              <p className="text-xs text-slate-500 dark:text-neutral-400 leading-relaxed">
                LeetCode-style national contests. Compete live with peers for real-time all-India ranks or take past mocks virtually.
              </p>
            </div>
            <Link to="/contest" className="mt-4 text-xs font-bold text-amber-600 dark:text-amber-400 flex items-center space-x-1 hover:underline">
              <span>View Contests</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="p-5 rounded-2xl bg-white dark:bg-[#262626] border border-slate-200 dark:border-neutral-800 shadow-sm flex flex-col justify-between">
            <div>
              <div className="w-10 h-10 rounded-xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 flex items-center justify-center mb-3">
                <Zap className="w-5 h-5" />
              </div>
              <h3 className="text-sm font-extrabold text-slate-900 dark:text-white mb-1">
                Adaptive Assessments
              </h3>
              <p className="text-xs text-slate-500 dark:text-neutral-400 leading-relaxed">
                Configurable duration, difficulty ratios, and practice with the official virtual scientific calculator.
              </p>
            </div>
            <Link to="/mock" className="mt-4 text-xs font-bold text-indigo-600 dark:text-indigo-400 flex items-center space-x-1 hover:underline">
              <span>Setup Mock</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>

        {/* Supported Examinations */}
        <div className="p-6 rounded-2xl bg-slate-50 dark:bg-[#202020] border border-slate-200 dark:border-neutral-800 text-center">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-neutral-400 mb-4">
            Unified Question Matrix Supporting 5 Major National Examinations
          </h3>
          <div className="flex flex-wrap items-center justify-center gap-3">
            {Object.values(EXAMS_CONFIG).map((ex) => (
              <div key={ex.id} className="flex items-center space-x-2 px-3.5 py-2 rounded-xl bg-white dark:bg-[#262626] border border-slate-200 dark:border-neutral-700 text-xs font-bold text-slate-800 dark:text-neutral-200 shadow-sm">
                <span>{ex.name}</span>
                <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-slate-100 dark:bg-neutral-800 text-slate-500">
                  {ex.pyqCount} Qs
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // ----------------------------------------------------------------------
  // SCENARIO 2: USER IS LOGGED IN -> Clean LeetCode Developer Dashboard
  // ----------------------------------------------------------------------
  return (
    <div className="max-w-6xl mx-auto px-4 py-8 space-y-6 transition-colors">
      {/* Target Exam Banner */}
      <div className="p-6 rounded-2xl bg-white dark:bg-[#262626] border border-slate-200 dark:border-neutral-800 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-center space-x-4">
          <div className="w-12 h-12 rounded-xl bg-amber-500/10 text-amber-500 flex items-center justify-center shrink-0">
            <CurrentIcon className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h1 className="text-lg font-extrabold text-slate-900 dark:text-white">
                {currentExamConfig.name} Hub
              </h1>
              <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-slate-100 dark:bg-neutral-800 text-slate-600 dark:text-neutral-400">
                {currentExamConfig.tag}
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-neutral-400 mt-0.5">
              Welcome back, <strong className="text-slate-800 dark:text-white">{user.username}</strong>. Solve problems or join upcoming contests to boost your all-India standing.
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-2.5">
          <button
            onClick={onOpenExamOnboarding}
            className="px-3.5 py-2 rounded-lg bg-slate-100 dark:bg-neutral-800 hover:bg-slate-200 dark:hover:bg-neutral-700 text-slate-700 dark:text-neutral-200 text-xs font-bold transition-colors flex items-center space-x-1.5"
          >
            <Target className="w-3.5 h-3.5 text-amber-500" />
            <span>Switch Exam Target</span>
          </button>

          <Link
            to="/problems"
            className="px-4 py-2 rounded-lg bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold transition-colors shadow-sm flex items-center space-x-1.5"
          >
            <span>Solve Problems</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>

      {/* 4 Action Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Link
          to="/problems"
          className="p-5 rounded-xl bg-white dark:bg-[#262626] border border-slate-200 dark:border-neutral-800 hover:border-amber-500 transition-colors shadow-sm flex flex-col justify-between group"
        >
          <div>
            <div className="w-9 h-9 rounded-lg bg-sky-500/10 text-sky-500 flex items-center justify-center mb-3 group-hover:scale-105 transition-transform">
              <BookOpen className="w-4 h-4" />
            </div>
            <h3 className="font-extrabold text-sm text-slate-900 dark:text-white mb-1 group-hover:text-amber-500 transition-colors">
              Problem Set
            </h3>
            <p className="text-xs text-slate-500 dark:text-neutral-400">
              Filtered previous year questions with step-by-step proofs.
            </p>
          </div>
          <span className="mt-4 text-xs font-bold text-sky-600 dark:text-sky-400 flex items-center space-x-1">
            <span>Browse {currentExamConfig.pyqCount} Qs</span>
            <ChevronRight className="w-3 h-3" />
          </span>
        </Link>

        <Link
          to="/contest"
          className="p-5 rounded-xl bg-white dark:bg-[#262626] border border-slate-200 dark:border-neutral-800 hover:border-amber-500 transition-colors shadow-sm flex flex-col justify-between group"
        >
          <div>
            <div className="w-9 h-9 rounded-lg bg-amber-500/10 text-amber-500 flex items-center justify-center mb-3 group-hover:scale-105 transition-transform">
              <Trophy className="w-4 h-4" />
            </div>
            <h3 className="font-extrabold text-sm text-slate-900 dark:text-white mb-1 group-hover:text-amber-500 transition-colors">
              National Contests
            </h3>
            <p className="text-xs text-slate-500 dark:text-neutral-400">
              Timed mock contests simulating real exam pressure.
            </p>
          </div>
          <span className="mt-4 text-xs font-bold text-amber-600 dark:text-amber-400 flex items-center space-x-1">
            <span>Join Contest Arena</span>
            <ChevronRight className="w-3 h-3" />
          </span>
        </Link>

        <Link
          to="/mock"
          className="p-5 rounded-xl bg-white dark:bg-[#262626] border border-slate-200 dark:border-neutral-800 hover:border-amber-500 transition-colors shadow-sm flex flex-col justify-between group"
        >
          <div>
            <div className="w-9 h-9 rounded-lg bg-indigo-500/10 text-indigo-500 flex items-center justify-center mb-3 group-hover:scale-105 transition-transform">
              <Zap className="w-4 h-4" />
            </div>
            <h3 className="font-extrabold text-sm text-slate-900 dark:text-white mb-1 group-hover:text-amber-500 transition-colors">
              Custom Mock
            </h3>
            <p className="text-xs text-slate-500 dark:text-neutral-400">
              Configure question ratio, timer & virtual calculator.
            </p>
          </div>
          <span className="mt-4 text-xs font-bold text-indigo-600 dark:text-indigo-400 flex items-center space-x-1">
            <span>Configure Test</span>
            <ChevronRight className="w-3 h-3" />
          </span>
        </Link>

        <Link
          to="/profile"
          className="p-5 rounded-xl bg-white dark:bg-[#262626] border border-slate-200 dark:border-neutral-800 hover:border-amber-500 transition-colors shadow-sm flex flex-col justify-between group"
        >
          <div>
            <div className="w-9 h-9 rounded-lg bg-emerald-500/10 text-emerald-500 flex items-center justify-center mb-3 group-hover:scale-105 transition-transform">
              <BarChart3 className="w-4 h-4" />
            </div>
            <h3 className="font-extrabold text-sm text-slate-900 dark:text-white mb-1 group-hover:text-amber-500 transition-colors">
              My Standing
            </h3>
            <p className="text-xs text-slate-500 dark:text-neutral-400">
              Review your solved progress and all-India rank.
            </p>
          </div>
          <span className="mt-4 text-xs font-bold text-emerald-600 dark:text-emerald-400 flex items-center space-x-1">
            <span>View Profile Stats</span>
            <ChevronRight className="w-3 h-3" />
          </span>
        </Link>
      </div>

      {/* Target Exam Subject Modules */}
      <div className="bg-white dark:bg-[#262626] rounded-xl border border-slate-200 dark:border-neutral-800 p-6 shadow-sm">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-neutral-700/80 mb-4">
          <div>
            <h2 className="text-sm font-extrabold text-slate-900 dark:text-white">
              {currentExamConfig.name} Curriculum Modules
            </h2>
            <p className="text-xs text-slate-500 dark:text-neutral-400">
              Click any discipline to instantly filter questions for that subject.
            </p>
          </div>
          <span className="text-xs font-mono font-bold text-slate-500">
            {currentExamConfig.subjects.length} Disciplines
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
          {currentExamConfig.subjects.map((sub, i) => (
            <Link
              key={sub.id || i}
              to={`/problems?subject=${encodeURIComponent(sub.name)}`}
              className="p-3 rounded-lg border border-slate-200 dark:border-neutral-700/80 hover:border-amber-500 dark:hover:border-amber-500 hover:bg-slate-50 dark:hover:bg-neutral-800 transition-all group"
            >
              <h4 className="font-bold text-xs text-slate-800 dark:text-neutral-200 group-hover:text-amber-500 transition-colors line-clamp-1">
                {sub.name}
              </h4>
              <span className="text-[10px] text-slate-400 dark:text-neutral-500">
                Practice PYQs →
              </span>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
