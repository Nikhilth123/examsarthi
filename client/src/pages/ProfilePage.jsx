import React, { useState, useEffect } from 'react';
import { 
  User, Award, CheckCircle2, Bookmark, Trophy, BarChart3, Star, Layers, Clock, 
  ArrowRight, ShieldCheck, BookOpen, AlertCircle, Sparkles, Settings, KeyRound, 
  Image, Check, Lock, Target, Plane, Rocket, Atom, GraduationCap, Shield 
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { api } from '../utils/api';
import QuestionCard from '../components/QuestionCard';
import { EXAMS_CONFIG } from '../utils/constants';

export default function ProfilePage({ onNavigateTab, onOpenExamOnboarding }) {
  const { user, updateUser, updateTargetExam } = useAuth();
  const [profileData, setProfileData] = useState(null);
  const [bookmarkedQuestions, setBookmarkedQuestions] = useState([]);
  const [loading, setLoading] = useState(true);

  // Tabs: 'overview' | 'bookmarks' | 'settings'
  const [activeSubTab, setActiveSubTab] = useState('overview');

  const [loadingBookmarks, setLoadingBookmarks] = useState(false);
  const [bookmarkSubjectFilter, setBookmarkSubjectFilter] = useState('All');

  // Settings State: Profile
  const [newUsername, setNewUsername] = useState(user?.username || '');
  const [selectedAvatar, setSelectedAvatar] = useState(user?.avatar || `https://api.dicebear.com/7.x/bottts/svg?seed=${user?.username || 'user'}`);
  const [selectedExamTarget, setSelectedExamTarget] = useState(user?.targetExam || 'GATE');
  const [profileMsg, setProfileMsg] = useState('');
  const [profileError, setProfileError] = useState('');
  const [savingProfile, setSavingProfile] = useState(false);

  // Settings State: Target Exam
  const [examMsg, setExamMsg] = useState('');
  const [examError, setExamError] = useState('');
  const [savingExam, setSavingExam] = useState(false);

  const avatarPresets = [
    `https://api.dicebear.com/7.x/bottts/svg?seed=${user?.username || 'nikhil'}`,
    `https://api.dicebear.com/7.x/bottts/svg?seed=Aspirant26`,
    `https://api.dicebear.com/7.x/bottts/svg?seed=GATETopper`,
    `https://api.dicebear.com/7.x/bottts/svg?seed=Quantum`,
    `https://api.dicebear.com/7.x/bottts/svg?seed=Cyber`,
    `https://api.dicebear.com/7.x/bottts/svg?seed=Techie`
  ];

  const availableExamsList = [
    { id: 'GATE', name: 'GATE CS & IT', tag: '540 PYQs (2000–2026)', icon: Plane, color: 'text-sky-500' },
    { id: 'ISRO', name: 'ISRO Scientist / Engineer', tag: '380 Questions (ICRB)', icon: Rocket, color: 'text-amber-500' },
    { id: 'BARC', name: 'BARC Scientific Officer', tag: '320 Questions (OCES/DGFS)', icon: Atom, color: 'text-emerald-500' },
    { id: 'UGCNET', name: 'UGC NET Computer Science', tag: '450 Questions (Paper II)', icon: GraduationCap, color: 'text-purple-500' },
    { id: 'NIELIT', name: 'NIELIT Technical Officer', tag: '290 Questions (Scientist-B)', icon: Shield, color: 'text-blue-500' }
  ];

  useEffect(() => {
    loadProfile();
  }, [user]);

  const loadProfile = async () => {
    try {
      setLoading(true);
      const res = await api.getProfile(user?.targetExam);
      if (res && !res.error) {
        setProfileData(res);
        if (res.user?.username) setNewUsername(res.user.username);
        if (res.user?.avatar) setSelectedAvatar(res.user.avatar);
        if (res.targetExam) setSelectedExamTarget(res.targetExam);
      }
    } catch (err) {
      console.error('Failed to load profile:', err);
    } finally {
      setLoading(false);
    }
  };

  const loadBookmarks = async () => {
    setLoadingBookmarks(true);
    try {
      const bMarks = await api.getBookmarks();
      if (Array.isArray(bMarks)) {
        setBookmarkedQuestions(bMarks);
      }
    } catch (e) {
      console.error('Error loading bookmarked questions:', e);
    } finally {
      setLoadingBookmarks(false);
    }
  };

  const handleSubTabChange = (tab) => {
    setActiveSubTab(tab);
    if (tab === 'bookmarks' && bookmarkedQuestions.length === 0) {
      loadBookmarks();
    }
  };

  const handleSaveProfileSettings = async (e) => {
    e.preventDefault();
    setProfileMsg('');
    setProfileError('');
    setSavingProfile(true);

    try {
      const res = await api.updateProfileSettings({
        username: newUsername.trim(),
        avatar: selectedAvatar
      });

      if (res.success && res.user) {
        updateUser(res.user);
        setProfileMsg('Profile details & avatar updated successfully!');
        loadProfile();
      } else {
        setProfileError(res.error || 'Failed to update profile settings.');
      }
    } catch (err) {
      setProfileError('Connection error saving profile settings.');
    } finally {
      setSavingProfile(false);
    }
  };

  const handleSaveExamTarget = async (e) => {
    e.preventDefault();
    setExamMsg('');
    setExamError('');
    setSavingExam(true);

    try {
      await updateTargetExam(selectedExamTarget);
      setExamMsg(`Target examination switched to ${EXAMS_CONFIG[selectedExamTarget]?.name || selectedExamTarget}!`);
      loadProfile();
    } catch (err) {
      setExamError('Failed to update target examination.');
    } finally {
      setSavingExam(false);
    }
  };

  if (loading) {
    return (
      <div className="py-24 text-center">
        <div className="w-10 h-10 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
        <p className="text-sm font-semibold text-slate-600 dark:text-slate-400">Loading your profile from MongoDB...</p>
      </div>
    );
  }

  const u = profileData?.user || user;
  const currentExamKey = profileData?.targetExam || u?.targetExam || 'GATE';
  const currentExamConfig = EXAMS_CONFIG[currentExamKey] || EXAMS_CONFIG.GATE;
  const examRankInfo = profileData?.examRankInfo || {
    rank: u?.lastTestRank?.rank || 0,
    totalParticipants: 1480,
    rankLabel: u?.lastTestRank?.rank > 0 ? `AIR #${u.lastTestRank.rank}` : 'Unranked',
    peersComparison: `among ${currentExamConfig.name} Aspirants`
  };

  const subjectBreakdown = profileData?.subjectBreakdown || [];
  const examSolved = profileData?.examSolvedCount ?? u?.stats?.totalCorrect ?? 0;
  const examTotalQuestions = profileData?.totalExamQuestions || currentExamConfig.pyqCount || 540;
  const examProgressPercent = Math.min(100, Math.round((examSolved / examTotalQuestions) * 100));
  const bookmarksCount = profileData?.bookmarksCount || (u?.bookmarks || []).length;

  const diffData = profileData?.difficultyBreakdown;
  const easySolved = diffData?.easy?.solved ?? 0;
  const easyTotal = diffData?.easy?.total ?? Math.round(examTotalQuestions * 0.3);
  const medSolved = diffData?.medium?.solved ?? (examSolved > 0 ? examSolved : 0);
  const medTotal = diffData?.medium?.total ?? Math.round(examTotalQuestions * 0.45);
  const hardSolved = diffData?.hard?.solved ?? 0;
  const hardTotal = diffData?.hard?.total ?? (examTotalQuestions - easyTotal - medTotal);

  const filteredBookmarks = bookmarkedQuestions.filter((q) => {
    if (bookmarkSubjectFilter === 'All') return true;
    return q.subject === bookmarkSubjectFilter;
  });

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 transition-colors">
      {/* Profile Header Card (LeetCode Dark Theme) */}
      <div className="bg-white dark:bg-[#262626] rounded-2xl border border-slate-200 dark:border-neutral-800 p-6 shadow-sm mb-6 transition-colors">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div className="flex items-center space-x-4">
            <div className="w-16 h-16 rounded-2xl bg-slate-100 dark:bg-neutral-800 border-2 border-amber-500 overflow-hidden flex items-center justify-center shadow-md">
              <img
                src={u?.avatar || `https://api.dicebear.com/7.x/bottts/svg?seed=${u?.username || 'user'}`}
                alt="Avatar"
                className="w-full h-full object-cover"
              />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                  {u?.username || 'Aspirant'}
                </h1>
                <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-500 border border-amber-500/20">
                  {u?.role === 'admin' ? 'Administrator' : 'Aspirant'}
                </span>
              </div>
              <p className="text-xs text-slate-500 dark:text-neutral-400 mt-0.5 font-mono">
                {u?.email}
              </p>
              
              {/* Target Exam Indicator with Quick Switch */}
              <div className="flex items-center space-x-2 mt-1.5">
                <span className="text-[11px] font-bold text-amber-500 bg-amber-500/10 px-2.5 py-0.5 rounded-full border border-amber-500/20 flex items-center space-x-1">
                  <Target className="w-3 h-3" />
                  <span>Target Exam: <strong>{currentExamConfig.name}</strong></span>
                </span>
                <button
                  onClick={() => {
                    if (onOpenExamOnboarding) onOpenExamOnboarding();
                    else setActiveSubTab('settings');
                  }}
                  className="text-[11px] font-bold text-amber-500 hover:underline"
                >
                  Change Target
                </button>
              </div>
            </div>
          </div>

          {/* Sub-Tabs: Overview, Marked Questions, Settings */}
          <div className="flex items-center bg-slate-100 dark:bg-neutral-800 p-1 rounded-xl space-x-1 w-full sm:w-auto text-xs">
            <button
              onClick={() => handleSubTabChange('overview')}
              className={`flex items-center space-x-1.5 px-3.5 py-2 rounded-lg font-bold transition-all ${
                activeSubTab === 'overview'
                  ? 'bg-white dark:bg-neutral-900 text-amber-500 shadow-sm'
                  : 'text-slate-600 dark:text-neutral-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <BarChart3 className="w-3.5 h-3.5" />
              <span>Overview</span>
            </button>

            <button
              onClick={() => handleSubTabChange('bookmarks')}
              className={`flex items-center space-x-1.5 px-3.5 py-2 rounded-lg font-bold transition-all ${
                activeSubTab === 'bookmarks'
                  ? 'bg-amber-500 text-white shadow-sm'
                  : 'text-slate-600 dark:text-neutral-400 hover:text-amber-500'
              }`}
            >
              <Star className="w-3.5 h-3.5 fill-current" />
              <span>Marked ({bookmarksCount})</span>
            </button>

            <button
              onClick={() => handleSubTabChange('settings')}
              className={`flex items-center space-x-1.5 px-3.5 py-2 rounded-lg font-bold transition-all ${
                activeSubTab === 'settings'
                  ? 'bg-white dark:bg-neutral-900 text-amber-500 shadow-sm'
                  : 'text-slate-600 dark:text-neutral-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Settings className="w-3.5 h-3.5" />
              <span>Settings</span>
            </button>
          </div>
        </div>
      </div>

      {/* ------------------------------------------------------------------ */}
      {/* SUB-TAB 1: OVERVIEW & EXAM-SPECIFIC PROGRESS & RANK                */}
      {/* ------------------------------------------------------------------ */}
      {activeSubTab === 'overview' && (
        <div className="space-y-6 animate-in fade-in duration-150">
          {/* Top Grid: Left (LeetCode Solved Problems Ring Card), Right (AIR Rank, Tests & Accuracy) */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            {/* LeetCode Circular Solved Problems Card (7 cols) */}
            <div className="lg:col-span-7 bg-white dark:bg-[#262626] p-6 rounded-2xl border border-slate-200 dark:border-neutral-800 shadow-sm flex flex-col justify-between">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-neutral-800 mb-5">
                <div className="flex items-center space-x-2">
                  <Target className="w-4 h-4 text-amber-500" />
                  <span className="font-extrabold text-sm text-slate-900 dark:text-white">
                    Solved Problems
                  </span>
                </div>
                <span className="text-[11px] font-mono font-bold px-2 py-0.5 rounded bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20">
                  {currentExamConfig.name}
                </span>
              </div>

              <div className="flex flex-col sm:flex-row items-center gap-6 sm:gap-8">
                {/* Big Circular Progress Bar (LeetCode Style) */}
                <div className="relative w-36 h-36 shrink-0 flex items-center justify-center">
                  <svg className="w-full h-full -rotate-90" viewBox="0 0 36 36">
                    {/* Background Track */}
                    <path
                      className="text-slate-100 dark:text-neutral-800"
                      strokeWidth="3.2"
                      stroke="currentColor"
                      fill="none"
                      d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                    />
                    {/* Animated Progress Stroke */}
                    <path
                      className="text-amber-500 transition-all duration-1000 ease-out"
                      strokeDasharray={`${Math.max(examSolved > 0 ? 3 : 0, examProgressPercent)}, 100`}
                      strokeWidth="3.4"
                      strokeLinecap="round"
                      stroke="currentColor"
                      fill="none"
                      d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                    />
                  </svg>

                  {/* Ring Center */}
                  <div className="absolute text-center flex flex-col items-center justify-center">
                    <span className="text-3xl font-black font-mono text-slate-900 dark:text-white leading-none">
                      {examSolved}
                    </span>
                    <span className="text-[11px] font-semibold text-slate-400 mt-1">
                      / {examTotalQuestions}
                    </span>
                    <span className="text-[9px] font-extrabold uppercase tracking-wider text-emerald-500 bg-emerald-500/10 px-1.5 py-0.2 rounded mt-1">
                      Solved
                    </span>
                  </div>
                </div>

                {/* Difficulty Breakdown Bars (LeetCode Style) */}
                <div className="flex-1 w-full space-y-3 font-mono text-xs">
                  {/* Easy */}
                  <div className="space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="text-lc-easy font-bold flex items-center space-x-1.5">
                        <span className="w-2 h-2 rounded-full bg-emerald-500 inline-block" />
                        <span>Easy</span>
                      </span>
                      <span className="text-slate-700 dark:text-neutral-300 font-semibold">
                        <strong>{easySolved}</strong> <span className="text-slate-400 font-normal">/ {easyTotal}</span>
                      </span>
                    </div>
                    <div className="w-full bg-slate-100 dark:bg-neutral-800 h-2 rounded-full overflow-hidden">
                      <div 
                        className="bg-emerald-500 h-full rounded-full transition-all duration-500" 
                        style={{ width: `${Math.max(easySolved > 0 ? 8 : 0, (easySolved / easyTotal) * 100)}%` }} 
                      />
                    </div>
                  </div>

                  {/* Medium */}
                  <div className="space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="text-lc-medium font-bold flex items-center space-x-1.5">
                        <span className="w-2 h-2 rounded-full bg-amber-500 inline-block" />
                        <span>Medium</span>
                      </span>
                      <span className="text-slate-700 dark:text-neutral-300 font-semibold">
                        <strong>{medSolved}</strong> <span className="text-slate-400 font-normal">/ {medTotal}</span>
                      </span>
                    </div>
                    <div className="w-full bg-slate-100 dark:bg-neutral-800 h-2 rounded-full overflow-hidden">
                      <div 
                        className="bg-amber-500 h-full rounded-full transition-all duration-500" 
                        style={{ width: `${Math.max(medSolved > 0 ? 8 : 0, (medSolved / medTotal) * 100)}%` }} 
                      />
                    </div>
                  </div>

                  {/* Hard */}
                  <div className="space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="text-lc-hard font-bold flex items-center space-x-1.5">
                        <span className="w-2 h-2 rounded-full bg-rose-500 inline-block" />
                        <span>Hard</span>
                      </span>
                      <span className="text-slate-700 dark:text-neutral-300 font-semibold">
                        <strong>{hardSolved}</strong> <span className="text-slate-400 font-normal">/ {hardTotal}</span>
                      </span>
                    </div>
                    <div className="w-full bg-slate-100 dark:bg-neutral-800 h-2 rounded-full overflow-hidden">
                      <div 
                        className="bg-rose-500 h-full rounded-full transition-all duration-500" 
                        style={{ width: `${Math.max(hardSolved > 0 ? 8 : 0, (hardSolved / hardTotal) * 100)}%` }} 
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Side Cards: Target Exam Standing, Tests Taken, Accuracy (5 cols) */}
            <div className="lg:col-span-5 flex flex-col justify-between space-y-4">
              {/* Target Exam Standing Card */}
              <div className="bg-gradient-to-br from-indigo-950 via-slate-900 to-[#1e1e1e] text-white p-5 rounded-2xl border border-indigo-900/60 shadow-sm flex flex-col justify-between flex-1">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-300 flex items-center space-x-1.5">
                    <Trophy className="w-3.5 h-3.5 text-amber-400" />
                    <span>Target Exam Standing</span>
                  </span>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 font-bold">
                    {currentExamConfig.name}
                  </span>
                </div>

                <div>
                  <div className="flex items-baseline space-x-2">
                    <span className="text-3xl font-black font-mono text-amber-400">
                      {examRankInfo.rankLabel}
                    </span>
                    <span className="text-xs text-slate-400 font-mono">
                      / {examRankInfo.totalParticipants}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-300 mt-1">
                    {examRankInfo.peersComparison}
                  </p>
                </div>
              </div>

              {/* Tests Taken & Accuracy Row */}
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-white dark:bg-[#262626] p-4 rounded-2xl border border-slate-200 dark:border-neutral-800 shadow-sm">
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-[11px] font-bold text-slate-500 uppercase">Tests Taken</span>
                    <Award className="w-4 h-4 text-sky-500" />
                  </div>
                  <div className="font-mono text-2xl font-black text-slate-900 dark:text-white">
                    {u?.stats?.testsTaken || 0}
                  </div>
                  <span className="text-[10px] text-slate-400">Mock Assessments</span>
                </div>

                <div className="bg-white dark:bg-[#262626] p-4 rounded-2xl border border-slate-200 dark:border-neutral-800 shadow-sm">
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-[11px] font-bold text-slate-500 uppercase">Accuracy</span>
                    <BarChart3 className="w-4 h-4 text-purple-500" />
                  </div>
                  <div className="font-mono text-2xl font-black text-emerald-500">
                    {u?.stats?.averageAccuracy || 0}%
                  </div>
                  <span className="text-[10px] text-slate-400">Average across tests</span>
                </div>
              </div>
            </div>
          </div>

          {/* Questions Solved in Each Subject for the Target Exam */}
          <div className="bg-white dark:bg-[#262626] rounded-2xl border border-slate-200 dark:border-neutral-800 p-6 shadow-sm">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 mb-6 pb-3 border-b border-slate-100 dark:border-neutral-800">
              <div>
                <h2 className="text-lg font-extrabold text-slate-900 dark:text-white tracking-tight">
                  Questions Solved by Subject — {currentExamConfig.name}
                </h2>
                <p className="text-xs text-slate-500 dark:text-neutral-400 mt-0.5">
                  Track your mastery across each official discipline in {currentExamConfig.name}
                </p>
              </div>
              <span className="text-xs font-mono font-bold text-amber-600 dark:text-amber-400 bg-amber-500/10 px-3 py-1 rounded-full border border-amber-500/20">
                {subjectBreakdown.length} Disciplines
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {subjectBreakdown.map((item, idx) => {
                const count = item.solvedCount || 0;
                const targetEstimate = Math.max(30, Math.round(examTotalQuestions / (subjectBreakdown.length || 8)));
                const percent = Math.min(100, Math.round((count / targetEstimate) * 100));

                return (
                  <div
                    key={idx}
                    className={`p-4 rounded-xl border transition-all ${
                      count > 0
                        ? 'border-emerald-500/50 bg-emerald-500/[0.04] dark:bg-emerald-950/20 shadow-sm'
                        : 'border-slate-200 dark:border-neutral-800/80 bg-slate-50/50 dark:bg-neutral-900/40'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-bold text-xs text-slate-900 dark:text-white">
                        {item.subject}
                      </span>
                      <div className="flex items-center space-x-1.5 font-mono text-xs">
                        {count > 0 ? (
                          <span className="font-extrabold text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-0.5 rounded-full flex items-center space-x-1">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>{count} solved</span>
                          </span>
                        ) : (
                          <span className="text-slate-400 text-[11px]">
                            0 solved
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="w-full bg-slate-200 dark:bg-neutral-800 rounded-full h-2 overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-500 ${
                          count > 0
                            ? 'bg-gradient-to-r from-emerald-500 to-teal-400'
                            : 'bg-slate-300 dark:bg-neutral-700'
                        }`}
                        style={{ width: `${Math.max(count > 0 ? 12 : 0, percent)}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* ------------------------------------------------------------------ */}
      {/* SUB-TAB 2: MARKED / SAVED IMPORTANT QUESTIONS                      */}
      {/* ------------------------------------------------------------------ */}
      {activeSubTab === 'bookmarks' && (
        <div className="bg-white dark:bg-[#262626] rounded-2xl border border-slate-200 dark:border-neutral-800 p-6 sm:p-7 shadow-sm animate-in fade-in duration-150">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-4 border-b border-slate-100 dark:border-neutral-800 mb-6">
            <div className="flex items-center space-x-3">
              <div className="p-2 rounded-xl bg-amber-500 text-white shadow-sm">
                <Star className="w-5 h-5 fill-current" />
              </div>
              <div>
                <h3 className="text-lg font-extrabold text-slate-900 dark:text-white">
                  Marked Important & Saved Questions
                </h3>
                <p className="text-xs text-slate-500 dark:text-neutral-400">
                  All questions saved across your practice and exams with complete step-by-step solutions
                </p>
              </div>
            </div>

            {/* Filter by Subject */}
            <select
              value={bookmarkSubjectFilter}
              onChange={(e) => setBookmarkSubjectFilter(e.target.value)}
              className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-neutral-700 text-xs font-semibold bg-slate-50 dark:bg-neutral-800 text-slate-800 dark:text-neutral-200 outline-none focus:border-amber-500"
            >
              <option value="All">All Disciplines ({bookmarkedQuestions.length})</option>
              {[...new Set(bookmarkedQuestions.map((q) => q.subject))].map((sub) => (
                <option key={sub} value={sub}>
                  {sub}
                </option>
              ))}
            </select>
          </div>

          {loadingBookmarks ? (
            <div className="py-16 text-center text-xs text-slate-500 dark:text-neutral-400 font-mono">
              <div className="w-8 h-8 border-2 border-amber-500 border-t-transparent rounded-full animate-spin mx-auto mb-2"></div>
              <span>Loading saved questions from database...</span>
            </div>
          ) : filteredBookmarks.length === 0 ? (
            <div className="py-16 text-center">
              <Star className="w-10 h-10 text-slate-300 dark:text-neutral-700 mx-auto mb-2" />
              <p className="text-sm font-bold text-slate-700 dark:text-neutral-300">No questions marked as important yet.</p>
              <p className="text-xs text-slate-500 dark:text-neutral-400 mt-1">
                While practicing, click the "Mark Important" button on any question card to save it here!
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredBookmarks.map((q, idx) => (
                <QuestionCard
                  key={q._id || q.qId || idx}
                  question={q}
                  index={idx + 1}
                  mode="review"
                  showFullSolutionByDefault={true}
                />
              ))}
            </div>
          )}
        </div>
      )}

      {/* ------------------------------------------------------------------ */}
      {/* SUB-TAB 3: ACCOUNT SETTINGS (Exam Target, Profile)                 */}
      {/* ------------------------------------------------------------------ */}
      {activeSubTab === 'settings' && (
        <div className="space-y-5 animate-in fade-in duration-150">
          {/* Card 1: Change Target Examination */}
          <div className="bg-white dark:bg-[#262626] rounded-2xl border border-slate-200 dark:border-neutral-800 p-6 sm:p-7 shadow-sm">
            <div className="flex items-center space-x-3 pb-3 border-b border-slate-100 dark:border-neutral-800 mb-5">
              <div className="p-2 rounded-xl bg-amber-500/10 text-amber-500">
                <Target className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  Target Examination Setup
                </h3>
                <p className="text-xs text-slate-500 dark:text-neutral-400">
                  Switch your target examination. Your dashboard, question radar, and All-India rank will adjust automatically.
                </p>
              </div>
            </div>

            {examMsg && (
              <div className="mb-4 p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300 text-xs font-medium">
                {examMsg}
              </div>
            )}
            {examError && (
              <div className="mb-4 p-3 rounded-xl bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800 text-rose-800 dark:text-rose-300 text-xs font-medium">
                {examError}
              </div>
            )}

            <form onSubmit={handleSaveExamTarget} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {availableExamsList.map((exam) => {
                  const Icon = exam.icon;
                  const isSelected = selectedExamTarget === exam.id;

                  return (
                    <div
                      key={exam.id}
                      onClick={() => setSelectedExamTarget(exam.id)}
                      className={`p-3.5 rounded-xl border-2 cursor-pointer transition-all flex items-center justify-between ${
                        isSelected
                          ? 'border-amber-500 bg-amber-500/10 shadow-sm ring-1 ring-amber-500/30'
                          : 'border-slate-200 dark:border-neutral-800 hover:border-neutral-700 bg-white dark:bg-neutral-900/40'
                      }`}
                    >
                      <div className="flex items-center space-x-3">
                        <Icon className={`w-5 h-5 ${exam.color}`} />
                        <div>
                          <h4 className="text-xs font-extrabold text-slate-900 dark:text-white">
                            {exam.name}
                          </h4>
                          <span className="text-[10px] text-slate-500 dark:text-neutral-400">
                            {exam.tag}
                          </span>
                        </div>
                      </div>
                      <div className={`w-4 h-4 rounded-full border-2 flex items-center justify-center ${
                        isSelected ? 'border-amber-500 bg-amber-500 text-white' : 'border-slate-300 dark:border-neutral-700'
                      }`}>
                        {isSelected && <Check className="w-2.5 h-2.5 stroke-[3]" />}
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={savingExam}
                  className="px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-bold text-xs shadow-sm transition-all disabled:opacity-50"
                >
                  {savingExam ? 'Updating Target...' : `Save Target Exam (${EXAMS_CONFIG[selectedExamTarget]?.name || selectedExamTarget})`}
                </button>
              </div>
            </form>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {/* Card 2: Change Username & Profile Picture */}
            <div className="bg-white dark:bg-[#262626] rounded-2xl border border-slate-200 dark:border-neutral-800 p-6 sm:p-7 shadow-sm">
              <div className="flex items-center space-x-3 pb-3 border-b border-slate-100 dark:border-neutral-800 mb-5">
                <div className="p-2 rounded-xl bg-amber-500/10 text-amber-500">
                  <User className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white">
                    Profile Details & Avatar
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-neutral-400">Update your username and choose your avatar</p>
                </div>
              </div>

              {profileMsg && (
                <div className="mb-4 p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300 text-xs font-medium">
                  {profileMsg}
                </div>
              )}
              {profileError && (
                <div className="mb-4 p-3 rounded-xl bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800 text-rose-800 dark:text-rose-300 text-xs font-medium">
                  {profileError}
                </div>
              )}

              <form onSubmit={handleSaveProfileSettings} className="space-y-4">
                {/* Username Input */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-neutral-300 mb-1.5">
                    Name / Username
                  </label>
                  <input
                    type="text"
                    required
                    value={newUsername}
                    onChange={(e) => setNewUsername(e.target.value)}
                    placeholder="Enter your name or username"
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-neutral-700 bg-slate-50 dark:bg-neutral-900 text-xs text-slate-900 dark:text-white outline-none focus:border-amber-500"
                  />
                </div>

                {/* Avatar Selector Presets */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-neutral-300 mb-2">
                    Choose Avatar:
                  </label>
                  <div className="grid grid-cols-6 gap-2 mb-3">
                    {avatarPresets.map((avUrl, i) => (
                      <div
                        key={i}
                        onClick={() => setSelectedAvatar(avUrl)}
                        className={`p-1 rounded-xl border-2 cursor-pointer transition-all ${
                          selectedAvatar === avUrl
                            ? 'border-amber-500 scale-105 shadow-sm'
                            : 'border-slate-200 dark:border-neutral-800 hover:border-neutral-700'
                        }`}
                      >
                        <img src={avUrl} alt={`Preset ${i}`} className="w-full h-auto rounded-lg" />
                      </div>
                    ))}
                  </div>

                  <div className="mt-2">
                    <label className="block text-[11px] text-slate-400 dark:text-neutral-500 mb-1">
                      Or custom image/avatar URL:
                    </label>
                    <input
                      type="url"
                      value={selectedAvatar}
                      onChange={(e) => setSelectedAvatar(e.target.value)}
                      placeholder="https://example.com/avatar.png"
                      className="w-full px-3 py-1.5 rounded-xl border border-slate-300 dark:border-neutral-700 bg-slate-50 dark:bg-neutral-900 text-xs font-mono text-slate-900 dark:text-white outline-none focus:border-amber-500"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={savingProfile}
                  className="w-full py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-bold text-xs shadow-sm transition-all disabled:opacity-50"
                >
                  {savingProfile ? 'Saving Changes...' : 'Save Profile Settings'}
                </button>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
