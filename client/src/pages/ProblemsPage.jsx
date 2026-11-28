import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { 
  Search, Filter, CheckCircle2, Circle, Shuffle, FileText, 
  Sparkles, Target, ArrowUpDown, ChevronRight, Check, Star, 
  Zap, List, Calculator, ArrowUp, Layers, BookOpen, AlertCircle, RefreshCw
} from 'lucide-react';
import { SUBJECTS, YEARS, EXAMS_CONFIG } from '../utils/constants';
import { useAuth } from '../context/AuthContext';
import { api } from '../utils/api';
import StreamQuestionCard from '../components/StreamQuestionCard';
import ScientificCalculator from '../components/ScientificCalculator';

export default function ProblemsPage({ onOpenExamOnboarding }) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  // Mode: 'stream' (Infinite Practice Stream) | 'table' (LeetCode Table View)
  const [viewMode, setViewMode] = useState('stream');

  // Filters
  const [activeSubject, setActiveSubject] = useState(() => searchParams.get('subject') || 'All');
  const [activeSubtopic, setActiveSubtopic] = useState(() => searchParams.get('topic') || 'All');
  const [selectedDifficulty, setSelectedDifficulty] = useState('All');
  const [selectedYear, setSelectedYear] = useState('All');
  const [selectedStatus, setSelectedStatus] = useState('All'); // 'All' | 'Solved' | 'Todo'
  const [searchQuery, setSearchQuery] = useState('');

  // Sync with searchParams if navigated from external link
  useEffect(() => {
    const s = searchParams.get('subject');
    if (s && s !== activeSubject) {
      setActiveSubject(s);
      setActiveSubtopic('All');
    }
  }, [searchParams]);

  // Subtopics registry from server
  const [subtopicsMap, setSubtopicsMap] = useState({});
  const [loadingSubtopics, setLoadingSubtopics] = useState(true);

  // Table View Questions
  const [tableQuestions, setTableQuestions] = useState([]);
  const [totalTableCount, setTotalTableCount] = useState(0);
  const [loadingTable, setLoadingTable] = useState(false);

  // Infinite Scroll Stream Questions
  const [streamQuestions, setStreamQuestions] = useState([]);
  const [streamTotalCount, setStreamTotalCount] = useState(0);
  const [streamLoading, setStreamLoading] = useState(true);
  const [streamLoadingMore, setStreamLoadingMore] = useState(false);
  const [streamHasMore, setStreamHasMore] = useState(true);

  // Floating Calculator & Scroll-to-top
  const [isCalcOpen, setIsCalcOpen] = useState(false);
  const [showScrollTop, setShowScrollTop] = useState(false);

  // Observer Sentinel for Infinite Scroll
  const observerTarget = useRef(null);

  const currentExamKey = user?.targetExam || 'GATE';
  const currentExamConfig = EXAMS_CONFIG[currentExamKey] || EXAMS_CONFIG.GATE;
  const currentExamSubjects = currentExamConfig.subjects || SUBJECTS;

  const solvedIds = (user?.solvedQuestions || []).map(s => s.qId);

  // 1. Fetch Subtopics Grouped by Subject on mount
  useEffect(() => {
    loadSubtopics();
  }, []);

  const loadSubtopics = async () => {
    try {
      setLoadingSubtopics(true);
      const res = await api.getSubtopics();
      if (res && res.subtopics) {
        setSubtopicsMap(res.subtopics);
      }
    } catch (e) {
      console.error('Failed to load subtopics:', e);
    } finally {
      setLoadingSubtopics(false);
    }
  };

  // Derive available subtopics for current activeSubject
  const currentSubtopicsList = React.useMemo(() => {
    if (activeSubject !== 'All') {
      return subtopicsMap[activeSubject] || [];
    }
    // When "All" is active, aggregate all subtopics across all subjects
    const all = [];
    Object.keys(subtopicsMap).forEach((sub) => {
      (subtopicsMap[sub] || []).forEach((item) => {
        all.push({ ...item, subject: sub });
      });
    });
    return all.sort((a, b) => b.count - a.count);
  }, [activeSubject, subtopicsMap]);

  // Reset activeSubtopic when subject changes
  const handleSubjectChange = (newSubject) => {
    setActiveSubject(newSubject);
    setActiveSubtopic('All');
  };

  // 2. Load Infinite Stream Questions (Initial & Reset on filter changes)
  useEffect(() => {
    if (viewMode === 'stream') {
      fetchStreamInitial();
    } else {
      fetchTableQuestions();
    }
  }, [viewMode, activeSubject, activeSubtopic, selectedDifficulty, selectedYear]);

  const fetchStreamInitial = async () => {
    try {
      setStreamLoading(true);
      setStreamHasMore(true);

      const params = {
        limit: 8,
        skip: 0
      };

      if (activeSubject !== 'All') params.subject = activeSubject;
      if (activeSubtopic !== 'All') params.topic = activeSubtopic;
      if (selectedDifficulty !== 'All') params.difficulty = selectedDifficulty;
      if (selectedYear !== 'All') params.year = selectedYear;
      if (searchQuery.trim()) params.search = searchQuery.trim();

      const res = await api.getQuestions(params);
      if (res && res.questions) {
        setStreamQuestions(res.questions);
        setStreamTotalCount(res.total || res.questions.length);
        if (res.questions.length >= (res.total || 0) || res.questions.length === 0) {
          setStreamHasMore(false);
        }
      }
    } catch (err) {
      console.error('Error fetching stream questions:', err);
    } finally {
      setStreamLoading(false);
    }
  };

  // Infinite Scroll Load Next Batch
  const loadMoreStreamQuestions = useCallback(async () => {
    if (streamLoadingMore || !streamHasMore || streamLoading) return;

    try {
      setStreamLoadingMore(true);
      const params = {
        limit: 8,
        skip: streamQuestions.length
      };

      if (activeSubject !== 'All') params.subject = activeSubject;
      if (activeSubtopic !== 'All') params.topic = activeSubtopic;
      if (selectedDifficulty !== 'All') params.difficulty = selectedDifficulty;
      if (selectedYear !== 'All') params.year = selectedYear;
      if (searchQuery.trim()) params.search = searchQuery.trim();

      const res = await api.getQuestions(params);
      if (res && res.questions && res.questions.length > 0) {
        setStreamQuestions((prev) => {
          const existingIds = new Set(prev.map(q => q.qId || q._id));
          const fresh = res.questions.filter(q => !existingIds.has(q.qId || q._id));
          const updated = [...prev, ...fresh];
          if (updated.length >= (res.total || 0) || fresh.length === 0) {
            setStreamHasMore(false);
          }
          return updated;
        });
      } else {
        setStreamHasMore(false);
      }
    } catch (err) {
      console.error('Error loading more stream questions:', err);
      setStreamHasMore(false);
    } finally {
      setStreamLoadingMore(false);
    }
  }, [streamQuestions.length, streamLoadingMore, streamHasMore, streamLoading, activeSubject, activeSubtopic, selectedDifficulty, selectedYear, searchQuery]);

  // IntersectionObserver for Infinite Scroll
  useEffect(() => {
    if (viewMode !== 'stream') return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && streamHasMore && !streamLoadingMore && !streamLoading) {
          loadMoreStreamQuestions();
        }
      },
      { threshold: 0.1 }
    );

    const currentElem = observerTarget.current;
    if (currentElem) {
      observer.observe(currentElem);
    }

    return () => {
      if (currentElem) observer.unobserve(currentElem);
    };
  }, [viewMode, streamHasMore, streamLoadingMore, streamLoading, loadMoreStreamQuestions]);

  // 3. Table View Fetch
  const fetchTableQuestions = async () => {
    try {
      setLoadingTable(true);
      const params = {
        limit: 100,
        skip: 0
      };

      if (activeSubject !== 'All') params.subject = activeSubject;
      if (activeSubtopic !== 'All') params.topic = activeSubtopic;
      if (selectedDifficulty !== 'All') params.difficulty = selectedDifficulty;
      if (selectedYear !== 'All') params.year = selectedYear;
      if (searchQuery.trim()) params.search = searchQuery.trim();

      const res = await api.getQuestions(params);
      if (res && res.questions) {
        setTableQuestions(res.questions);
        setTotalTableCount(res.total || res.questions.length);
      }
    } catch (err) {
      console.error('Error fetching table problems:', err);
    } finally {
      setLoadingTable(false);
    }
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (viewMode === 'stream') {
      fetchStreamInitial();
    } else {
      fetchTableQuestions();
    }
  };

  // Scroll to Top Listener
  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 400) {
        setShowScrollTop(true);
      } else {
        setShowScrollTop(false);
      }
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Filter client-side status for stream / table if selected
  const filteredStreamQuestions = streamQuestions.filter((q) => {
    const isSolved = solvedIds.includes(q.qId) || solvedIds.includes(q._id);
    if (selectedStatus === 'Solved' && !isSolved) return false;
    if (selectedStatus === 'Todo' && isSolved) return false;
    return true;
  });

  const filteredTableQuestions = tableQuestions.filter((q) => {
    const isSolved = solvedIds.includes(q.qId) || solvedIds.includes(q._id);
    if (selectedStatus === 'Solved' && !isSolved) return false;
    if (selectedStatus === 'Todo' && isSolved) return false;
    return true;
  });

  // Helper to resolve question difficulty if missing in older session items
  const getDifficulty = (s) => {
    if (s.difficulty) return s.difficulty;
    const found = streamQuestions.find(q => q.qId === s.qId || q._id === s.qId) ||
                  tableQuestions.find(q => q.qId === s.qId || q._id === s.qId);
    if (found?.difficulty) return found.difficulty;
    return 'Medium';
  };

  // Calculate session solved counts
  const solvedList = (user?.solvedQuestions || []).filter(s => s.isCorrect !== false);
  const totalSolved = solvedList.length;
  const easySolved = solvedList.filter(s => getDifficulty(s) === 'Easy').length;
  const medSolved = solvedList.filter(s => getDifficulty(s) === 'Medium').length;
  const hardSolved = solvedList.filter(s => getDifficulty(s) === 'Hard').length;
  const totalBankQuestions = currentExamConfig.pyqCount || 540;
  const solvedPercent = Math.min(100, Math.round((totalSolved / totalBankQuestions) * 100));

  // Current Subtopic Progress
  const currentSubtopicSolvedCount = streamQuestions.filter(q => solvedIds.includes(q.qId)).length;

  // Pick Random Question
  const handlePickRandom = () => {
    const pool = viewMode === 'stream' ? streamQuestions : tableQuestions;
    if (pool.length === 0) return;
    const randomIndex = Math.floor(Math.random() * pool.length);
    const targetQ = pool[randomIndex];
    navigate(`/problems/${targetQ.qId || targetQ._id}`);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 transition-colors">
      {/* 1. Top Topics Bar (Subject Pills) */}
      <div className="flex items-center space-x-2 overflow-x-auto pb-2 mb-3 scrollbar-none text-xs">
        <button
          onClick={() => handleSubjectChange('All')}
          className={`px-3.5 py-1.5 rounded-full font-bold whitespace-nowrap transition-colors flex items-center space-x-1.5 ${
            activeSubject === 'All'
              ? 'bg-slate-900 dark:bg-white text-white dark:text-neutral-900 shadow-sm'
              : 'bg-slate-100 dark:bg-neutral-800 text-slate-600 dark:text-neutral-400 hover:bg-slate-200 dark:hover:bg-neutral-700'
          }`}
        >
          <Layers className="w-3.5 h-3.5" />
          <span>All Topics</span>
        </button>

        {currentExamSubjects.map((sub) => (
          <button
            key={sub.id || sub.name}
            onClick={() => handleSubjectChange(sub.name)}
            className={`px-3.5 py-1.5 rounded-full font-bold whitespace-nowrap transition-colors ${
              activeSubject === sub.name
                ? 'bg-slate-900 dark:bg-white text-white dark:text-neutral-900 shadow-sm'
                : 'bg-slate-100 dark:bg-neutral-800 text-slate-600 dark:text-neutral-400 hover:bg-slate-200 dark:hover:bg-neutral-700'
            }`}
          >
            {sub.name}
          </button>
        ))}
      </div>

      {/* Main Grid: Left Stream/Table (8 cols) & Right Progress Sidebar (4 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Toolbar + Stream / Table */}
        <div className="lg:col-span-8 space-y-4">
          {/* Controls Toolbar: Mode Switcher & Filters */}
          <div className="bg-white dark:bg-[#262626] p-3 rounded-2xl border border-slate-200 dark:border-neutral-800 shadow-sm space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              {/* Practice Mode Toggle: Infinite Scroll vs Table */}
              <div className="flex items-center space-x-1 bg-slate-100 dark:bg-neutral-900 p-1 rounded-xl">
                <button
                  onClick={() => setViewMode('stream')}
                  className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                    viewMode === 'stream'
                      ? 'bg-amber-500 text-white shadow-sm'
                      : 'text-slate-600 dark:text-neutral-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                  title="Solve all MCQs continuously without opening single pages"
                >
                  <Zap className="w-3.5 h-3.5" />
                  <span>Infinite Scroll Mode</span>
                </button>

                <button
                  onClick={() => setViewMode('table')}
                  className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                    viewMode === 'table'
                      ? 'bg-white dark:bg-neutral-800 text-slate-900 dark:text-white shadow-sm'
                      : 'text-slate-600 dark:text-neutral-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                  title="View standard directory problem table"
                >
                  <List className="w-3.5 h-3.5" />
                  <span>Table View</span>
                </button>
              </div>

              {/* Random Question Pick */}
              <button
                onClick={handlePickRandom}
                title="Pick Random Question"
                className="flex items-center space-x-1.5 px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-neutral-800 hover:bg-slate-200 dark:hover:bg-neutral-700 text-slate-800 dark:text-neutral-200 text-xs font-bold transition-all shrink-0 border border-slate-200 dark:border-neutral-700"
              >
                <Shuffle className="w-3.5 h-3.5 text-amber-500" />
                <span>Pick Random</span>
              </button>
            </div>

            {/* Filter Controls Row */}
            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              {/* Search Bar */}
              <form onSubmit={handleSearchSubmit} className="relative flex-1 min-w-[200px]">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
                <input
                  type="text"
                  placeholder="Search questions, concepts, formulas..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-8 pr-3 py-1.5 rounded-xl border border-slate-200 dark:border-neutral-700 bg-slate-50 dark:bg-neutral-900 text-xs text-slate-900 dark:text-white outline-none focus:border-amber-500"
                />
              </form>

              {/* Difficulty Dropdown */}
              <select
                value={selectedDifficulty}
                onChange={(e) => setSelectedDifficulty(e.target.value)}
                className="px-2.5 py-1.5 rounded-xl border border-slate-200 dark:border-neutral-700 bg-slate-50 dark:bg-neutral-900 text-xs font-semibold text-slate-700 dark:text-neutral-200 outline-none"
              >
                <option value="All">Difficulty: All</option>
                <option value="Easy">Easy</option>
                <option value="Medium">Medium</option>
                <option value="Hard">Hard</option>
              </select>

              {/* Subtopic Dropdown (At side of Difficulty box) */}
              <select
                value={activeSubtopic}
                onChange={(e) => setActiveSubtopic(e.target.value)}
                className="px-2.5 py-1.5 rounded-xl border border-slate-200 dark:border-neutral-700 bg-slate-50 dark:bg-neutral-900 text-xs font-semibold text-slate-700 dark:text-neutral-200 outline-none max-w-[220px] truncate"
                title="Select Subtopic"
              >
                <option value="All">
                  Subtopic: All {currentSubtopicsList.length > 0 ? `(${currentSubtopicsList.length})` : ''}
                </option>
                {currentSubtopicsList.map((st, idx) => (
                  <option key={st.topic || idx} value={st.topic}>
                    {st.topic} ({st.count})
                  </option>
                ))}
              </select>

              {/* Status Dropdown */}
              <select
                value={selectedStatus}
                onChange={(e) => setSelectedStatus(e.target.value)}
                className="px-2.5 py-1.5 rounded-xl border border-slate-200 dark:border-neutral-700 bg-slate-50 dark:bg-neutral-900 text-xs font-semibold text-slate-700 dark:text-neutral-200 outline-none"
              >
                <option value="All">Status: All</option>
                <option value="Solved">Solved</option>
                <option value="Todo">Todo</option>
              </select>

              {/* Year Dropdown */}
              <select
                value={selectedYear}
                onChange={(e) => setSelectedYear(e.target.value)}
                className="px-2.5 py-1.5 rounded-xl border border-slate-200 dark:border-neutral-700 bg-slate-50 dark:bg-neutral-900 text-xs font-semibold text-slate-700 dark:text-neutral-200 outline-none"
              >
                <option value="All">Year: All</option>
                {YEARS.map(y => (
                  <option key={y} value={y}>{y}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Subtopic Banner Header */}
          <div className="flex flex-wrap items-center justify-between gap-2 px-1">
            <div className="flex items-center space-x-2">
              <span className="font-extrabold text-sm sm:text-base text-slate-900 dark:text-white">
                {activeSubtopic === 'All' ? `${activeSubject} Questions` : activeSubtopic}
              </span>
              <span className="text-[11px] font-mono px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20 font-bold">
                {viewMode === 'stream' ? `${streamTotalCount} Qs in stream` : `${totalTableCount} Qs`}
              </span>
            </div>

            {viewMode === 'stream' && (
              <span className="text-xs text-slate-500 dark:text-neutral-400 font-medium flex items-center space-x-1">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                <span>Solved: <strong>{currentSubtopicSolvedCount}</strong></span>
              </span>
            )}
          </div>

          {/* VIEW MODE 1: INFINITE SCROLLING STREAM (CONTINUOUS PRACTICE) */}
          {viewMode === 'stream' && (
            <div className="space-y-5">
              {streamLoading ? (
                <div className="py-20 text-center bg-white dark:bg-[#262626] rounded-2xl border border-slate-200 dark:border-neutral-800">
                  <div className="w-8 h-8 border-3 border-amber-500 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
                  <p className="font-bold text-xs text-slate-700 dark:text-neutral-300">
                    Loading {activeSubtopic !== 'All' ? activeSubtopic : activeSubject} questions stream...
                  </p>
                </div>
              ) : filteredStreamQuestions.length === 0 ? (
                <div className="py-20 text-center bg-white dark:bg-[#262626] rounded-2xl border border-slate-200 dark:border-neutral-800 px-4">
                  <AlertCircle className="w-10 h-10 text-slate-400 mx-auto mb-3" />
                  <h3 className="font-bold text-sm text-slate-800 dark:text-neutral-200 mb-1">
                    No questions found matching your filter
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-neutral-400 max-w-sm mx-auto mb-4">
                    Try switching subtopics, resetting difficulty, or clearing the search query.
                  </p>
                  <button
                    onClick={() => {
                      setActiveSubtopic('All');
                      setSelectedDifficulty('All');
                      setSelectedStatus('All');
                      setSearchQuery('');
                    }}
                    className="px-4 py-2 bg-amber-500 hover:bg-amber-600 text-white rounded-xl text-xs font-bold transition-colors"
                  >
                    Reset Filters
                  </button>
                </div>
              ) : (
                <>
                  {filteredStreamQuestions.map((q, idx) => (
                    <StreamQuestionCard
                      key={q.qId || q._id || idx}
                      question={q}
                      index={idx + 1}
                    />
                  ))}

                  {/* Infinite Scroll Bottom Sentinel */}
                  <div ref={observerTarget} className="py-6 text-center">
                    {streamLoadingMore ? (
                      <div className="flex items-center justify-center space-x-2 text-xs font-bold text-amber-500 py-4">
                        <div className="w-5 h-5 border-2 border-amber-500 border-t-transparent rounded-full animate-spin" />
                        <span>Loading next batch of questions...</span>
                      </div>
                    ) : streamHasMore ? (
                      <button
                        onClick={loadMoreStreamQuestions}
                        className="px-5 py-2.5 rounded-xl bg-slate-100 dark:bg-neutral-800 hover:bg-slate-200 dark:hover:bg-neutral-700 text-slate-700 dark:text-neutral-200 font-bold text-xs transition-colors"
                      >
                        Load More Questions ▾
                      </button>
                    ) : (
                      <div className="p-6 rounded-2xl bg-slate-100/60 dark:bg-neutral-900 border border-slate-200 dark:border-neutral-800 text-center space-y-1">
                        <CheckCircle2 className="w-6 h-6 text-emerald-500 mx-auto mb-1" />
                        <h4 className="font-bold text-xs text-slate-800 dark:text-white">
                          End of Stream for {activeSubtopic === 'All' ? activeSubject : activeSubtopic}
                        </h4>
                        <p className="text-[11px] text-slate-500 dark:text-neutral-400">
                          You loaded all {filteredStreamQuestions.length} questions in this subtopic. Select another subtopic above to continue!
                        </p>
                      </div>
                    )}
                  </div>
                </>
              )}
            </div>
          )}

          {/* VIEW MODE 2: LEETCODE TABLE VIEW */}
          {viewMode === 'table' && (
            <div className="bg-white dark:bg-[#262626] rounded-xl border border-slate-200 dark:border-neutral-800 shadow-sm overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-neutral-800 text-[11px] font-bold text-slate-500 dark:text-neutral-400 bg-slate-50/70 dark:bg-neutral-900/50">
                      <th className="py-2.5 px-3 w-10 text-center">Status</th>
                      <th className="py-2.5 px-3">Title & Concept</th>
                      <th className="py-2.5 px-3 hidden sm:table-cell">Subtopic</th>
                      <th className="py-2.5 px-3 w-20 text-center">Proof</th>
                      <th className="py-2.5 px-3 w-24">Difficulty</th>
                      <th className="py-2.5 px-3 w-24 hidden md:table-cell">Exam / Year</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-neutral-800/80">
                    {loadingTable ? (
                      <tr>
                        <td colSpan="6" className="py-16 text-center text-slate-400">
                          <div className="w-6 h-6 border-2 border-amber-500 border-t-transparent rounded-full animate-spin mx-auto mb-2" />
                          <span>Loading questions from database...</span>
                        </td>
                      </tr>
                    ) : filteredTableQuestions.length === 0 ? (
                      <tr>
                        <td colSpan="6" className="py-16 text-center text-slate-400">
                          <p className="font-semibold text-slate-600 dark:text-neutral-300">No questions found matching your filters.</p>
                          <p className="text-[11px] text-slate-400 mt-1">Try resetting filters or search query.</p>
                        </td>
                      </tr>
                    ) : (
                      filteredTableQuestions.map((q, idx) => {
                        const isSolved = solvedIds.includes(q.qId) || solvedIds.includes(q._id);
                        const qIdentifier = q.qId || q._id;

                        let diffColor = 'text-lc-medium bg-lc-medium-subtle';
                        if (q.difficulty === 'Easy') diffColor = 'text-lc-easy bg-lc-easy-subtle';
                        if (q.difficulty === 'Hard') diffColor = 'text-lc-hard bg-lc-hard-subtle';

                        return (
                          <tr 
                            key={qIdentifier || idx}
                            onClick={() => navigate(`/problems/${qIdentifier}`)}
                            className="hover:bg-slate-50/80 dark:hover:bg-neutral-800/60 cursor-pointer transition-colors group"
                          >
                            <td className="py-3 px-3 text-center">
                              {isSolved ? (
                                <CheckCircle2 className="w-4 h-4 text-emerald-500 mx-auto" />
                              ) : (
                                <Circle className="w-3.5 h-3.5 text-slate-300 dark:text-neutral-600 mx-auto" />
                              )}
                            </td>

                            <td className="py-3 px-3">
                              <span className="font-semibold text-slate-800 dark:text-neutral-200 group-hover:text-amber-500 transition-colors line-clamp-1">
                                {idx + 1}. {q.topic || q.questionText.substring(0, 70)}...
                              </span>
                              <span className="text-[10px] text-slate-400 dark:text-neutral-500 block sm:hidden">
                                {q.subject} • {q.year}
                              </span>
                            </td>

                            <td className="py-3 px-3 hidden sm:table-cell">
                              <span className="inline-block px-2 py-0.5 rounded text-[10px] font-medium bg-slate-100 dark:bg-neutral-800 text-slate-600 dark:text-neutral-400">
                                {q.topic || q.subject}
                              </span>
                            </td>

                            <td className="py-3 px-3 text-center">
                              <span title="Step-by-step mathematical proof available">
                                <FileText className="w-4 h-4 text-sky-500 mx-auto" />
                              </span>
                            </td>

                            <td className="py-3 px-3">
                              <span className={`inline-block px-2 py-0.5 rounded text-[11px] font-bold ${diffColor}`}>
                                {q.difficulty}
                              </span>
                            </td>

                            <td className="py-3 px-3 hidden md:table-cell text-slate-500 dark:text-neutral-400 font-mono text-[11px]">
                              {q.year} • {q.marks || 1}M
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>

              <div className="py-2.5 px-4 bg-slate-50 dark:bg-neutral-900 border-t border-slate-200 dark:border-neutral-800 flex items-center justify-between text-[11px] text-slate-500 dark:text-neutral-400">
                <span>Showing {filteredTableQuestions.length} of {totalTableCount} questions</span>
                <span className="font-mono">Official {currentExamConfig.name} Question Bank</span>
              </div>
            </div>
          )}
        </div>

        {/* Right Column (4 cols): Session Progress & Subtopic Mastery */}
        <div className="lg:col-span-4 space-y-4 lg:sticky lg:top-20">
          {/* Session Progress Card with Circular Ring */}
          <div className="bg-white dark:bg-[#262626] p-5 rounded-2xl border border-slate-200 dark:border-neutral-800 shadow-sm">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-neutral-800 mb-4">
              <span className="font-bold text-xs text-slate-900 dark:text-white flex items-center space-x-1.5">
                <Target className="w-4 h-4 text-amber-500" />
                <span>Session Solved Ring</span>
              </span>
              <button
                onClick={onOpenExamOnboarding}
                className="text-[10px] font-bold text-amber-600 dark:text-amber-400 hover:underline"
              >
                {currentExamConfig.name} ▾
              </button>
            </div>

            {/* Circular Ring & Difficulty Breakdown */}
            <div className="flex items-center space-x-6 mb-4">
              <div className="relative w-24 h-24 shrink-0 flex items-center justify-center">
                <svg className="w-full h-full -rotate-90" viewBox="0 0 36 36">
                  <path
                    className="text-slate-100 dark:text-neutral-800"
                    strokeWidth="3.8"
                    stroke="currentColor"
                    fill="none"
                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                  />
                  <path
                    className="text-amber-500"
                    strokeDasharray={`${Math.max(2, solvedPercent)}, 100`}
                    strokeWidth="3.8"
                    strokeLinecap="round"
                    stroke="currentColor"
                    fill="none"
                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                  />
                </svg>
                <div className="absolute text-center">
                  <span className="text-xl font-extrabold font-mono text-slate-900 dark:text-white block leading-none">
                    {totalSolved}
                  </span>
                  <span className="text-[9px] text-slate-400 font-semibold uppercase">
                    Solved
                  </span>
                </div>
              </div>

              <div className="space-y-1.5 flex-1 text-xs font-mono">
                <div className="flex items-center justify-between">
                  <span className="text-lc-easy font-bold">Easy</span>
                  <span className="text-slate-600 dark:text-neutral-300 font-semibold">{easySolved}</span>
                </div>
                <div className="w-full bg-slate-100 dark:bg-neutral-800 h-1.5 rounded-full overflow-hidden">
                  <div className="bg-lc-easy h-full rounded-full" style={{ width: `${Math.min(100, (easySolved / 40) * 100)}%` }} />
                </div>

                <div className="flex items-center justify-between pt-1">
                  <span className="text-lc-medium font-bold">Medium</span>
                  <span className="text-slate-600 dark:text-neutral-300 font-semibold">{medSolved}</span>
                </div>
                <div className="w-full bg-slate-100 dark:bg-neutral-800 h-1.5 rounded-full overflow-hidden">
                  <div className="bg-lc-medium h-full rounded-full" style={{ width: `${Math.min(100, (medSolved / 40) * 100)}%` }} />
                </div>

                <div className="flex items-center justify-between pt-1">
                  <span className="text-lc-hard font-bold">Hard</span>
                  <span className="text-slate-600 dark:text-neutral-300 font-semibold">{hardSolved}</span>
                </div>
                <div className="w-full bg-slate-100 dark:bg-neutral-800 h-1.5 rounded-full overflow-hidden">
                  <div className="bg-lc-hard h-full rounded-full" style={{ width: `${Math.min(100, (hardSolved / 30) * 100)}%` }} />
                </div>
              </div>
            </div>

            <div className="pt-3 border-t border-slate-100 dark:border-neutral-800 text-[11px] text-slate-500 dark:text-neutral-400 flex items-center justify-between">
              <span>Exam Question Archive</span>
              <strong className="text-slate-800 dark:text-neutral-200 font-mono">{totalBankQuestions} PYQs</strong>
            </div>
          </div>

          {/* Daily Problem Challenge */}
          <div className="bg-gradient-to-br from-amber-500/10 via-amber-500/5 to-transparent p-5 rounded-2xl border border-amber-500/20 shadow-sm">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[10px] font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400 flex items-center space-x-1">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Daily Exam Challenge</span>
              </span>
              <span className="text-[10px] font-mono text-slate-400">2026 Core</span>
            </div>

            <h4 className="font-bold text-xs text-slate-900 dark:text-white mb-1.5">
              TLB Effective Memory Access Time (EMAT)
            </h4>
            <p className="text-[11px] text-slate-500 dark:text-neutral-400 leading-relaxed mb-3">
              Demand paging memory management calculation with hit and miss ratios.
            </p>

            <button
              onClick={() => {
                const pool = streamQuestions.length > 0 ? streamQuestions : tableQuestions;
                if (pool.length > 0) {
                  navigate(`/problems/${pool[0].qId || pool[0]._id}`);
                }
              }}
              className="w-full py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-bold text-xs transition-colors flex items-center justify-center space-x-1.5 shadow-sm"
            >
              <span>Solve Today's Challenge</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Calculator Floating Launcher Helper */}
          <div className="bg-gradient-to-br from-indigo-500/10 to-indigo-500/5 p-4 rounded-2xl border border-indigo-500/20 text-xs flex items-center justify-between">
            <div>
              <p className="font-bold text-slate-800 dark:text-neutral-200">Virtual Calculator</p>
              <p className="text-[11px] text-slate-500">Official Exam Approved Functions</p>
            </div>
            <button
              onClick={() => setIsCalcOpen(true)}
              className="p-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white shadow-md transition-colors"
              title="Launch Virtual Calculator"
            >
              <Calculator className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Floating Bottom Action Dock (Scroll To Top & Calculator Pill) */}
      <div className="fixed bottom-6 right-6 z-40 flex items-center space-x-2">
        <button
          onClick={() => setIsCalcOpen(true)}
          className="flex items-center space-x-2 px-3.5 py-2.5 rounded-full bg-slate-900 dark:bg-neutral-800 text-white text-xs font-bold shadow-xl border border-slate-700 dark:border-neutral-700 hover:bg-indigo-600 transition-all hover:scale-105"
        >
          <Calculator className="w-4 h-4 text-amber-400" />
          <span className="hidden sm:inline">Calculator</span>
        </button>

        {showScrollTop && (
          <button
            onClick={scrollToTop}
            title="Scroll to Top"
            className="p-2.5 rounded-full bg-amber-500 hover:bg-amber-600 text-white shadow-xl transition-all hover:scale-105"
          >
            <ArrowUp className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Scientific Calculator Modal */}
      <ScientificCalculator
        isOpen={isCalcOpen}
        onClose={() => setIsCalcOpen(false)}
      />
    </div>
  );
}
