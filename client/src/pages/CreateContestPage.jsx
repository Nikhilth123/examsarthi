import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  ArrowLeft, CheckCircle2, Plus, Trash2, Calendar, Clock, 
  HelpCircle, Search, Layers, Trophy, AlertCircle, ShieldAlert,
  Cpu, Database, Network, Binary, Workflow, Code2, CircuitBoard, Sigma, Brain, ChevronRight, Check
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { api } from '../utils/api';
import { SUBJECTS, YEARS } from '../utils/constants';

// Icon mapping helper
const getSubjectIcon = (iconName) => {
  switch (iconName) {
    case 'Cpu': return <Cpu className="w-5 h-5" />;
    case 'Database': return <Database className="w-5 h-5" />;
    case 'Network': return <Network className="w-5 h-5" />;
    case 'Binary': return <Binary className="w-5 h-5" />;
    case 'Layers': return <Layers className="w-5 h-5" />;
    case 'Workflow': return <Workflow className="w-5 h-5" />;
    case 'Code2': return <Code2 className="w-5 h-5" />;
    case 'CircuitBoard': return <CircuitBoard className="w-5 h-5" />;
    case 'Sigma': return <Sigma className="w-5 h-5" />;
    case 'Brain': return <Brain className="w-5 h-5" />;
    default: return <Layers className="w-5 h-5" />;
  }
};

export default function CreateContestPage({ onBack, onContestCreated }) {
  const navigate = useNavigate();
  const handleBack = onBack || (() => navigate('/contest'));
  const handleCreated = onContestCreated || (() => navigate('/contest'));
  const { user } = useAuth();

  // Contest Parameters
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('Official GATE Competitive Mock Contest');
  const [startTime, setStartTime] = useState(() => {
    const d = new Date();
    d.setHours(d.getHours() + 2);
    d.setMinutes(0);
    return d.toISOString().slice(0, 16);
  });
  const [durationMinutes, setDurationMinutes] = useState(60);
  const [targetQuestionCount, setTargetQuestionCount] = useState(15);
  const [difficulty, setDifficulty] = useState('Medium');

  // Question Selection States
  const [selectedQuestions, setSelectedQuestions] = useState([]); // Array of question objects
  const [activeSubject, setActiveSubject] = useState(null); // null = subject grid, string = browsing that subject
  const [subjectQuestions, setSubjectQuestions] = useState([]);
  const [loadingQuestions, setLoadingQuestions] = useState(false);

  // Filters inside subject question browser
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedYear, setSelectedYear] = useState('All');
  const [selectedDifficulty, setSelectedDifficulty] = useState('All');

  // Submission state
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [showSelectedDrawer, setShowSelectedDrawer] = useState(false);

  const isAdmin = user?.role === 'admin' || user?.username === 'nikhilth121';

  // Load questions when active subject changes
  useEffect(() => {
    if (activeSubject) {
      loadSubjectQuestions(activeSubject);
    }
  }, [activeSubject]);

  const loadSubjectQuestions = async (subjectName) => {
    setLoadingQuestions(true);
    try {
      const res = await api.getQuestions({ subject: subjectName, limit: 100 });
      if (res && res.questions) {
        setSubjectQuestions(res.questions);
      } else {
        setSubjectQuestions([]);
      }
    } catch (err) {
      console.error('Failed to load questions for subject:', err);
    } finally {
      setLoadingQuestions(false);
    }
  };

  const handleToggleQuestion = (q) => {
    const qKey = q.qId || q.id || q._id;
    const isAlreadySelected = selectedQuestions.some(item => (item.qId || item.id || item._id) === qKey);

    if (isAlreadySelected) {
      setSelectedQuestions(prev => prev.filter(item => (item.qId || item.id || item._id) !== qKey));
    } else {
      if (selectedQuestions.length >= targetQuestionCount) {
        alert(`You have already reached the target question count of ${targetQuestionCount}. Increase the target count in the settings above if you want to add more.`);
        return;
      }
      setSelectedQuestions(prev => [...prev, q]);
    }
  };

  const handleRemoveQuestion = (qKey) => {
    setSelectedQuestions(prev => prev.filter(item => (item.qId || item.id || item._id) !== qKey));
  };

  const filteredSubjectQuestions = subjectQuestions.filter(q => {
    if (selectedYear !== 'All' && String(q.year) !== String(selectedYear)) return false;
    if (selectedDifficulty !== 'All' && q.difficulty !== selectedDifficulty) return false;
    if (searchQuery.trim()) {
      const lower = searchQuery.toLowerCase();
      const matchText = (q.questionText || '').toLowerCase().includes(lower);
      const matchTopic = (q.topic || '').toLowerCase().includes(lower);
      const matchYear = String(q.year).includes(lower);
      return matchText || matchTopic || matchYear;
    }
    return true;
  });

  const getSubjectCount = (subName) => {
    return selectedQuestions.filter(q => q.subject === subName).length;
  };

  const totalMarks = selectedQuestions.reduce((sum, q) => sum + (q.marks || 1), 0);
  const remainingCount = targetQuestionCount - selectedQuestions.length;

  const handleCreateContest = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    if (!title.trim()) {
      setErrorMsg('Please enter a contest title.');
      return;
    }

    if (!startTime) {
      setErrorMsg('Please set a valid contest start date and time.');
      return;
    }

    if (selectedQuestions.length === 0) {
      setErrorMsg('Please select at least 1 question for the contest.');
      return;
    }

    if (selectedQuestions.length < targetQuestionCount) {
      if (!window.confirm(`You set the target to ${targetQuestionCount} questions, but selected ${selectedQuestions.length}. Do you want to publish the contest with ${selectedQuestions.length} questions?`)) {
        return;
      }
    }

    setSubmitting(true);
    try {
      const questionIds = selectedQuestions.map(q => q.qId || q.id || q._id);
      const payload = {
        title: title.trim(),
        description: description.trim(),
        startTime: new Date(startTime).toISOString(),
        durationMinutes: parseInt(durationMinutes) || 60,
        difficulty,
        questionIds
      };

      const res = await api.createContest(payload);
      if (res.success) {
        alert(`🎉 Contest "${res.title}" created successfully with ${res.questionCount} questions! It is now listed under Upcoming Contests.`);
        if (handleCreated) handleCreated();
      } else {
        setErrorMsg(res.error || 'Failed to create contest.');
      }
    } catch (err) {
      console.error('Error creating contest:', err);
      setErrorMsg('Server error while creating contest. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (!isAdmin) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center">
        <ShieldAlert className="w-16 h-16 text-rose-500 mx-auto mb-4" />
        <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100 mb-2">Admin Access Required</h2>
        <p className="text-sm text-slate-500 mb-6">
          Only authorized administrators can organize and create competitive contests.
        </p>
        <button
          onClick={handleBack}
          className="px-5 py-2.5 rounded-xl bg-indigo-600 text-white text-xs font-bold hover:bg-indigo-700 shadow-md"
        >
          Return to Contests
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 transition-colors">
      {/* Top Bar */}
      <div className="flex items-center justify-between mb-6 pb-4 border-b border-slate-200 dark:border-slate-800">
        <button
          onClick={handleBack}
          className="flex items-center space-x-2 text-xs font-bold text-slate-600 dark:text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Contests Tab</span>
        </button>

        <div className="flex items-center space-x-3">
          <span className="text-[11px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-purple-100 dark:bg-purple-950 text-purple-700 dark:text-purple-300 border border-purple-200 dark:border-purple-800">
            Admin Contest Organizer
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column: Contest Settings Form (Step 1) */}
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm sticky top-20">
            <div className="flex items-center space-x-2.5 mb-4">
              <div className="w-8 h-8 rounded-xl bg-indigo-100 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400 flex items-center justify-center font-bold">
                1
              </div>
              <div>
                <h3 className="text-base font-extrabold text-slate-900 dark:text-slate-100">
                  Contest Parameters
                </h3>
                <p className="text-[11px] text-slate-500">
                  Configure time and question quota before selecting
                </p>
              </div>
            </div>

            {errorMsg && (
              <div className="p-3 mb-4 rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 text-xs text-rose-700 dark:text-rose-300 flex items-start space-x-2">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{errorMsg}</span>
              </div>
            )}

            <form onSubmit={handleCreateContest} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Contest Title *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. GATE 2026 All-India Grand Mock #2"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 text-xs font-semibold focus:ring-2 focus:ring-indigo-500 outline-none text-slate-900 dark:text-slate-100"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Description / Instructions
                </label>
                <textarea
                  rows={2}
                  placeholder="Official competitive contest with negative marking..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 text-xs focus:ring-2 focus:ring-indigo-500 outline-none text-slate-900 dark:text-slate-100"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1 flex items-center space-x-1">
                    <Clock className="w-3.5 h-3.5 text-indigo-500" />
                    <span>Duration (Mins) *</span>
                  </label>
                  <input
                    type="number"
                    min="10"
                    max="180"
                    required
                    value={durationMinutes}
                    onChange={(e) => setDurationMinutes(Math.max(1, parseInt(e.target.value) || 10))}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 text-xs font-bold focus:ring-2 focus:ring-indigo-500 outline-none text-slate-900 dark:text-slate-100"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1 flex items-center space-x-1">
                    <HelpCircle className="w-3.5 h-3.5 text-blue-500" />
                    <span>Questions Quota *</span>
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="65"
                    required
                    value={targetQuestionCount}
                    onChange={(e) => setTargetQuestionCount(Math.max(1, parseInt(e.target.value) || 1))}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 text-xs font-bold focus:ring-2 focus:ring-indigo-500 outline-none text-slate-900 dark:text-slate-100"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1 flex items-center space-x-1">
                  <Calendar className="w-3.5 h-3.5 text-indigo-500" />
                  <span>Contest Start Time *</span>
                </label>
                <input
                  type="datetime-local"
                  required
                  value={startTime}
                  onChange={(e) => setStartTime(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 text-xs font-semibold focus:ring-2 focus:ring-indigo-500 outline-none text-slate-900 dark:text-slate-100"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Difficulty Level
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {['Easy', 'Medium', 'Hard'].map((lvl) => (
                    <button
                      key={lvl}
                      type="button"
                      onClick={() => setDifficulty(lvl)}
                      className={`py-1.5 rounded-xl text-xs font-bold border transition-all ${
                        difficulty === lvl
                          ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                      }`}
                    >
                      {lvl}
                    </button>
                  ))}
                </div>
              </div>

              {/* Selection Summary Pill */}
              <div className="pt-3 border-t border-slate-200 dark:border-slate-800 space-y-2">
                <div className="flex items-center justify-between text-xs font-bold">
                  <span className="text-slate-600 dark:text-slate-400">Questions Selected:</span>
                  <span className={`font-mono ${selectedQuestions.length === targetQuestionCount ? 'text-emerald-600 font-extrabold' : 'text-indigo-600'}`}>
                    {selectedQuestions.length} / {targetQuestionCount}
                  </span>
                </div>
                <div className="w-full h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                  <div
                    className={`h-full transition-all duration-300 ${
                      selectedQuestions.length >= targetQuestionCount ? 'bg-emerald-500' : 'bg-indigo-600'
                    }`}
                    style={{ width: `${Math.min(100, (selectedQuestions.length / (targetQuestionCount || 1)) * 100)}%` }}
                  />
                </div>
                <div className="flex items-center justify-between text-[11px] text-slate-500">
                  <span>Total Exam Marks: <strong>{totalMarks} Marks</strong></span>
                  <button
                    type="button"
                    onClick={() => setShowSelectedDrawer(!showSelectedDrawer)}
                    className="text-indigo-600 dark:text-indigo-400 font-bold hover:underline"
                  >
                    {showSelectedDrawer ? 'Hide Chosen Qs' : `View List (${selectedQuestions.length})`}
                  </button>
                </div>
              </div>

              {/* Selected Questions Drawer */}
              {showSelectedDrawer && (
                <div className="max-h-56 overflow-y-auto space-y-1.5 p-2 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                  {selectedQuestions.length === 0 ? (
                    <p className="text-[11px] text-slate-400 text-center py-2">No questions selected yet.</p>
                  ) : (
                    selectedQuestions.map((q, idx) => (
                      <div
                        key={q.qId || idx}
                        className="flex items-center justify-between p-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-[11px]"
                      >
                        <div className="truncate mr-2">
                          <span className="font-bold text-indigo-600">{q.qId}</span>: {q.questionText?.slice(0, 30)}...
                        </div>
                        <button
                          type="button"
                          onClick={() => handleRemoveQuestion(q.qId || q.id || q._id)}
                          className="text-rose-500 hover:text-rose-700 p-1"
                          title="Remove question"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))
                  )}
                </div>
              )}

              {/* Publish Button */}
              <button
                type="submit"
                disabled={submitting || selectedQuestions.length === 0}
                className="w-full py-3 rounded-2xl bg-gradient-to-r from-indigo-600 via-purple-600 to-blue-600 hover:from-indigo-700 hover:to-blue-700 text-white font-extrabold text-sm shadow-lg shadow-indigo-500/25 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
              >
                <Trophy className="w-4 h-4" />
                <span>{submitting ? 'Creating Contest...' : 'Publish Contest Now'}</span>
              </button>
            </form>
          </div>
        </div>

        {/* Right Columns: Step 2 - Subject Boxes & Question Selector */}
        <div className="lg:col-span-2 space-y-6">
          {/* Header & Status Indicator */}
          <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center space-x-2.5">
                <div className="w-8 h-8 rounded-xl bg-purple-100 dark:bg-purple-950 text-purple-600 dark:text-purple-400 flex items-center justify-center font-bold">
                  2
                </div>
                <div>
                  <h3 className="text-base font-extrabold text-slate-900 dark:text-slate-100">
                    {activeSubject ? `Select Questions: ${activeSubject}` : 'Select Questions By Subject'}
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    {activeSubject
                      ? 'Pick questions to include in the contest paper'
                      : 'Click any subject box below to browse and add questions'}
                  </p>
                </div>
              </div>

              {activeSubject && (
                <button
                  onClick={() => setActiveSubject(null)}
                  className="flex items-center space-x-1.5 px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs font-bold hover:bg-slate-200 transition-colors self-start"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>All Subjects</span>
                </button>
              )}
            </div>

            {/* Quota Progress Banner */}
            <div className="mt-4 p-3 rounded-2xl bg-gradient-to-r from-indigo-50 to-purple-50 dark:from-indigo-950/40 dark:to-purple-950/40 border border-indigo-100 dark:border-indigo-900/60 flex items-center justify-between text-xs">
              <div className="flex items-center space-x-2">
                <span className="font-bold text-slate-700 dark:text-slate-300">Target Selection:</span>
                <span className="font-extrabold text-indigo-600 dark:text-indigo-400 font-mono text-sm">
                  {selectedQuestions.length} / {targetQuestionCount}
                </span>
                <span className="text-slate-500">questions selected</span>
              </div>
              <div>
                {remainingCount > 0 ? (
                  <span className="px-2.5 py-1 rounded-full bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300 font-bold text-[11px]">
                    {remainingCount} more needed
                  </span>
                ) : remainingCount === 0 ? (
                  <span className="px-2.5 py-1 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 font-bold text-[11px] flex items-center space-x-1">
                    <Check className="w-3 h-3" />
                    <span>Target Reached!</span>
                  </span>
                ) : (
                  <span className="px-2.5 py-1 rounded-full bg-rose-100 dark:bg-rose-950 text-rose-800 dark:text-rose-300 font-bold text-[11px]">
                    +{Math.abs(remainingCount)} over target
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* VIEW A: Subject Boxes Grid (Shown when activeSubject === null) */}
          {!activeSubject && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {SUBJECTS.map((sub) => {
                const countFromSub = getSubjectCount(sub.name);
                return (
                  <div
                    key={sub.id}
                    onClick={() => setActiveSubject(sub.name)}
                    className="p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-indigo-500 dark:hover:border-indigo-500 shadow-sm hover:shadow-md transition-all cursor-pointer group flex flex-col justify-between"
                  >
                    <div className="flex items-start justify-between mb-3">
                      <div className="w-10 h-10 rounded-2xl bg-indigo-50 dark:bg-slate-800 text-indigo-600 dark:text-indigo-400 flex items-center justify-center group-hover:scale-110 transition-transform">
                        {getSubjectIcon(sub.icon)}
                      </div>
                      {countFromSub > 0 && (
                        <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 text-xs font-extrabold border border-emerald-200 dark:border-emerald-800 flex items-center space-x-1">
                          <Check className="w-3 h-3" />
                          <span>{countFromSub} Added</span>
                        </span>
                      )}
                    </div>

                    <div>
                      <h4 className="text-sm font-extrabold text-slate-900 dark:text-slate-100 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                        {sub.name}
                      </h4>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                        GATE CS Core Curriculum
                      </p>
                    </div>

                    <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs font-bold text-indigo-600 dark:text-indigo-400 group-hover:translate-x-1 transition-transform">
                      <span>Browse & Select Questions</span>
                      <ChevronRight className="w-4 h-4" />
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* VIEW B: Questions List for Selected Subject */}
          {activeSubject && (
            <div className="space-y-4">
              {/* Filter Bar */}
              <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 flex flex-wrap items-center gap-3">
                <div className="flex-1 min-w-[200px] relative">
                  <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
                  <input
                    type="text"
                    placeholder={`Search within ${activeSubject}...`}
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-9 pr-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs outline-none focus:ring-2 focus:ring-indigo-500 text-slate-900 dark:text-slate-100"
                  />
                </div>

                <select
                  value={selectedYear}
                  onChange={(e) => setSelectedYear(e.target.value)}
                  className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-bold outline-none text-slate-900 dark:text-slate-100"
                >
                  <option value="All">All Years (2000-2026)</option>
                  {YEARS.map(y => (
                    <option key={y} value={y}>GATE {y}</option>
                  ))}
                </select>

                <select
                  value={selectedDifficulty}
                  onChange={(e) => setSelectedDifficulty(e.target.value)}
                  className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-bold outline-none text-slate-900 dark:text-slate-100"
                >
                  <option value="All">All Difficulties</option>
                  <option value="Easy">Easy</option>
                  <option value="Medium">Medium</option>
                  <option value="Hard">Hard</option>
                </select>
              </div>

              {/* Questions List */}
              {loadingQuestions ? (
                <div className="py-16 text-center">
                  <div className="w-8 h-8 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
                  <p className="text-xs text-slate-500 font-bold">Loading questions for {activeSubject}...</p>
                </div>
              ) : filteredSubjectQuestions.length === 0 ? (
                <div className="py-12 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 text-center">
                  <HelpCircle className="w-10 h-10 text-slate-400 mx-auto mb-2" />
                  <p className="text-xs text-slate-500 font-bold">No questions found matching your filter criteria.</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {filteredSubjectQuestions.map((q) => {
                    const qKey = q.qId || q.id || q._id;
                    const isSelected = selectedQuestions.some(item => (item.qId || item.id || item._id) === qKey);

                    return (
                      <div
                        key={qKey}
                        className={`p-5 rounded-2xl border transition-all ${
                          isSelected
                            ? 'bg-indigo-50/60 dark:bg-indigo-950/30 border-indigo-500 dark:border-indigo-600 shadow-sm'
                            : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-4 mb-2">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-mono text-xs font-extrabold text-indigo-600 dark:text-indigo-400">
                              {q.qId}
                            </span>
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                              GATE {q.year}
                            </span>
                            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                              q.difficulty === 'Hard'
                                ? 'bg-rose-100 dark:bg-rose-950 text-rose-700 dark:text-rose-300'
                                : q.difficulty === 'Medium'
                                ? 'bg-amber-100 dark:bg-amber-950 text-amber-700 dark:text-amber-300'
                                : 'bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300'
                            }`}>
                              {q.difficulty}
                            </span>
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-blue-300">
                              {q.marks || 1} Mark{q.marks === 2 ? 's' : ''}
                            </span>
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-purple-100 dark:bg-purple-950 text-purple-700 dark:text-purple-300">
                              {q.type || 'MCQ'}
                            </span>
                          </div>

                          {/* Toggle Action */}
                          <button
                            type="button"
                            onClick={() => handleToggleQuestion(q)}
                            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center space-x-1 shrink-0 ${
                              isSelected
                                ? 'bg-emerald-600 text-white shadow-sm hover:bg-emerald-700'
                                : 'bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 hover:bg-indigo-100 border border-indigo-200 dark:border-indigo-800'
                            }`}
                          >
                            {isSelected ? (
                              <>
                                <Check className="w-3.5 h-3.5" />
                                <span>Selected</span>
                              </>
                            ) : (
                              <>
                                <Plus className="w-3.5 h-3.5" />
                                <span>Add to Contest</span>
                              </>
                            )}
                          </button>
                        </div>

                        {/* Question Text */}
                        <p className="text-xs text-slate-800 dark:text-slate-200 leading-relaxed font-medium">
                          {q.questionText}
                        </p>

                        {/* Code Snippet if present */}
                        {q.codeSnippet && (
                          <pre className="mt-2 p-2.5 rounded-xl bg-slate-900 text-slate-100 text-[11px] font-mono overflow-x-auto">
                            <code>{q.codeSnippet}</code>
                          </pre>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
