import React, { useState } from 'react';
import { CheckCircle2, XCircle, ChevronDown, ChevronUp, Lightbulb, Bookmark, Star } from 'lucide-react';
import { api } from '../utils/api';
import { useAuth } from '../context/AuthContext';

export default function QuestionCard({
  question,
  index = 1,
  mode = 'practice', // 'practice' | 'test' | 'review'
  userAnswer,
  onAnswerChange,
  showFullSolutionByDefault = false,
  evaluationResult = null
}) {
  const { user, setUser } = useAuth();
  const [selectedOption, setSelectedOption] = useState(userAnswer || '');
  const [natValue, setNatValue] = useState(userAnswer || '');
  const [isChecked, setIsChecked] = useState(false);
  const [checkResult, setCheckResult] = useState(null);
  const [checking, setChecking] = useState(false);
  const [showSolution, setShowSolution] = useState(showFullSolutionByDefault);
  const [isBookmarked, setIsBookmarked] = useState(() => {
    return user?.bookmarks ? user.bookmarks.includes(question.qId || question._id) : false;
  });
  const [bookmarkLoading, setBookmarkLoading] = useState(false);

  const handleToggleBookmark = async (e) => {
    e.stopPropagation();
    if (!user) return;

    setBookmarkLoading(true);
    try {
      const qKey = question.qId || question._id;
      const res = await api.toggleBookmark(qKey);
      if (res.success) {
        setIsBookmarked(res.isBookmarked);
        if (setUser) {
          setUser((prev) => ({
            ...prev,
            bookmarks: res.bookmarks
          }));
        }
      }
    } catch (err) {
      console.error('Error toggling bookmark:', err);
    } finally {
      setBookmarkLoading(false);
    }
  };

  const handleSelectOption = async (optId) => {
    setSelectedOption(optId);
    if (onAnswerChange) {
      onAnswerChange(optId);
    }

    // In practice mode, automatically verify and show instant solution
    if (mode === 'practice') {
      try {
        setChecking(true);
        const res = await api.checkAnswer(question._id || question.qId, optId);
        setCheckResult(res);
        setIsChecked(true);
        setShowSolution(true);
      } catch (err) {
        console.error('Error checking practice answer:', err);
      } finally {
        setChecking(false);
      }
    }
  };

  const handleNatSubmit = async (e) => {
    e.preventDefault();
    if (!natValue) return;

    if (onAnswerChange) {
      onAnswerChange(natValue);
    }

    if (mode === 'practice') {
      try {
        setChecking(true);
        const res = await api.checkAnswer(question._id || question.qId, natValue);
        setCheckResult(res);
        setIsChecked(true);
        setShowSolution(true);
      } catch (err) {
        console.error('Error checking NAT answer:', err);
      } finally {
        setChecking(false);
      }
    }
  };

  const currentSolution = evaluationResult?.solution || checkResult?.solution || question.solution;
  const isCorrect = evaluationResult ? evaluationResult.isCorrect : checkResult?.isCorrect;
  const correctOpt = evaluationResult ? evaluationResult.correctAnswer : checkResult?.correctAnswer || question.correctAnswer;

  return (
    <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/90 dark:border-slate-800 shadow-sm hover:shadow-md transition-all overflow-hidden mb-6">
      {/* Question Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-5 py-3.5 bg-slate-50/80 dark:bg-slate-800/50 border-b border-slate-200/80 dark:border-slate-800">
        <div className="flex items-center space-x-2.5">
          <span className="flex items-center justify-center w-7 h-7 rounded-lg bg-indigo-600 text-white font-bold text-xs shadow-sm">
            Q{index}
          </span>
          <span className="text-xs font-semibold text-slate-800 dark:text-slate-200 tracking-wide font-mono bg-white dark:bg-slate-800 px-2 py-0.5 rounded border border-slate-200 dark:border-slate-700">
            {question.qId}
          </span>
          <span className="text-xs font-bold text-blue-700 dark:text-blue-300 bg-blue-50 dark:bg-blue-950 px-2.5 py-0.5 rounded-full border border-blue-200 dark:border-blue-800">
            GATE {question.year}
          </span>
        </div>

        <div className="flex items-center space-x-2 text-xs">
          <span className="font-medium text-slate-600 dark:text-slate-300 bg-slate-200/70 dark:bg-slate-800 px-2.5 py-0.5 rounded-full">
            {question.subject}
          </span>
          <span className="text-slate-400 hidden sm:inline">•</span>
          <span className="text-slate-500 dark:text-slate-400 hidden sm:inline">{question.topic}</span>
          <span
            className={`font-semibold px-2 py-0.5 rounded-full text-[11px] ${
              question.difficulty === 'Hard'
                ? 'bg-rose-100 dark:bg-rose-950/80 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800'
                : question.difficulty === 'Medium'
                ? 'bg-amber-100 dark:bg-amber-950/80 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800'
                : 'bg-emerald-100 dark:bg-emerald-950/80 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800'
            }`}
          >
            {question.difficulty}
          </span>
          <span className="font-mono text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded border border-slate-200 dark:border-slate-700">
            {question.marks} Mark{question.marks > 1 ? 's' : ''}
          </span>

          {/* Mark Important / Save Question Button */}
          {user && (
            <button
              onClick={handleToggleBookmark}
              disabled={bookmarkLoading}
              title={isBookmarked ? 'Saved in Important Questions (Click to remove)' : 'Save / Mark as Important'}
              className={`flex items-center space-x-1 px-2.5 py-1 rounded-xl text-xs font-bold transition-all border ${
                isBookmarked
                  ? 'bg-amber-500 text-white border-amber-500 shadow-sm'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 hover:text-amber-500 border-slate-200 dark:border-slate-700'
              }`}
            >
              <Star className={`w-3.5 h-3.5 ${isBookmarked ? 'fill-current' : ''}`} />
              <span className="hidden sm:inline">{isBookmarked ? 'Saved' : 'Mark Important'}</span>
            </button>
          )}
        </div>
      </div>

      {/* Question Content */}
      <div className="p-5 sm:p-6">
        <div className="text-slate-900 dark:text-slate-100 font-medium text-base leading-relaxed mb-4 whitespace-pre-line">
          {question.questionText}
        </div>

        {question.codeSnippet && (
          <div className="bg-slate-950 text-slate-100 p-4 rounded-xl font-mono text-xs overflow-x-auto mb-5 border border-slate-800 shadow-inner">
            <pre>{question.codeSnippet}</pre>
          </div>
        )}

        {/* Options / NAT input */}
        {question.type === 'NAT' ? (
          <div className="my-4">
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 uppercase tracking-wider mb-2">
              Enter Numerical Answer:
            </label>
            <div className="flex items-center space-x-3 max-w-sm">
              <input
                type="number"
                step="any"
                disabled={mode === 'review' || (mode === 'practice' && isChecked)}
                value={mode === 'review' ? (userAnswer ?? '') : natValue}
                onChange={(e) => {
                  setNatValue(e.target.value);
                  if (onAnswerChange) onAnswerChange(e.target.value);
                }}
                placeholder="e.g. 4 or 16.5"
                className="w-full px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 font-mono text-base focus:ring-2 focus:ring-indigo-500 outline-none disabled:opacity-75"
              />
              {mode === 'practice' && !isChecked && (
                <button
                  onClick={handleNatSubmit}
                  disabled={!natValue || checking}
                  className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-sm font-semibold transition-colors disabled:opacity-50"
                >
                  {checking ? 'Checking...' : 'Check'}
                </button>
              )}
            </div>
          </div>
        ) : (
          <div className="space-y-2.5 my-4">
            {question.options &&
              question.options.map((opt) => {
                const optId = opt.id;
                const isUserChoice = (mode === 'review' ? userAnswer : selectedOption) === optId;
                const isCorrectChoice = String(correctOpt).toUpperCase() === String(optId).toUpperCase();

                let optionStyles = 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-850 dark:bg-slate-800/40 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-200';

                if (mode === 'practice' && isChecked) {
                  if (isCorrectChoice) {
                    optionStyles = 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-900 dark:text-emerald-200 font-medium ring-2 ring-emerald-400';
                  } else if (isUserChoice && !isCorrectChoice) {
                    optionStyles = 'border-rose-500 bg-rose-50 dark:bg-rose-950/50 text-rose-900 dark:text-rose-200 ring-2 ring-rose-400';
                  }
                } else if (mode === 'review') {
                  if (isCorrectChoice) {
                    optionStyles = 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-900 dark:text-emerald-200 font-medium ring-2 ring-emerald-400';
                  } else if (isUserChoice && !isCorrectChoice) {
                    optionStyles = 'border-rose-500 bg-rose-50 dark:bg-rose-950/50 text-rose-900 dark:text-rose-200 ring-2 ring-rose-400';
                  }
                } else if (isUserChoice) {
                  optionStyles = 'border-indigo-600 dark:border-indigo-500 bg-indigo-50/80 dark:bg-indigo-950/60 text-indigo-900 dark:text-indigo-200 ring-2 ring-indigo-500 font-medium';
                }

                return (
                  <button
                    key={optId}
                    type="button"
                    disabled={mode === 'review' || (mode === 'practice' && isChecked)}
                    onClick={() => handleSelectOption(optId)}
                    className={`w-full text-left p-3.5 rounded-xl border flex items-start space-x-3 transition-all duration-150 ${optionStyles}`}
                  >
                    <span
                      className={`flex-shrink-0 w-6 h-6 rounded-lg text-xs font-bold flex items-center justify-center ${
                        isUserChoice || ((mode === 'practice' || mode === 'review') && isCorrectChoice)
                          ? isCorrectChoice
                            ? 'bg-emerald-600 text-white'
                            : 'bg-rose-600 text-white'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                      }`}
                    >
                      {optId}
                    </span>
                    <span className="text-sm pt-0.5 flex-1">{opt.text}</span>
                    {((mode === 'practice' && isChecked) || mode === 'review') && (
                      <span className="flex-shrink-0 pt-0.5">
                        {isCorrectChoice ? (
                          <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                        ) : isUserChoice ? (
                          <XCircle className="w-5 h-5 text-rose-600 dark:text-rose-400" />
                        ) : null}
                      </span>
                    )}
                  </button>
                );
              })}
          </div>
        )}

        {/* Practice Mode Instant Status Bar */}
        {mode === 'practice' && isChecked && (
          <div
            className={`p-3.5 rounded-xl flex items-center justify-between border my-3 animate-in fade-in ${
              isCorrect
                ? 'bg-emerald-50/90 dark:bg-emerald-950/60 border-emerald-300 dark:border-emerald-700 text-emerald-900 dark:text-emerald-200'
                : 'bg-rose-50/90 dark:bg-rose-950/60 border-rose-300 dark:border-rose-700 text-rose-900 dark:text-rose-200'
            }`}
          >
            <div className="flex items-center space-x-2">
              {isCorrect ? (
                <>
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 flex-shrink-0" />
                  <span className="font-semibold text-sm">Correct Answer! (+{question.marks} marks)</span>
                </>
              ) : (
                <>
                  <XCircle className="w-5 h-5 text-rose-600 dark:text-rose-400 flex-shrink-0" />
                  <span className="font-semibold text-sm">
                    Incorrect! Correct: <strong className="font-mono underline">{String(correctOpt)}</strong>
                  </span>
                </>
              )}
            </div>

            <button
              onClick={() => setShowSolution(!showSolution)}
              className="flex items-center space-x-1 text-xs font-semibold px-3 py-1.5 rounded-lg bg-white/90 dark:bg-slate-800 text-slate-800 dark:text-slate-200 shadow-sm border border-slate-200 dark:border-slate-700 transition-all"
            >
              <Lightbulb className="w-3.5 h-3.5 text-amber-500" />
              <span>{showSolution ? 'Hide Solution' : 'View Full Solution'}</span>
              {showSolution ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
            </button>
          </div>
        )}

        {/* Detailed Solution Drawer */}
        {((mode === 'practice' && isChecked && showSolution) || (mode === 'review' && showSolution)) && currentSolution && (
          <div className="mt-4 p-5 rounded-2xl bg-gradient-to-br from-slate-950 to-indigo-950 text-slate-100 border border-indigo-800/60 shadow-xl animate-in slide-in-from-top-2 duration-200">
            <div className="flex items-center justify-between pb-3 border-b border-indigo-800/60 mb-3.5">
              <div className="flex items-center space-x-2">
                <div className="p-1.5 rounded-lg bg-amber-500/20 text-amber-400">
                  <Lightbulb className="w-4 h-4" />
                </div>
                <h4 className="font-bold text-sm text-indigo-100 tracking-wide">
                  Detailed Step-by-Step Solution & Concepts
                </h4>
              </div>
              <span className="text-xs font-mono px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 font-semibold border border-emerald-500/30">
                Correct: {String(correctOpt)}
              </span>
            </div>

            {/* Solution Summary */}
            {currentSolution.summary && (
              <p className="text-sm text-slate-300 font-medium mb-3 leading-relaxed">
                {currentSolution.summary}
              </p>
            )}

            {/* Formula Used */}
            {currentSolution.formulaUsed && (
              <div className="p-3 rounded-xl bg-indigo-900/40 border border-indigo-700/40 mb-3.5">
                <span className="text-[11px] uppercase tracking-wider font-bold text-indigo-300 block mb-1">
                  Formula / Core Principle:
                </span>
                <code className="text-xs font-mono text-emerald-300 font-semibold">
                  {currentSolution.formulaUsed}
                </code>
              </div>
            )}

            {/* Step-by-Step Breakdown */}
            {currentSolution.steps && currentSolution.steps.length > 0 && (
              <div className="space-y-2 mb-3.5">
                <span className="text-[11px] uppercase tracking-wider font-bold text-slate-400 block">
                  Step-by-Step Derivation:
                </span>
                <ul className="space-y-1.5 pl-1">
                  {currentSolution.steps.map((st, i) => (
                    <li key={i} className="text-xs text-slate-300 flex items-start space-x-2 leading-normal">
                      <span className="text-indigo-400 font-mono font-bold mt-0.5">›</span>
                      <span>{st}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Key Takeaway */}
            {currentSolution.keyTakeaway && (
              <div className="p-3 rounded-xl bg-amber-950/40 border border-amber-600/30 text-amber-200 text-xs flex items-start space-x-2">
                <span className="font-bold text-amber-400">Exam Tip:</span>
                <span>{currentSolution.keyTakeaway}</span>
              </div>
            )}
          </div>
        )}

        {/* Toggle Solution in Review Mode */}
        {mode === 'review' && (
          <div className="mt-3 flex justify-end">
            <button
              onClick={() => setShowSolution(!showSolution)}
              className="flex items-center space-x-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg bg-indigo-50 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 hover:bg-indigo-100 transition-colors"
            >
              <Lightbulb className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
              <span>{showSolution ? 'Hide Solution' : 'Show Full Solution'}</span>
              {showSolution ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
