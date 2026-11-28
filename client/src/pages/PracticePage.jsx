import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Filter, Search, RotateCcw, Sparkles, BookOpen, Shuffle, AlertCircle, ArrowLeft, ArrowRight, CheckCircle2, ChevronRight, Layers, Flame, Star, Target } from 'lucide-react';
import { SUBJECTS, YEARS, EXAMS_CONFIG } from '../utils/constants';
import { useAuth } from '../context/AuthContext';
import QuestionCard from '../components/QuestionCard';
import { api } from '../utils/api';

export default function PracticePage({
  initialSubject = null,
  mode = 'subjectwise',
  onSwitchMode
}) {
  const { user } = useAuth();

  // If activeSubject is null, show the subjects & miscellaneous selector grid
  // If activeSubject is 'Miscellaneous' or any subject name, show the infinite scroll question feed!
  const [activeSubject, setActiveSubject] = useState(initialSubject && initialSubject !== 'All' ? initialSubject : null);
  const [year, setYear] = useState('All');
  const [difficulty, setDifficulty] = useState('All');
  const [search, setSearch] = useState('');

  // Multi-Exam Switcher State for Practice
  const [activeExam, setActiveExam] = useState(user?.targetExam || 'GATE');
  const currentExamConfig = EXAMS_CONFIG[activeExam] || EXAMS_CONFIG.GATE;
  const currentExamSubjects = currentExamConfig.subjects || SUBJECTS;

  const [selectedConstellationNode, setSelectedConstellationNode] = useState(
    currentExamSubjects[0]?.name || 'Operating Systems'
  );

  useEffect(() => {
    if (currentExamSubjects.length > 0) {
      setSelectedConstellationNode(currentExamSubjects[0].name);
    }
  }, [activeExam]);

  const availableExams = [
    { id: 'GATE', label: 'GATE CS (2000–2026 Active)', active: true, tag: '540 PYQs Live' },
    { id: 'ISRO', label: 'ISRO Scientist / Engineer', active: false, tag: 'Incoming' },
    { id: 'BARC', label: 'BARC OCES / DGFS', active: false, tag: 'Incoming' },
    { id: 'UGCNET', label: 'UGC NET Computer Science', active: false, tag: 'Incoming' },
    { id: 'NIELIT', label: 'NIELIT & Technical Exams', active: false, tag: 'Incoming' }
  ];

  // ----------------------------------------------------------------------
  // VIEW 1: ROUND-SHAPE CURRICULUM CONSTELLATION GRAPH RADAR (No Traditional Boxes)
  // ----------------------------------------------------------------------
  if (!activeSubject) {
    const activeSubjData = currentExamSubjects.find(s => s.name === selectedConstellationNode) || currentExamSubjects[0];

    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 transition-colors">
        {/* Multi-Exam Switcher Bar */}
        <div className="flex items-center space-x-2.5 overflow-x-auto pb-3 mb-8 scrollbar-none">
          {Object.values(EXAMS_CONFIG).map((ex) => (
            <button
              key={ex.id}
              onClick={() => {
                setActiveExam(ex.id);
              }}
              className={`px-4 py-2 rounded-full text-xs font-bold transition-all flex items-center space-x-2 whitespace-nowrap shrink-0 shadow-sm ${
                activeExam === ex.id
                  ? 'bg-sky-500 text-white shadow-sky-500/25 ring-2 ring-sky-300 dark:ring-sky-700'
                  : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-800 hover:border-sky-400'
              }`}
            >
              {activeExam === ex.id && <span className="w-2 h-2 rounded-full bg-white animate-pulse" />}
              <span>{ex.name}</span>
              <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-mono ${
                activeExam === ex.id ? 'bg-white/20 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-500'
              }`}>
                {ex.tag}
              </span>
            </button>
          ))}
        </div>

        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-10">
          <div className="inline-flex items-center space-x-2 px-3.5 py-1 rounded-full bg-sky-50 dark:bg-sky-950/80 border border-sky-200 dark:border-sky-800 text-sky-700 dark:text-sky-300 text-xs font-bold mb-3">
            <Sparkles className="w-3.5 h-3.5 text-sky-500" />
            <span>{currentExamConfig.name} Knowledge Radar • Verified Solutions</span>
          </div>
          <h1 className="text-3xl sm:text-5xl font-black text-slate-900 dark:text-white tracking-tight">
            {currentExamConfig.name} Radar
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-2 max-w-xl mx-auto">
            Click any orbital subject node on the circular radar to open its verified question stream with infinite scrolling, filters, and mathematical proofs.
          </p>
        </div>

        {/* Circular Radar Graph in Round Shape */}
        <div className="relative p-6 sm:p-10 rounded-3xl bg-gradient-to-b from-sky-50/50 via-white to-slate-50/50 dark:from-slate-900/60 dark:via-slate-900/40 dark:to-slate-950/60 border border-sky-100 dark:border-slate-800/80 shadow-xl backdrop-blur-md mb-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            {/* Left 7 Columns: Round Constellation Graph Canvas */}
            <div className="lg:col-span-7 flex items-center justify-center relative min-h-[420px] py-4">
              {/* Outer Orbit Rings */}
              <div className="absolute w-[340px] h-[340px] sm:w-[400px] sm:h-[400px] rounded-full border border-dashed border-sky-400/30 dark:border-sky-500/20 animate-spin-slow pointer-events-none" />
              <div className="absolute w-[240px] h-[240px] sm:w-[280px] sm:h-[280px] rounded-full border border-indigo-400/30 dark:border-indigo-500/20 pointer-events-none" />

              {/* Sweeping Radar Scanner Line */}
              <div className="absolute w-[340px] h-[340px] sm:w-[400px] sm:h-[400px] rounded-full pointer-events-none overflow-hidden flex items-center justify-center">
                <div className="w-1/2 h-0.5 bg-gradient-to-r from-transparent to-sky-400 dark:to-sky-300 origin-right animate-radar" />
              </div>

              {/* Central Core: Miscellaneous / Full Matrix */}
              <button
                type="button"
                onClick={() => setActiveSubject('Miscellaneous')}
                className="relative z-20 w-32 h-32 rounded-full bg-gradient-to-tr from-sky-600 via-indigo-600 to-blue-700 text-white flex flex-col items-center justify-center text-center shadow-2xl shadow-sky-500/30 hover:scale-105 transition-all group cursor-pointer"
              >
                <Shuffle className="w-5 h-5 mb-1 text-sky-200 group-hover:rotate-180 transition-transform duration-500" />
                <span className="text-[9px] font-black uppercase tracking-wider text-sky-200">CROSS-SYLLABUS</span>
                <span className="text-xs font-black">MISCELLANEOUS</span>
                <span className="text-[9px] text-sky-200/90 mt-0.5">Solve All Qs →</span>
              </button>

              {/* Orbital Round Subject Nodes */}
              <div className="absolute inset-0 flex items-center justify-center">
                {currentExamSubjects.map((sub, idx) => {
                  const angle = (idx / currentExamSubjects.length) * (2 * Math.PI);
                  const radius = 155; // distance from center in px
                  const x = Math.cos(angle) * radius;
                  const y = Math.sin(angle) * radius;
                  const isSelected = selectedConstellationNode === sub.name;

                  return (
                    <button
                      key={sub.id || idx}
                      type="button"
                      onClick={() => {
                        setSelectedConstellationNode(sub.name);
                        if (isSelected) {
                          setActiveSubject(sub.id || sub.name);
                        }
                      }}
                      onDoubleClick={() => setActiveSubject(sub.id || sub.name)}
                      style={{
                        transform: `translate(${x}px, ${y}px)`
                      }}
                      className={`absolute px-3 py-1.5 rounded-full text-xs font-bold transition-all shadow-md flex items-center space-x-1.5 whitespace-nowrap cursor-pointer z-10 ${
                        isSelected
                          ? 'bg-sky-500 text-white scale-110 shadow-lg shadow-sky-500/40 ring-4 ring-sky-300 dark:ring-sky-800'
                          : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:border-sky-400 hover:text-sky-600'
                      }`}
                      title={`Click to inspect, double-click to solve ${sub.name}`}
                    >
                      <span className={`w-2 h-2 rounded-full ${isSelected ? 'bg-white animate-ping' : 'bg-sky-500'}`} />
                      <span>{sub.name.split(' ')[0]}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Right 5 Columns: Selected Subject Live Telemetry */}
            <div className="lg:col-span-5 p-6 sm:p-7 rounded-3xl bg-white/90 dark:bg-slate-800/90 border border-sky-100 dark:border-slate-700 space-y-4 shadow-sm">
              <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-700 text-xs">
                <span className="font-bold text-sky-600 dark:text-sky-400 uppercase tracking-wider flex items-center space-x-1.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                  <span>Discipline Telemetry</span>
                </span>
                <span className="text-slate-500 font-mono text-[11px]">2000–2026 Archive</span>
              </div>

              <div>
                <h3 className="text-2xl font-black text-slate-900 dark:text-white">
                  {activeSubjData.name}
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 leading-relaxed">
                  Verified previous year questions with step-by-step mathematical proofs. High recurrence frequency across GATE, ISRO, BARC, and UGC NET.
                </p>
              </div>

              <div className="space-y-2 text-xs pt-2">
                <div className="flex justify-between py-2 border-b border-slate-100 dark:border-slate-700/60">
                  <span className="text-slate-500">Historical Weightage:</span>
                  <strong className="text-indigo-600 dark:text-indigo-400 font-mono">8 – 14 Marks</strong>
                </div>
                <div className="flex justify-between py-2 border-b border-slate-100 dark:border-slate-700/60">
                  <span className="text-slate-500">Instant Derivations:</span>
                  <strong className="text-emerald-600 dark:text-emerald-400 flex items-center space-x-1">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>100% Solved Proofs</span>
                  </strong>
                </div>
                <div className="flex justify-between py-2 border-b border-slate-100 dark:border-slate-700/60">
                  <span className="text-slate-500">Question Format:</span>
                  <strong className="text-slate-700 dark:text-slate-300 font-medium">MCQ, MSQ & NAT</strong>
                </div>
                <div className="flex justify-between py-2">
                  <span className="text-slate-500">Supported Target Exams:</span>
                  <strong className="text-slate-700 dark:text-slate-300">GATE, ISRO, BARC, UGC NET</strong>
                </div>
              </div>

              <div className="pt-3 space-y-2">
                <button
                  type="button"
                  onClick={() => setActiveSubject(activeSubjData.id)}
                  className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-sky-500 via-indigo-600 to-blue-600 hover:from-sky-400 hover:to-indigo-500 text-white font-bold text-xs shadow-lg shadow-sky-500/25 transition-all hover:scale-[1.02] flex items-center justify-center space-x-2"
                >
                  <span>Stream {activeSubjData.name} Questions →</span>
                  <ArrowRight className="w-4 h-4" />
                </button>

                <button
                  type="button"
                  onClick={() => setActiveSubject('Miscellaneous')}
                  className="w-full py-2.5 rounded-2xl bg-slate-100 dark:bg-slate-700/60 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-bold text-xs transition-colors flex items-center justify-center space-x-1.5"
                >
                  <Shuffle className="w-3.5 h-3.5" />
                  <span>Or Stream Miscellaneous (All Subjects Mixed)</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ----------------------------------------------------------------------
  // VIEW 2: INFINITE SCROLL QUESTION FEED FOR SELECTED SUBJECT
  // ----------------------------------------------------------------------
  const isMisc = activeSubject === 'Miscellaneous';

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 transition-colors">
      {/* Top Breadcrumb & Back Button */}
      <div className="flex items-center justify-between gap-4 mb-6">
        <button
          onClick={() => setActiveSubject(null)}
          className="flex items-center space-x-2 text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:underline bg-indigo-50 dark:bg-indigo-950/70 px-3.5 py-2 rounded-xl border border-indigo-200 dark:border-indigo-800 transition-all"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to All Subject Boxes</span>
        </button>

        <div className="flex items-center space-x-2">
          <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800">
            {isMisc ? 'Miscellaneous Shuffle' : activeSubject}
          </span>
          <span className="text-xs font-mono font-medium text-slate-500 dark:text-slate-400">
            {totalCount} Questions Found
          </span>
        </div>
      </div>

      {/* Filter Toolbar (Search, Difficulty, GATE Year) */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/90 dark:border-slate-800 shadow-sm p-5 mb-8 transition-colors">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-3">
          {/* Search Input */}
          <div>
            <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1">
              Search Concepts / Keywords
            </label>
            <form onSubmit={handleSearchSubmit} className="relative">
              <input
                type="text"
                placeholder="e.g. Paging, Dijkstra, BCNF"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-3 pr-8 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 outline-none focus:ring-2 focus:ring-indigo-500"
              />
              <button type="submit" className="absolute right-2.5 top-2 text-slate-400 hover:text-indigo-600">
                <Search className="w-3.5 h-3.5" />
              </button>
            </form>
          </div>

          {/* Difficulty Filter */}
          <div>
            <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1">
              Difficulty
            </label>
            <select
              value={difficulty}
              onChange={(e) => setDifficulty(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 outline-none"
            >
              <option value="All">All Difficulties</option>
              <option value="Easy">Easy (Foundational)</option>
              <option value="Medium">Medium (Exam Standard)</option>
              <option value="Hard">Hard (Expert / Multi-concept)</option>
            </select>
          </div>

          {/* GATE Year Filter (2000 to 2026) */}
          <div>
            <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1">
              GATE Year (2000 - 2026)
            </label>
            <select
              value={year}
              onChange={(e) => setYear(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 outline-none"
            >
              <option value="All">All Years (2000 to 2026)</option>
              {YEARS.map((y) => (
                <option key={y} value={y}>
                  GATE {y}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex items-center justify-between text-[11px] pt-2 border-t border-slate-100 dark:border-slate-800 text-slate-500">
          <span>Showing loaded: <strong className="text-slate-800 dark:text-slate-200 font-mono">{questions.length}</strong> of {totalCount}</span>
          <button
            onClick={handleResetFilters}
            className="flex items-center space-x-1 text-slate-500 hover:text-indigo-600 transition-colors"
          >
            <RotateCcw className="w-3 h-3" />
            <span>Reset Filters</span>
          </button>
        </div>
      </div>

      {/* Infinite Scrolling Feed */}
      {loading ? (
        <div className="py-24 text-center">
          <div className="w-10 h-10 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-sm font-semibold text-slate-600 dark:text-slate-400">Loading questions...</p>
        </div>
      ) : questions.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-12 text-center max-w-md mx-auto">
          <AlertCircle className="w-10 h-10 text-amber-500 mx-auto mb-3" />
          <h3 className="text-base font-bold text-slate-800 dark:text-slate-200">No matching questions</h3>
          <p className="text-xs text-slate-500 mt-1 mb-4">Try clearing filters or search query.</p>
          <button
            onClick={handleResetFilters}
            className="px-4 py-2 bg-indigo-600 text-white rounded-xl text-xs font-semibold"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="space-y-6">
          {questions.map((q, idx) => {
            const isLast = idx === questions.length - 1;
            return (
              <div ref={isLast ? lastQuestionElementRef : null} key={q._id || q.qId || idx}>
                <QuestionCard
                  question={q}
                  index={idx + 1}
                  mode="practice"
                />
              </div>
            );
          })}

          {/* Loading More Indicator */}
          {loadingMore && (
            <div className="py-6 text-center flex items-center justify-center space-x-2 text-xs font-semibold text-indigo-600 dark:text-indigo-400">
              <div className="w-5 h-5 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
              <span>Loading more questions (Infinite Scroll)...</span>
            </div>
          )}

          {/* End of Feed Banner */}
          {!hasMore && questions.length > 0 && (
            <div className="py-8 text-center text-xs font-medium text-slate-400 border-t border-slate-200 dark:border-slate-800">
              ✓ All {questions.length} questions for {activeSubject} have been loaded.
            </div>
          )}
        </div>
      )}
    </div>
  );
}
