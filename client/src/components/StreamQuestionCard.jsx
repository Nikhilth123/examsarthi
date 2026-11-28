import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { 
  CheckCircle2, XCircle, ChevronDown, ChevronUp, Star, Lightbulb, 
  ExternalLink, Edit3, Bookmark, AlertTriangle, ShieldCheck, Sparkles, Check, HelpCircle
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { api } from '../utils/api';
import { useAuth } from '../context/AuthContext';

export default function StreamQuestionCard({
  question,
  index = 1,
  onSolved
}) {
  const { user, updateUser } = useAuth();

  const initialSolved = user?.solvedQuestions?.find(s => s.qId === question.qId);
  const isAlreadySolved = Boolean(initialSolved);

  const [selectedOption, setSelectedOption] = useState(initialSolved?.isCorrect ? question.correctAnswer : null);
  const [natValue, setNatValue] = useState('');
  const [checking, setChecking] = useState(false);
  const [result, setResult] = useState(initialSolved ? {
    isCorrect: initialSolved.isCorrect,
    correctAnswer: question.correctAnswer,
    solution: question.solution
  } : null);

  const [showSolution, setShowSolution] = useState(Boolean(initialSolved));
  const [showScratchpad, setShowScratchpad] = useState(false);
  const [scratchNotes, setScratchNotes] = useState(() => {
    try {
      return localStorage.getItem(`rf_notes_${question.qId}`) || '';
    } catch {
      return '';
    }
  });

  const [isBookmarked, setIsBookmarked] = useState(() => {
    return user?.bookmarks ? user.bookmarks.includes(question.qId || question._id) : false;
  });
  const [bookmarkLoading, setBookmarkLoading] = useState(false);

  // Toggle Bookmark
  const handleToggleBookmark = async (e) => {
    e.stopPropagation();
    if (!user) {
      alert('Please sign in to save questions to your bookmarks.');
      return;
    }

    setBookmarkLoading(true);
    try {
      const qKey = question.qId || question._id;
      const res = await api.toggleBookmark(qKey);
      if (res.success) {
        setIsBookmarked(res.isBookmarked);
        updateUser({ bookmarks: res.bookmarks });
      }
    } catch (err) {
      console.error('Error toggling bookmark:', err);
    } finally {
      setBookmarkLoading(false);
    }
  };

  // Check MCQ Answer
  const handleSelectOption = async (optId) => {
    if (result && result.isCorrect) return; // already solved correctly

    setSelectedOption(optId);
    setChecking(true);

    try {
      const res = await api.checkAnswer(question._id || question.qId, optId);
      setResult(res);
      setShowSolution(true);

      if (res.isCorrect) {
        confetti({
          particleCount: 50,
          spread: 60,
          origin: { y: 0.7 }
        });
      }

      if (onSolved) {
        onSolved(question.qId, res.isCorrect);
      }

      // Update auth context solved list
      if (user) {
        const existing = (user.solvedQuestions || []).filter(s => s.qId !== question.qId);
        updateUser({
          solvedQuestions: [
            ...existing,
            {
              qId: question.qId,
              subject: question.subject,
              difficulty: question.difficulty || res.difficulty || 'Medium',
              isCorrect: res.isCorrect,
              solvedAt: new Date()
            }
          ],
          stats: res.stats || user.stats
        });
      }
    } catch (err) {
      console.error('Error evaluating MCQ answer:', err);
    } finally {
      setChecking(false);
    }
  };

  // Check NAT Answer
  const handleNatSubmit = async (e) => {
    e.preventDefault();
    if (!natValue || (result && result.isCorrect)) return;

    setChecking(true);
    try {
      const res = await api.checkAnswer(question._id || question.qId, natValue);
      setResult(res);
      setShowSolution(true);

      if (res.isCorrect) {
        confetti({
          particleCount: 50,
          spread: 60,
          origin: { y: 0.7 }
        });
      }

      if (onSolved) {
        onSolved(question.qId, res.isCorrect);
      }

      if (user) {
        const existing = (user.solvedQuestions || []).filter(s => s.qId !== question.qId);
        updateUser({
          solvedQuestions: [
            ...existing,
            {
              qId: question.qId,
              subject: question.subject,
              difficulty: question.difficulty || res.difficulty || 'Medium',
              isCorrect: res.isCorrect,
              solvedAt: new Date()
            }
          ],
          stats: res.stats || user.stats
        });
      }
    } catch (err) {
      console.error('Error checking NAT answer:', err);
    } finally {
      setChecking(false);
    }
  };

  // Save scratchpad notes
  const handleNotesChange = (val) => {
    setScratchNotes(val);
    try {
      localStorage.setItem(`rf_notes_${question.qId}`, val);
    } catch (e) {}
  };

  // Difficulty badge styling
  let diffBadgeClass = 'text-lc-medium bg-lc-medium-subtle border-amber-500/20';
  if (question.difficulty === 'Easy') diffBadgeClass = 'text-lc-easy bg-lc-easy-subtle border-emerald-500/20';
  if (question.difficulty === 'Hard') diffBadgeClass = 'text-lc-hard bg-lc-hard-subtle border-rose-500/20';

  const solutionData = result?.solution || question.solution;
  const isChecked = Boolean(result);
  const isCorrect = result?.isCorrect;
  const correctOpt = result?.correctAnswer || question.correctAnswer;

  return (
    <article className="bg-white dark:bg-[#262626] rounded-2xl border border-slate-200 dark:border-neutral-800 shadow-sm transition-all hover:border-slate-300 dark:hover:border-neutral-700 overflow-hidden">
      {/* Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 px-5 py-3.5 bg-slate-50/70 dark:bg-neutral-900/40 border-b border-slate-200 dark:border-neutral-800 text-xs">
        <div className="flex items-center space-x-2.5">
          <span className="flex items-center justify-center w-6 h-6 rounded-md bg-amber-500/10 text-amber-600 dark:text-amber-400 font-extrabold text-[11px] font-mono border border-amber-500/20">
            #{index}
          </span>
          <span className="font-mono font-bold text-slate-800 dark:text-neutral-200">
            {question.qId}
          </span>
          <span className="px-2 py-0.5 rounded-md font-semibold text-[11px] bg-slate-100 dark:bg-neutral-800 text-slate-600 dark:text-neutral-400 border border-slate-200 dark:border-neutral-700">
            {question.year ? `GATE ${question.year}` : 'PYQ'} • {question.marks || 2}M
          </span>
          <span className={`px-2 py-0.5 rounded-md font-bold text-[11px] border ${diffBadgeClass}`}>
            {question.difficulty}
          </span>
        </div>

        <div className="flex items-center space-x-2">
          {/* Subtopic Pill */}
          <span className="hidden sm:inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-sky-50 dark:bg-sky-950/40 text-sky-700 dark:text-sky-300 border border-sky-200 dark:border-sky-800/40">
            {question.topic}
          </span>

          {/* Quick Scratchpad Toggle */}
          <button
            onClick={() => setShowScratchpad(!showScratchpad)}
            title="Toggle Question Scratchpad"
            className={`p-1.5 rounded-lg border transition-colors flex items-center space-x-1 ${
              showScratchpad 
                ? 'bg-amber-500/10 text-amber-500 border-amber-500/30' 
                : 'text-slate-400 hover:text-slate-700 dark:hover:text-white border-transparent hover:border-slate-200 dark:hover:border-neutral-700'
            }`}
          >
            <Edit3 className="w-3.5 h-3.5" />
          </button>

          {/* Bookmark Button */}
          <button
            onClick={handleToggleBookmark}
            disabled={bookmarkLoading}
            title={isBookmarked ? 'Bookmarked' : 'Add to Bookmarks'}
            className={`p-1.5 rounded-lg border transition-colors ${
              isBookmarked 
                ? 'text-amber-500 bg-amber-500/10 border-amber-500/30' 
                : 'text-slate-400 hover:text-amber-500 border-transparent hover:border-slate-200 dark:hover:border-neutral-700'
            }`}
          >
            <Star className={`w-3.5 h-3.5 ${isBookmarked ? 'fill-current' : ''}`} />
          </button>

          {/* External Full Workspace Link */}
          <Link
            to={`/problems/${question.qId || question._id}`}
            title="Open in Full Isolated Workspace"
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-800 dark:hover:text-white transition-colors border border-transparent hover:border-slate-200 dark:hover:border-neutral-700"
          >
            <ExternalLink className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>

      {/* Question Body */}
      <div className="p-5 sm:p-6 space-y-4">
        {/* Question Statement */}
        <div className="text-slate-900 dark:text-neutral-100 text-sm sm:text-base font-medium leading-relaxed whitespace-pre-line">
          {question.questionText}
        </div>

        {/* Code Snippet (if present) */}
        {question.codeSnippet && (
          <div className="bg-[#1e1e1e] text-slate-200 p-4 rounded-xl font-mono text-xs overflow-x-auto border border-neutral-800 shadow-inner">
            <pre>{question.codeSnippet}</pre>
          </div>
        )}

        {/* Scratchpad Inline Drawer */}
        {showScratchpad && (
          <div className="p-3 bg-amber-500/5 rounded-xl border border-amber-500/20 space-y-1.5 animate-in fade-in duration-150">
            <div className="flex items-center justify-between text-[11px] text-amber-600 dark:text-amber-400 font-bold">
              <span>Scratchpad / Rough Work:</span>
              <span className="text-[10px] text-slate-400">Auto-saved locally</span>
            </div>
            <textarea
              value={scratchNotes}
              onChange={(e) => handleNotesChange(e.target.value)}
              placeholder="Jot down quick formulas or intermediate numbers for this question..."
              className="w-full h-20 p-2.5 rounded-lg border border-slate-200 dark:border-neutral-700 bg-white dark:bg-neutral-900 text-xs font-mono outline-none focus:border-amber-500 resize-none"
            />
          </div>
        )}

        {/* Interactive Options or NAT Field */}
        {question.type === 'NAT' ? (
          <div className="pt-2">
            <label className="block text-xs font-bold text-slate-500 dark:text-neutral-400 uppercase tracking-wider mb-2">
              Enter Numerical Answer:
            </label>
            <form onSubmit={handleNatSubmit} className="flex items-center space-x-3 max-w-sm">
              <input
                type="number"
                step="any"
                value={natValue}
                onChange={(e) => setNatValue(e.target.value)}
                disabled={isChecked && isCorrect}
                placeholder="e.g. 37 or 16.5"
                className="w-full px-4 py-2.5 rounded-xl border border-slate-300 dark:border-neutral-700 bg-slate-50 dark:bg-neutral-900 text-slate-900 dark:text-white font-mono text-sm focus:border-amber-500 outline-none"
              />
              <button
                type="submit"
                disabled={!natValue || checking}
                className="px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 disabled:opacity-50 text-white font-extrabold text-xs shadow-md transition-all shrink-0"
              >
                {checking ? 'Checking...' : 'Submit'}
              </button>
            </form>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-2.5 pt-1">
            {question.options && question.options.map((opt) => {
              const optId = opt.id;
              const isSelected = selectedOption === optId;
              const isCorrectOpt = String(correctOpt).toUpperCase() === String(optId).toUpperCase();

              let cardStyle = 'border-slate-200 dark:border-neutral-800 bg-white dark:bg-[#1f1f1f] hover:border-amber-400/60 hover:bg-amber-500/[0.02] text-slate-800 dark:text-neutral-200';
              let badgeStyle = 'bg-slate-100 dark:bg-neutral-800 text-slate-600 dark:text-neutral-400 border-slate-200 dark:border-neutral-700';

              if (isChecked) {
                if (isCorrectOpt) {
                  cardStyle = 'border-emerald-500 bg-emerald-50/80 dark:bg-emerald-950/30 text-emerald-900 dark:text-emerald-200 font-semibold ring-1 ring-emerald-500';
                  badgeStyle = 'bg-emerald-500 text-white border-emerald-500';
                } else if (isSelected && !isCorrectOpt) {
                  cardStyle = 'border-rose-500 bg-rose-50/80 dark:bg-rose-950/30 text-rose-900 dark:text-rose-200 font-semibold ring-1 ring-rose-500';
                  badgeStyle = 'bg-rose-500 text-white border-rose-500';
                }
              } else if (isSelected) {
                cardStyle = 'border-amber-500 bg-amber-500/10 text-amber-900 dark:text-amber-200 font-semibold';
                badgeStyle = 'bg-amber-500 text-white border-amber-500';
              }

              return (
                <button
                  key={optId}
                  onClick={() => handleSelectOption(optId)}
                  disabled={checking}
                  className={`w-full text-left p-3.5 rounded-xl border transition-all flex items-start space-x-3 text-xs sm:text-sm group ${cardStyle}`}
                >
                  <span className={`w-6 h-6 rounded-lg flex items-center justify-center font-extrabold text-xs shrink-0 border transition-colors ${badgeStyle}`}>
                    {optId}
                  </span>
                  <span className="flex-1 pt-0.5 leading-relaxed font-sans">{opt.text}</span>
                  {isChecked && isCorrectOpt && (
                    <span className="text-[11px] font-bold text-emerald-600 dark:text-emerald-400 flex items-center space-x-1 shrink-0 pt-0.5">
                      <Check className="w-3.5 h-3.5" />
                      <span className="hidden sm:inline">Correct</span>
                    </span>
                  )}
                  {isChecked && isSelected && !isCorrectOpt && (
                    <span className="text-[11px] font-bold text-rose-600 dark:text-rose-400 flex items-center space-x-1 shrink-0 pt-0.5">
                      <XCircle className="w-3.5 h-3.5" />
                      <span className="hidden sm:inline">Wrong</span>
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        )}

        {/* Verdict Banner (when checked) */}
        {isChecked && (
          <div className={`p-3.5 rounded-xl border flex items-center justify-between text-xs font-bold ${
            isCorrect 
              ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-500/30 text-emerald-800 dark:text-emerald-300' 
              : 'bg-rose-50 dark:bg-rose-950/40 border-rose-500/30 text-rose-800 dark:text-rose-300'
          }`}>
            <div className="flex items-center space-x-2">
              {isCorrect ? (
                <>
                  <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                  <span>Accepted! You earned +{question.marks || 2} Marks</span>
                </>
              ) : (
                <>
                  <XCircle className="w-4 h-4 text-rose-500" />
                  <span>Incorrect. Correct Option is [{correctOpt}]. Deducted -0.66 Marks</span>
                </>
              )}
            </div>

            <button
              onClick={() => setShowSolution(!showSolution)}
              className="flex items-center space-x-1 underline hover:opacity-80 transition-opacity"
            >
              <span>{showSolution ? 'Hide Proof' : 'View Proof'}</span>
              {showSolution ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
            </button>
          </div>
        )}

        {/* Verified Mathematical Proof & Editorial Solution */}
        {showSolution && solutionData && (
          <div className="mt-4 pt-4 border-t border-slate-200 dark:border-neutral-800 space-y-3.5 animate-in fade-in duration-200">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2 text-xs font-bold text-amber-600 dark:text-amber-400">
                <Lightbulb className="w-4 h-4" />
                <span>Verified Mathematical Proof & Derivation</span>
              </div>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 font-bold">
                100% IIT Verified
              </span>
            </div>

            {/* Summary */}
            {solutionData.summary && (
              <p className="text-xs text-slate-700 dark:text-neutral-300 leading-relaxed font-sans bg-slate-50 dark:bg-neutral-900 p-3 rounded-xl border border-slate-200/80 dark:border-neutral-800">
                {solutionData.summary}
              </p>
            )}

            {/* Step-by-Step Proof Derivations */}
            {solutionData.steps && solutionData.steps.length > 0 && (
              <div className="space-y-1.5">
                <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                  Step-by-Step Proof:
                </p>
                <div className="space-y-1.5 font-mono text-xs">
                  {solutionData.steps.map((step, sIdx) => (
                    <div 
                      key={sIdx}
                      className="p-2.5 rounded-lg bg-slate-50 dark:bg-neutral-900 border border-slate-200 dark:border-neutral-800/80 text-slate-800 dark:text-neutral-300 leading-relaxed"
                    >
                      {step}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Formula Used */}
            {solutionData.formulaUsed && (
              <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/20 text-xs">
                <span className="font-bold text-amber-700 dark:text-amber-400 block mb-0.5">
                  Core Formula:
                </span>
                <span className="font-mono text-amber-900 dark:text-amber-200">
                  {solutionData.formulaUsed}
                </span>
              </div>
            )}

            {/* Key Takeaway & Traps */}
            {solutionData.keyTakeaway && (
              <div className="p-3 rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-xs">
                <span className="font-bold text-indigo-700 dark:text-indigo-400 block mb-0.5">
                  Key Exam Takeaway & Traps:
                </span>
                <span className="text-indigo-900 dark:text-indigo-200 leading-relaxed">
                  {solutionData.keyTakeaway}
                </span>
              </div>
            )}

            {/* Concepts Tested */}
            {question.conceptsCovered && question.conceptsCovered.length > 0 && (
              <div className="flex flex-wrap items-center gap-1.5 pt-1">
                <span className="text-[10px] font-bold text-slate-400">Concepts:</span>
                {question.conceptsCovered.map((c, cIdx) => (
                  <span 
                    key={cIdx} 
                    className="text-[10px] font-mono font-semibold px-2 py-0.5 rounded bg-slate-100 dark:bg-neutral-800 text-slate-600 dark:text-neutral-400"
                  >
                    #{c}
                  </span>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </article>
  );
}
