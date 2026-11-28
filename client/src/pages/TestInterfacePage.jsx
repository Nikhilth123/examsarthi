import React, { useState, useEffect } from 'react';
import { Clock, Calculator, AlertTriangle, CheckCircle, ChevronLeft, ChevronRight, HelpCircle, Send } from 'lucide-react';
import ScientificCalculator from '../components/ScientificCalculator';
import { useAuth } from '../context/AuthContext';
import { api } from '../utils/api';

export default function TestInterfacePage({
  testData,
  onCompleteTest
}) {
  const { user } = useAuth();
  const questions = testData?.questions || [];
  const durationSeconds = (testData?.durationMinutes || 30) * 60;
  const isContest = Boolean(testData?.contestId);

  const [currentIndex, setCurrentIndex] = useState(0);
  const [timeLeft, setTimeLeft] = useState(durationSeconds);
  const [showCalculator, setShowCalculator] = useState(false);
  const [showSubmitModal, setShowSubmitModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // Question States
  const [responses, setResponses] = useState({});
  const [qStatus, setQStatus] = useState(() => {
    const init = {};
    questions.forEach((q, i) => {
      init[q.id || q.qId] = i === 0 ? 'not-answered' : 'not-visited';
    });
    return init;
  });

  const currentQ = questions[currentIndex] || {};
  const currentKey = currentQ.id || currentQ.qId;

  // Countdown timer
  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          handleAutoSubmit();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const formatTime = (secs) => {
    const h = Math.floor(secs / 3600);
    const m = Math.floor((secs % 3600) / 60);
    const s = secs % 60;
    return `${h > 0 ? String(h).padStart(2, '0') + ':' : ''}${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const selectOption = (optId) => {
    setResponses((prev) => ({
      ...prev,
      [currentKey]: optId
    }));
  };

  const handleNatChange = (val) => {
    setResponses((prev) => ({
      ...prev,
      [currentKey]: val
    }));
  };

  const handleClearResponse = () => {
    setResponses((prev) => {
      const copy = { ...prev };
      delete copy[currentKey];
      return copy;
    });

    setQStatus((prev) => ({
      ...prev,
      [currentKey]: 'not-answered'
    }));
  };

  const handleSaveAndNext = () => {
    const hasAnswer = responses[currentKey] !== undefined && responses[currentKey] !== '';
    setQStatus((prev) => ({
      ...prev,
      [currentKey]: hasAnswer ? 'answered' : 'not-answered'
    }));

    if (currentIndex < questions.length - 1) {
      goToQuestion(currentIndex + 1);
    }
  };

  const handleMarkForReviewAndNext = () => {
    const hasAnswer = responses[currentKey] !== undefined && responses[currentKey] !== '';
    setQStatus((prev) => ({
      ...prev,
      [currentKey]: hasAnswer ? 'answered-marked' : 'marked'
    }));

    if (currentIndex < questions.length - 1) {
      goToQuestion(currentIndex + 1);
    }
  };

  const goToQuestion = (idx) => {
    const targetQ = questions[idx];
    const targetKey = targetQ.id || targetQ.qId;

    setQStatus((prev) => {
      if (prev[targetKey] === 'not-visited') {
        return { ...prev, [targetKey]: 'not-answered' };
      }
      return prev;
    });

    setCurrentIndex(idx);
  };

  const handleAutoSubmit = () => {
    performSubmit();
  };

  const performSubmit = async () => {
    setSubmitting(true);
    try {
      const timeSpentSeconds = durationSeconds - timeLeft;

      if (isContest) {
        const contestResult = await api.submitContest(testData.contestId, {
          timeSpentSeconds,
          responses
        });
        onCompleteTest({
          ...contestResult,
          isContestResult: true,
          title: testData.title
        });
      } else {
        const payload = {
          userId: user?.id || 'guest',
          testTitle: `${testData?.difficulty || 'Medium'} GATE Mock Test`,
          difficulty: testData?.difficulty || 'Medium',
          totalQuestions: questions.length,
          durationMinutes: testData?.durationMinutes || 30,
          timeSpentSeconds,
          responses
        };

        const result = await api.submitTest(payload);
        onCompleteTest(result);
      }
    } catch (err) {
      console.error('Error submitting test:', err);
    } finally {
      setSubmitting(false);
      setShowSubmitModal(false);
    }
  };

  // Counts for status
  const counts = {
    answered: Object.values(qStatus).filter((s) => s === 'answered').length,
    notAnswered: Object.values(qStatus).filter((s) => s === 'not-answered').length,
    notVisited: Object.values(qStatus).filter((s) => s === 'not-visited').length,
    marked: Object.values(qStatus).filter((s) => s === 'marked').length,
    answeredMarked: Object.values(qStatus).filter((s) => s === 'answered-marked').length
  };

  return (
    <div className="min-h-screen bg-slate-100 dark:bg-slate-950 flex flex-col font-sans select-none transition-colors">
      {/* Exam Header */}
      <header className="bg-slate-900 text-white px-4 py-3 flex items-center justify-between border-b border-slate-800 shadow-md">
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center font-bold text-sm">
            G
          </div>
          <div>
            <h2 className="text-sm font-bold tracking-tight text-slate-100">
              {testData?.title || `GATE ${testData?.difficulty} Mock Examination`}
            </h2>
            <p className="text-[11px] text-slate-400">
              {isContest ? (testData?.isVirtual ? 'Virtual Competitive Contest' : 'Official Live Contest') : 'Computer Science & Information Technology (CS)'}
            </p>
          </div>
        </div>

        {/* Center: Calculator & Timer */}
        <div className="flex items-center space-x-4">
          <button
            onClick={() => setShowCalculator(true)}
            className="flex items-center space-x-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-blue-300 border border-slate-700 transition-colors"
          >
            <Calculator className="w-4 h-4" />
            <span>Virtual Calculator</span>
          </button>

          <div className={`flex items-center space-x-2 px-3.5 py-1.5 rounded-xl font-mono text-sm font-bold border ${
            timeLeft < 300
              ? 'bg-rose-950/80 text-rose-300 border-rose-700 animate-pulse'
              : 'bg-slate-800 text-emerald-400 border-slate-700'
          }`}>
            <Clock className="w-4 h-4" />
            <span>Time Left: {formatTime(timeLeft)}</span>
          </div>
        </div>

        {/* Candidate Profile Info */}
        <div className="hidden sm:flex items-center space-x-3">
          <div className="text-right">
            <span className="block text-xs font-semibold text-slate-200">{user?.username || 'Candidate'}</span>
            <span className="block text-[10px] text-slate-400 font-mono">Roll: 26CS{Date.now().toString().slice(-6)}</span>
          </div>
          <div className="w-8 h-8 rounded-full bg-indigo-600 flex items-center justify-center text-white font-bold text-xs">
            {user?.username ? user.username[0].toUpperCase() : 'C'}
          </div>
        </div>
      </header>

      {/* Main Examination Workspace */}
      <div className="flex-1 flex flex-col lg:flex-row overflow-hidden">
        {/* Left: Question Pane */}
        <div className="flex-1 flex flex-col bg-white dark:bg-slate-900 overflow-y-auto">
          {/* Question Header Bar (Official Exam Mode - No subject/year hints) */}
          <div className="flex items-center justify-between px-6 py-3 bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800">
            <div className="flex items-center space-x-3">
              <span className="text-sm font-extrabold text-indigo-700 dark:text-indigo-400">
                Question {currentIndex + 1} of {questions.length}
              </span>
              <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-slate-200/80 dark:bg-slate-700 text-slate-700 dark:text-slate-300">
                {currentQ.type === 'NAT' ? 'Numerical Answer (NAT)' : currentQ.type === 'MSQ' ? 'Multiple Select (MSQ)' : 'Multiple Choice (MCQ)'}
              </span>
            </div>

            <div className="flex items-center space-x-2 text-xs">
              <span className="font-semibold text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950 px-2 py-0.5 rounded border border-emerald-200 dark:border-emerald-800">
                +{currentQ.marks || 1} M
              </span>
              {currentQ.type === 'MCQ' ? (
                <span className="font-semibold text-rose-700 dark:text-rose-400 bg-rose-50 dark:bg-rose-950 px-2 py-0.5 rounded border border-rose-200 dark:border-rose-800">
                  -{currentQ.marks === 2 ? '0.66' : '0.33'} M
                </span>
              ) : (
                <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                  No Negative Marking
                </span>
              )}
            </div>
          </div>

          {/* Question Text & Options */}
          <div className="p-6 sm:p-8 flex-1">
            <div className="text-slate-900 dark:text-slate-100 font-medium text-base sm:text-lg leading-relaxed mb-6 whitespace-pre-line">
              {currentQ.questionText}
            </div>

            {currentQ.codeSnippet && (
              <div className="bg-slate-950 text-slate-100 p-4 rounded-xl font-mono text-xs overflow-x-auto mb-6 border border-slate-800">
                <pre>{currentQ.codeSnippet}</pre>
              </div>
            )}

            {/* Answer Options */}
            {currentQ.type === 'NAT' ? (
              <div className="my-6">
                <label className="block text-xs font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider mb-2">
                  Enter Numerical Value:
                </label>
                <input
                  type="number"
                  step="any"
                  value={responses[currentKey] ?? ''}
                  onChange={(e) => handleNatChange(e.target.value)}
                  placeholder="Type your answer here..."
                  className="w-72 px-4 py-3 rounded-xl border-2 border-indigo-400 font-mono text-lg font-bold focus:ring-4 focus:ring-indigo-100 dark:focus:ring-indigo-900 outline-none bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                />
              </div>
            ) : (
              <div className="space-y-3 my-6 max-w-3xl">
                {currentQ.options &&
                  currentQ.options.map((opt) => {
                    const isSelected = responses[currentKey] === opt.id;
                    return (
                      <div
                        key={opt.id}
                        onClick={() => selectOption(opt.id)}
                        className={`p-4 rounded-xl border-2 flex items-start space-x-3.5 cursor-pointer transition-all ${
                          isSelected
                            ? 'border-indigo-600 bg-indigo-50/70 dark:bg-indigo-950/60 text-indigo-950 dark:text-indigo-200 font-medium shadow-sm'
                            : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800/40 text-slate-800 dark:text-slate-200'
                        }`}
                      >
                        <span
                          className={`w-7 h-7 rounded-lg text-xs font-bold flex items-center justify-center flex-shrink-0 transition-colors ${
                            isSelected
                              ? 'bg-indigo-600 text-white'
                              : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                          }`}
                        >
                          {opt.id}
                        </span>
                        <span className="text-sm pt-0.5 leading-relaxed">{opt.text}</span>
                      </div>
                    );
                  })}
              </div>
            )}
          </div>

          {/* Bottom Action Controls */}
          <div className="px-6 py-4 bg-slate-50 dark:bg-slate-800/60 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center space-x-2">
              <button
                onClick={handleMarkForReviewAndNext}
                className="px-4 py-2.5 rounded-xl bg-purple-100 dark:bg-purple-950/80 hover:bg-purple-200 text-purple-800 dark:text-purple-300 text-xs font-bold border border-purple-300 dark:border-purple-800 transition-colors"
              >
                Mark for Review & Next
              </button>
              <button
                onClick={handleClearResponse}
                className="px-4 py-2.5 rounded-xl bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 text-xs font-bold border border-slate-300 dark:border-slate-700 transition-colors"
              >
                Clear Response
              </button>
            </div>

            <div className="flex items-center space-x-3">
              <button
                onClick={handleSaveAndNext}
                className="px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-extrabold shadow-md shadow-indigo-500/20 transition-all"
              >
                Save & Next
              </button>
            </div>
          </div>
        </div>

        {/* Right: TCS iON Question Palette */}
        <aside className="w-full lg:w-80 bg-slate-50 dark:bg-slate-850 dark:bg-slate-800/30 border-t lg:border-t-0 lg:border-l border-slate-200 dark:border-slate-800 flex flex-col justify-between p-4 overflow-y-auto">
          <div>
            {/* Status Legend */}
            <div className="bg-white dark:bg-slate-900 p-3.5 rounded-2xl border border-slate-200 dark:border-slate-800 mb-4 text-[11px] font-medium space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <span className="w-5 h-5 rounded-full bg-emerald-600 text-white flex items-center justify-center font-bold text-[10px]">
                    {counts.answered}
                  </span>
                  <span className="text-slate-600 dark:text-slate-400">Answered</span>
                </div>
                <div className="flex items-center space-x-2">
                  <span className="w-5 h-5 rounded-full bg-red-500 text-white flex items-center justify-center font-bold text-[10px]">
                    {counts.notAnswered}
                  </span>
                  <span className="text-slate-600 dark:text-slate-400">Not Answered</span>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <span className="w-5 h-5 rounded bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300 flex items-center justify-center font-bold text-[10px]">
                    {counts.notVisited}
                  </span>
                  <span className="text-slate-600 dark:text-slate-400">Not Visited</span>
                </div>
                <div className="flex items-center space-x-2">
                  <span className="w-5 h-5 rounded-full bg-purple-600 text-white flex items-center justify-center font-bold text-[10px]">
                    {counts.marked}
                  </span>
                  <span className="text-slate-600 dark:text-slate-400">Marked for Review</span>
                </div>
              </div>

              {counts.answeredMarked > 0 && (
                <div className="flex items-center space-x-2 pt-1 border-t border-slate-100 dark:border-slate-800">
                  <span className="w-5 h-5 rounded-full bg-purple-600 text-white flex items-center justify-center font-bold text-[10px] ring-2 ring-emerald-400">
                    {counts.answeredMarked}
                  </span>
                  <span className="text-slate-600 dark:text-slate-400">Answered & Marked</span>
                </div>
              )}
            </div>

            {/* Questions Grid */}
            <h4 className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-2.5">
              Question Palette:
            </h4>
            <div className="grid grid-cols-5 gap-2 max-h-72 overflow-y-auto p-1 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-3">
              {questions.map((q, idx) => {
                const qKey = q.id || q.qId;
                const status = qStatus[qKey] || 'not-visited';
                const isCurrent = idx === currentIndex;

                return (
                  <button
                    key={qKey}
                    type="button"
                    onClick={() => goToQuestion(idx)}
                    className={`palette-btn ${status} ${
                      isCurrent ? 'ring-2 ring-indigo-700 font-extrabold scale-105' : ''
                    }`}
                  >
                    {idx + 1}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Submit Test Button */}
          <div className="pt-4 mt-4 border-t border-slate-200 dark:border-slate-800">
            <button
              onClick={() => setShowSubmitModal(true)}
              className="w-full py-3.5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-sm shadow-md shadow-emerald-600/20 transition-all flex items-center justify-center space-x-2"
            >
              <Send className="w-4 h-4" />
              <span>Submit {isContest ? 'Contest' : 'Examination'}</span>
            </button>
          </div>
        </aside>
      </div>

      {/* Calculator Modal */}
      <ScientificCalculator
        isOpen={showCalculator}
        onClose={() => setShowCalculator(false)}
      />

      {/* Confirmation Submit Modal */}
      {showSubmitModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in">
          <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 sm:p-8 max-w-md w-full shadow-2xl">
            <div className="text-center mb-6">
              <div className="w-12 h-12 rounded-2xl bg-amber-50 dark:bg-amber-950 text-amber-600 dark:text-amber-400 flex items-center justify-center mx-auto mb-3">
                <AlertTriangle className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-slate-900 dark:text-slate-100">Confirm Submission</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                {isContest
                  ? 'Are you ready to submit your contest entries and claim your all-India leaderboard ranking?'
                  : 'Are you sure you want to finish the exam? Once submitted, your answers will be evaluated and full solutions unlocked.'}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-2 text-xs bg-slate-50 dark:bg-slate-800 p-4 rounded-2xl border border-slate-200 dark:border-slate-700 mb-6 font-medium">
              <div>Total Questions: <strong>{questions.length}</strong></div>
              <div>Attempted: <strong className="text-emerald-600">{counts.answered + counts.answeredMarked}</strong></div>
              <div>Unattempted: <strong className="text-rose-600">{questions.length - (counts.answered + counts.answeredMarked)}</strong></div>
              <div>Marked for Review: <strong className="text-purple-600">{counts.marked + counts.answeredMarked}</strong></div>
            </div>

            <div className="flex space-x-3">
              <button
                disabled={submitting}
                onClick={() => setShowSubmitModal(false)}
                className="flex-1 py-3 rounded-xl border border-slate-300 dark:border-slate-700 font-bold text-xs text-slate-700 dark:text-slate-300 hover:bg-slate-50"
              >
                Resume
              </button>
              <button
                disabled={submitting}
                onClick={performSubmit}
                className="flex-1 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 font-bold text-xs text-white shadow-md shadow-emerald-600/20"
              >
                {submitting ? 'Submitting...' : 'Yes, Submit'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
