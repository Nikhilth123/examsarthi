import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { 
  ArrowLeft, ArrowRight, Star, Clock, Check, X, CheckCircle2, 
  HelpCircle, Calculator, Edit3, Sparkles, BookOpen, ChevronLeft, 
  ChevronRight, RefreshCw, Layers, ShieldCheck, Share2 
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { api } from '../utils/api';
import { useAuth } from '../context/AuthContext';
import ScientificCalculator from '../components/ScientificCalculator';

export default function ProblemWorkspacePage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, updateUser } = useAuth();

  const [question, setQuestion] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Active Left Tab: 'description' | 'editorial' | 'submissions'
  const [activeTab, setActiveTab] = useState('description');

  // Interactive Solution State
  const [userSelectedOption, setUserSelectedOption] = useState(null);
  const [natAnswer, setNatAnswer] = useState('');
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  const [isBookmarked, setIsBookmarked] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // Scratchpad Notes & Calculator
  const [notes, setNotes] = useState('');
  const [activeToolTab, setActiveToolTab] = useState('notes'); // 'notes' | 'calculator'
  const [isCalcOpen, setIsCalcOpen] = useState(false);

  // Stopwatch Timer
  const [seconds, setSeconds] = useState(0);
  const [isTimerRunning, setIsTimerRunning] = useState(true);

  useEffect(() => {
    let interval = null;
    if (isTimerRunning) {
      interval = setInterval(() => setSeconds(s => s + 1), 1000);
    }
    return () => clearInterval(interval);
  }, [isTimerRunning]);

  const formatTimer = (totalSeconds) => {
    const mins = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  useEffect(() => {
    loadQuestion(id);
    setSeconds(0);
    setIsTimerRunning(true);
  }, [id]);

  const loadQuestion = async (qId) => {
    try {
      setLoading(true);
      setError(null);
      setIsSubmitted(false);
      setUserSelectedOption(null);
      setNatAnswer('');

      const res = await api.getQuestionById(qId);
      if (res && !res.error) {
        setQuestion(res);
        const savedNotes = localStorage.getItem(`notes_${res.qId || res._id}`) || '';
        setNotes(savedNotes);

        const bookmarkedList = user?.bookmarks || [];
        setIsBookmarked(bookmarkedList.includes(res.qId) || bookmarkedList.includes(res._id));
      } else {
        setError('Question not found.');
      }
    } catch (err) {
      console.error('Error loading question:', err);
      setError('Failed to fetch question.');
    } finally {
      setLoading(false);
    }
  };

  const handleNotesChange = (text) => {
    setNotes(text);
    if (question) {
      localStorage.setItem(`notes_${question.qId || question._id}`, text);
    }
  };

  const handleBookmarkToggle = async () => {
    if (!question) return;
    try {
      const qIdentifier = question.qId || question._id;
      const res = await api.toggleBookmark(qIdentifier);
      if (res.success) {
        setIsBookmarked(res.isBookmarked);
      }
    } catch (e) {
      console.error('Error toggling bookmark:', e);
    }
  };

  const handleSubmit = async () => {
    if (!question) return;

    let submittedAns = userSelectedOption;
    if (question.type === 'NAT') {
      if (!natAnswer.trim()) return;
      submittedAns = parseFloat(natAnswer.trim());
    }

    if (submittedAns === null || submittedAns === undefined) {
      alert('Please select an option or enter a numeric answer before submitting.');
      return;
    }

    setSubmitting(true);
    try {
      const qIdentifier = question.qId || question._id;
      const checkRes = await api.checkAnswer(qIdentifier, submittedAns);

      setIsSubmitted(true);
      if (checkRes && checkRes.isCorrect) {
        setIsCorrect(true);
        confetti({
          particleCount: 70,
          spread: 70,
          origin: { y: 0.6 }
        });
        if (user && updateUser) {
          const existing = (user.solvedQuestions || []).filter(s => s.qId !== question.qId);
          updateUser({
            solvedQuestions: [
              ...existing,
              {
                qId: question.qId,
                subject: question.subject,
                difficulty: question.difficulty || 'Medium',
                isCorrect: true,
                solvedAt: new Date()
              }
            ],
            stats: checkRes.stats || user.stats
          });
        }
      } else {
        setIsCorrect(false);
      }
    } catch (e) {
      // Fallback verification
      setIsSubmitted(true);
      if (question.type === 'NAT') {
        const val = parseFloat(submittedAns);
        const correctMin = question.natRange?.min ?? question.correctAnswer;
        const correctMax = question.natRange?.max ?? question.correctAnswer;
        const correct = val >= correctMin && val <= correctMax;
        setIsCorrect(correct);
        if (correct) confetti({ particleCount: 50 });
      } else {
        const correct = submittedAns === question.correctAnswer;
        setIsCorrect(correct);
        if (correct) confetti({ particleCount: 50 });
      }
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center">
        <div className="text-center space-y-3">
          <div className="w-8 h-8 border-2 border-amber-500 border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-xs text-slate-500 dark:text-neutral-400">Loading problem workspace...</p>
        </div>
      </div>
    );
  }

  if (error || !question) {
    return (
      <div className="max-w-md mx-auto py-20 text-center space-y-4">
        <HelpCircle className="w-12 h-12 text-amber-500 mx-auto" />
        <h2 className="text-lg font-bold text-slate-800 dark:text-white">{error || 'Question not found'}</h2>
        <button
          onClick={() => navigate('/problems')}
          className="px-4 py-2 rounded-lg bg-amber-500 text-white text-xs font-bold"
        >
          Back to Problems List
        </button>
      </div>
    );
  }

  let diffBadge = 'text-lc-medium bg-lc-medium-subtle';
  if (question.difficulty === 'Easy') diffBadge = 'text-lc-easy bg-lc-easy-subtle';
  if (question.difficulty === 'Hard') diffBadge = 'text-lc-hard bg-lc-hard-subtle';

  return (
    <div className="flex flex-col h-[calc(100vh-3.5rem)] bg-slate-100 dark:bg-[#121212] overflow-hidden transition-colors">
      {/* Workspace Sub-Header */}
      <div className="h-11 px-4 bg-white dark:bg-[#1e1e1e] border-b border-slate-200 dark:border-neutral-800 flex items-center justify-between shrink-0 text-xs">
        {/* Left: Navigation back & Title */}
        <div className="flex items-center space-x-3">
          <button
            onClick={() => navigate('/problems')}
            className="flex items-center space-x-1 text-slate-600 dark:text-neutral-300 hover:text-slate-900 dark:hover:text-white p-1 rounded-md hover:bg-slate-100 dark:hover:bg-neutral-800 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span className="hidden sm:inline font-semibold">Problems</span>
          </button>

          <div className="h-4 w-px bg-slate-200 dark:bg-neutral-800" />

          <span className="font-bold text-slate-900 dark:text-white truncate max-w-xs sm:max-w-md">
            {question.qId || 'Problem'}: {question.topic || question.subject}
          </span>

          <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${diffBadge}`}>
            {question.difficulty}
          </span>
        </div>

        {/* Right: Actions, Bookmark & Stopwatch */}
        <div className="flex items-center space-x-2.5">
          {/* Stopwatch */}
          <div className="flex items-center space-x-1 px-2.5 py-1 rounded-md bg-slate-100 dark:bg-neutral-800 text-slate-700 dark:text-neutral-300 font-mono text-xs">
            <Clock className="w-3.5 h-3.5 text-slate-400" />
            <span>{formatTimer(seconds)}</span>
          </div>

          {/* Bookmark Button */}
          <button
            onClick={handleBookmarkToggle}
            className={`p-1.5 rounded-md transition-colors ${
              isBookmarked 
                ? 'text-amber-500 bg-amber-50 dark:bg-amber-950/40' 
                : 'text-slate-400 hover:text-slate-600 dark:hover:text-neutral-300 hover:bg-slate-100 dark:hover:bg-neutral-800'
            }`}
            title="Mark as Important"
          >
            <Star className={`w-4 h-4 ${isBookmarked ? 'fill-current' : ''}`} />
          </button>
        </div>
      </div>

      {/* Main Two-Pane Split Layout */}
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-2 p-2 overflow-hidden">
        {/* Left Pane (7 cols): Problem Description & Editorial Proofs */}
        <div className="lg:col-span-7 flex flex-col bg-white dark:bg-[#1e1e1e] rounded-xl border border-slate-200 dark:border-neutral-800 overflow-hidden shadow-sm">
          {/* Tabs Header */}
          <div className="flex items-center space-x-1 px-3 pt-2 border-b border-slate-200 dark:border-neutral-800 text-xs bg-slate-50/60 dark:bg-neutral-900/40">
            <button
              onClick={() => setActiveTab('description')}
              className={`px-3 py-1.5 font-bold rounded-t-lg transition-colors border-b-2 ${
                activeTab === 'description'
                  ? 'border-amber-500 text-slate-900 dark:text-white bg-white dark:bg-[#1e1e1e]'
                  : 'border-transparent text-slate-500 dark:text-neutral-400 hover:text-slate-800 dark:hover:text-neutral-200'
              }`}
            >
              Description
            </button>

            <button
              onClick={() => setActiveTab('editorial')}
              className={`px-3 py-1.5 font-bold rounded-t-lg transition-colors border-b-2 flex items-center space-x-1 ${
                activeTab === 'editorial'
                  ? 'border-sky-500 text-sky-600 dark:text-sky-400 bg-white dark:bg-[#1e1e1e]'
                  : 'border-transparent text-slate-500 dark:text-neutral-400 hover:text-slate-800 dark:hover:text-neutral-200'
              }`}
            >
              <Sparkles className="w-3 h-3 text-sky-500" />
              <span>Editorial Proof</span>
            </button>
          </div>

          {/* Tab Content Body */}
          <div className="flex-1 overflow-y-auto p-5 space-y-6">
            {activeTab === 'description' && (
              <div className="space-y-6 animate-in fade-in duration-100">
                {/* Meta details */}
                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-neutral-400 font-medium">
                  <span className="px-2 py-0.5 rounded bg-slate-100 dark:bg-neutral-800 text-slate-700 dark:text-neutral-300 font-semibold">
                    {question.subject}
                  </span>
                  <span>•</span>
                  <span>{question.year} Official Exam</span>
                  <span>•</span>
                  <span>{question.marks || 1} Marks</span>
                  <span>•</span>
                  <span className="uppercase font-mono text-[10px] font-bold px-1.5 py-0.5 rounded bg-slate-100 dark:bg-neutral-800">
                    {question.type || 'MCQ'}
                  </span>
                </div>

                {/* Question Statement */}
                <div className="text-slate-900 dark:text-neutral-100 text-sm sm:text-base font-normal leading-relaxed whitespace-pre-wrap">
                  {question.questionText}
                </div>

                {/* Code Snippet if present */}
                {question.codeSnippet && (
                  <div className="p-3.5 rounded-xl bg-slate-900 dark:bg-neutral-950 text-slate-100 font-mono text-xs overflow-x-auto border border-slate-800">
                    <pre>{question.codeSnippet}</pre>
                  </div>
                )}

                {/* Options (MCQ / MSQ) or NAT Input */}
                {question.type === 'NAT' ? (
                  <div className="p-4 rounded-xl bg-slate-50 dark:bg-neutral-900/60 border border-slate-200 dark:border-neutral-800 space-y-2">
                    <label className="block text-xs font-bold text-slate-700 dark:text-neutral-300">
                      Enter Numerical Answer:
                    </label>
                    <input
                      type="number"
                      step="any"
                      placeholder="e.g. 130 or 4.5"
                      value={natAnswer}
                      onChange={(e) => setNatAnswer(e.target.value)}
                      disabled={isSubmitted}
                      className="w-full max-w-xs px-3 py-2 rounded-lg border border-slate-300 dark:border-neutral-700 bg-white dark:bg-neutral-800 text-sm font-mono outline-none focus:border-amber-500"
                    />
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    {(question.options || []).map((opt) => {
                      const isSelected = userSelectedOption === opt.id;
                      let optClass = 'border-slate-200 dark:border-neutral-800 bg-slate-50/50 dark:bg-neutral-900/40 hover:border-amber-400 dark:hover:border-neutral-700';

                      if (isSubmitted) {
                        if (opt.id === question.correctAnswer) {
                          optClass = 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-200 font-bold';
                        } else if (isSelected && !isCorrect) {
                          optClass = 'border-rose-400 bg-rose-50 dark:bg-rose-950/40 text-rose-800 dark:text-rose-200';
                        }
                      } else if (isSelected) {
                        optClass = 'border-amber-500 bg-amber-50 dark:bg-amber-950/40 text-slate-900 dark:text-white font-semibold ring-1 ring-amber-500';
                      }

                      return (
                        <div
                          key={opt.id}
                          onClick={() => !isSubmitted && setUserSelectedOption(opt.id)}
                          className={`p-3.5 rounded-xl border transition-all cursor-pointer flex items-center justify-between text-xs sm:text-sm ${optClass}`}
                        >
                          <div className="flex items-center space-x-3">
                            <span className="w-6 h-6 rounded-md bg-slate-200 dark:bg-neutral-800 text-slate-700 dark:text-neutral-300 flex items-center justify-center font-bold text-xs shrink-0">
                              {opt.id}
                            </span>
                            <span>{opt.text}</span>
                          </div>

                          {isSubmitted && opt.id === question.correctAnswer && (
                            <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 ml-2" />
                          )}
                          {isSubmitted && isSelected && !isCorrect && (
                            <X className="w-4 h-4 text-rose-500 shrink-0 ml-2" />
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}

                {/* Submission Verdict Bar */}
                {isSubmitted && (
                  <div className={`p-4 rounded-xl border text-xs animate-in fade-in duration-200 ${
                    isCorrect
                      ? 'bg-emerald-50 dark:bg-emerald-950/60 border-emerald-300 dark:border-emerald-800 text-emerald-900 dark:text-emerald-200'
                      : 'bg-rose-50 dark:bg-rose-950/60 border-rose-300 dark:border-rose-800 text-rose-900 dark:text-rose-200'
                  }`}>
                    <div className="flex items-center justify-between mb-1.5">
                      <div className="flex items-center space-x-2 font-bold text-sm">
                        {isCorrect ? (
                          <>
                            <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                            <span>Accepted</span>
                          </>
                        ) : (
                          <>
                            <X className="w-5 h-5 text-rose-600 dark:text-rose-400" />
                            <span>Wrong Answer</span>
                          </>
                        )}
                      </div>
                      <span className="font-mono text-[11px] opacity-80">
                        Answer: {question.correctAnswer}
                      </span>
                    </div>
                    <p className="opacity-90 leading-relaxed">
                      {isCorrect ? 'Well done! Step-by-step mathematical derivation is available in the Editorial tab.' : 'Review the exact mathematical derivation in the Editorial Proof tab to understand where the trick occurred.'}
                    </p>
                  </div>
                )}

                {/* Action Submit Bar */}
                <div className="pt-2 flex items-center justify-between">
                  {isSubmitted ? (
                    <button
                      onClick={() => {
                        setIsSubmitted(false);
                        setUserSelectedOption(null);
                        setNatAnswer('');
                      }}
                      className="px-4 py-2 rounded-lg bg-slate-100 dark:bg-neutral-800 text-slate-700 dark:text-neutral-300 hover:bg-slate-200 text-xs font-bold transition-colors flex items-center space-x-1.5"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                      <span>Retry Question</span>
                    </button>
                  ) : (
                    <button
                      onClick={handleSubmit}
                      disabled={submitting}
                      className="px-6 py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-sm transition-all hover:scale-[1.02] active:scale-[0.98]"
                    >
                      {submitting ? 'Evaluating...' : 'Submit Answer'}
                    </button>
                  )}

                  <button
                    onClick={() => setActiveTab('editorial')}
                    className="text-sky-600 dark:text-sky-400 text-xs font-bold hover:underline flex items-center space-x-1"
                  >
                    <span>View Step-by-step Proof</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            )}

            {/* Editorial Proof Tab */}
            {activeTab === 'editorial' && (
              <div className="space-y-5 animate-in fade-in duration-100 text-xs sm:text-sm">
                <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-neutral-800">
                  <span className="font-bold text-sky-600 dark:text-sky-400 flex items-center space-x-1.5">
                    <ShieldCheck className="w-4 h-4 text-emerald-500" />
                    <span>100% Solved Mathematical Proof</span>
                  </span>
                  <span className="font-mono text-xs text-slate-500">
                    Correct Answer: <strong className="text-emerald-600 dark:text-emerald-400">{question.correctAnswer}</strong>
                  </span>
                </div>

                {/* Summary */}
                {question.solution?.summary && (
                  <div>
                    <h4 className="font-bold text-slate-800 dark:text-neutral-200 mb-1">Concept Summary</h4>
                    <p className="text-slate-600 dark:text-neutral-300 leading-relaxed font-normal">
                      {question.solution.summary}
                    </p>
                  </div>
                )}

                {/* Step by step derivation */}
                {question.solution?.steps && question.solution.steps.length > 0 && (
                  <div>
                    <h4 className="font-bold text-slate-800 dark:text-neutral-200 mb-2">Step-by-Step Derivation</h4>
                    <div className="space-y-2">
                      {question.solution.steps.map((st, i) => (
                        <div key={i} className="flex items-start space-x-2.5 p-2.5 rounded-lg bg-slate-50 dark:bg-neutral-900 border border-slate-100 dark:border-neutral-800 font-mono text-xs leading-relaxed">
                          <span className="w-5 h-5 rounded bg-sky-100 dark:bg-sky-950 text-sky-600 dark:text-sky-400 font-bold flex items-center justify-center shrink-0 text-[10px]">
                            {i + 1}
                          </span>
                          <span className="text-slate-700 dark:text-neutral-300">{st}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Formula Used */}
                {question.solution?.formulaUsed && (
                  <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900/60 text-xs">
                    <span className="font-bold text-amber-700 dark:text-amber-400 block mb-0.5">Formula Applied:</span>
                    <span className="font-mono text-slate-800 dark:text-neutral-200">{question.solution.formulaUsed}</span>
                  </div>
                )}

                {/* Key Takeaway */}
                {question.solution?.keyTakeaway && (
                  <div className="p-3 rounded-xl bg-sky-50 dark:bg-sky-950/40 border border-sky-200 dark:border-sky-900/60 text-xs">
                    <span className="font-bold text-sky-700 dark:text-sky-400 block mb-0.5">Exam Trap / Key Takeaway:</span>
                    <span className="text-slate-700 dark:text-neutral-300">{question.solution.keyTakeaway}</span>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Right Pane (5 cols): Tools - Virtual Calculator & Scratchpad */}
        <div className="lg:col-span-5 flex flex-col bg-white dark:bg-[#1e1e1e] rounded-xl border border-slate-200 dark:border-neutral-800 overflow-hidden shadow-sm">
          {/* Tool Tab Switcher */}
          <div className="flex items-center space-x-1 px-3 pt-2 border-b border-slate-200 dark:border-neutral-800 text-xs bg-slate-50/60 dark:bg-neutral-900/40">
            <button
              onClick={() => setActiveToolTab('notes')}
              className={`px-3 py-1.5 font-bold rounded-t-lg transition-colors border-b-2 flex items-center space-x-1.5 ${
                activeToolTab === 'notes'
                  ? 'border-amber-500 text-slate-900 dark:text-white bg-white dark:bg-[#1e1e1e]'
                  : 'border-transparent text-slate-500 dark:text-neutral-400 hover:text-slate-800 dark:hover:text-neutral-200'
              }`}
            >
              <Edit3 className="w-3.5 h-3.5 text-amber-500" />
              <span>Scratchpad / Notes</span>
            </button>

            <button
              onClick={() => setActiveToolTab('calculator')}
              className={`px-3 py-1.5 font-bold rounded-t-lg transition-colors border-b-2 flex items-center space-x-1.5 ${
                activeToolTab === 'calculator'
                  ? 'border-indigo-500 text-slate-900 dark:text-white bg-white dark:bg-[#1e1e1e]'
                  : 'border-transparent text-slate-500 dark:text-neutral-400 hover:text-slate-800 dark:hover:text-neutral-200'
              }`}
            >
              <Calculator className="w-3.5 h-3.5 text-indigo-500" />
              <span>Virtual Scientific Calculator</span>
            </button>
          </div>

          {/* Tool Body */}
          <div className="flex-1 overflow-y-auto p-4">
            {activeToolTab === 'notes' ? (
              <div className="h-full flex flex-col space-y-2">
                <div className="flex items-center justify-between text-[11px] text-slate-400">
                  <span>Draft calculations and personal notes (auto-saved):</span>
                  <span>{notes.length} chars</span>
                </div>
                <textarea
                  value={notes}
                  onChange={(e) => handleNotesChange(e.target.value)}
                  placeholder="Use this scratchpad to write formulas, rough calculations, or notes for this problem..."
                  className="flex-1 w-full min-h-[300px] p-3 rounded-lg border border-slate-200 dark:border-neutral-700 bg-slate-50/50 dark:bg-neutral-900 text-xs font-mono text-slate-900 dark:text-neutral-200 outline-none focus:border-amber-500 resize-none leading-relaxed"
                />
              </div>
            ) : (
              <div className="h-full flex flex-col items-center justify-center p-6 text-center space-y-3">
                <div className="w-12 h-12 rounded-xl bg-indigo-500/10 text-indigo-500 flex items-center justify-center">
                  <Calculator className="w-6 h-6" />
                </div>
                <h4 className="font-bold text-sm text-slate-800 dark:text-neutral-200">Official Exam Virtual Calculator</h4>
                <p className="text-xs text-slate-500 max-w-sm">Use standard trigonometric, logarithmic, and exponential functions permitted in national competitive examinations.</p>
                <button
                  onClick={() => setIsCalcOpen(true)}
                  className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs shadow-md transition-colors"
                >
                  Launch Full Calculator
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Floating Scientific Calculator Modal */}
      <ScientificCalculator 
        isOpen={isCalcOpen || activeToolTab === 'calculator'} 
        onClose={() => {
          setIsCalcOpen(false);
          setActiveToolTab('notes');
        }} 
      />
    </div>
  );
}
