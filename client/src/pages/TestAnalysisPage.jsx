import React, { useState, useEffect } from 'react';
import { Trophy, Target, Clock, CheckCircle2, XCircle, AlertCircle, ArrowLeft, RotateCcw, Lightbulb, BookOpen, Layers, Filter } from 'lucide-react';
import confetti from 'canvas-confetti';
import QuestionCard from '../components/QuestionCard';

export default function TestAnalysisPage({
  testResult,
  onBackToDashboard,
  onRetakeTest
}) {
  const [filterType, setFilterType] = useState('all'); // 'all' | 'correct' | 'wrong' | 'unattempted'
  const [showContestLeaderboard, setShowContestLeaderboard] = useState(false);

  useEffect(() => {
    // Trigger confetti if scored decently
    if (testResult?.percentage >= 50) {
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 }
      });
    }
  }, [testResult]);

  if (!testResult) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center">
        <p className="text-slate-500 mb-4">No test analysis data available.</p>
        <button
          onClick={onBackToDashboard}
          className="px-4 py-2 bg-indigo-600 text-white rounded-xl text-xs font-semibold"
        >
          Back to Dashboard
        </button>
      </div>
    );
  }

  const {
    score = 0,
    maxScore = 0,
    percentage = 0,
    accuracy = 0,
    attemptedCount = 0,
    correctCount = 0,
    wrongCount = 0,
    unattemptedCount = 0,
    timeSpentSeconds = 0,
    subjectBreakdown = [],
    areasOfImprovement = [],
    questionResults = []
  } = testResult;

  const formatTime = (secs) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m}m ${s}s`;
  };

  const filteredQuestions = questionResults.filter((q) => {
    if (filterType === 'correct') return q.isCorrect;
    if (filterType === 'wrong') return q.status === 'wrong';
    if (filterType === 'unattempted') return q.status === 'unattempted';
    return true;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 transition-colors">
      {/* Top Navigation */}
      <div className="flex items-center justify-between mb-6">
        <button
          onClick={onBackToDashboard}
          className="flex items-center space-x-1.5 text-xs font-bold text-slate-600 dark:text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Portal</span>
        </button>

        <div className="flex items-center space-x-3">
          <button
            onClick={onRetakeTest}
            className="flex items-center space-x-1.5 px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-bold hover:bg-indigo-700 shadow-md shadow-indigo-500/20 transition-all"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Take Another Test</span>
          </button>
        </div>
      </div>

      {/* Competitive Contest Standing Banner */}
      {(testResult?.rank || testResult?.isContestResult) && (
        <div className="rounded-3xl bg-gradient-to-r from-amber-500 via-orange-600 to-rose-600 text-white p-6 sm:p-8 shadow-xl mb-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="flex items-center space-x-4">
            <div className="w-16 h-16 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center text-3xl shadow-inner shrink-0">
              {testResult.rank === 1 ? '🥇' : testResult.rank === 2 ? '🥈' : testResult.rank === 3 ? '🥉' : '🏆'}
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className="text-xs font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-black/20 border border-white/20">
                  {testResult.isVirtual ? 'Virtual Contest Standing' : 'Live Real-Time Ranking'}
                </span>
                <span className="text-xs font-bold opacity-90">{testResult.contestTitle || 'GATE Competitive Mock'}</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-black tracking-tight mt-1">
                Your Contest Rank: #{testResult.rank}{' '}
                <span className="text-base font-medium opacity-80">
                  out of {testResult.totalParticipants || 1} Aspirants
                </span>
              </h2>
              <p className="text-xs opacity-90 mt-1">
                Evaluated in real time based on official GATE marking and speed. Your profile has been updated!
              </p>
            </div>
          </div>
          {testResult.leaderboard && testResult.leaderboard.length > 0 && (
            <button
              onClick={() => setShowContestLeaderboard(true)}
              className="px-5 py-2.5 rounded-xl bg-white text-slate-900 text-xs font-extrabold hover:bg-slate-100 shadow-md transition-all self-start md:self-auto shrink-0"
            >
              View Full Standings
            </button>
          )}
        </div>
      )}

      {/* Main Scorecard Banner */}
      <div className="rounded-3xl bg-gradient-to-br from-slate-950 via-indigo-950 to-slate-900 text-white p-6 sm:p-10 shadow-xl border border-slate-800 mb-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-center">
          {/* Marks and Performance */}
          <div className="space-y-3">
            <span className="text-xs font-bold uppercase tracking-widest text-indigo-300 px-3 py-1 rounded-full bg-indigo-500/20 border border-indigo-400/30">
              Exam Performance Summary
            </span>
            <div className="flex items-baseline space-x-3">
              <span className="text-5xl sm:text-6xl font-extrabold tracking-tight text-white font-mono">
                {score}
              </span>
              <span className="text-xl text-slate-400 font-semibold font-mono">
                / {maxScore} Marks
              </span>
            </div>
            <p className="text-xs text-slate-300">
              Scored <strong className="text-emerald-400">{percentage}%</strong> overall marks with{' '}
              <strong className="text-blue-400">{accuracy}%</strong> accuracy.
            </p>
          </div>

          {/* Quick Metrics */}
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-2 gap-3 col-span-2">
            <div className="bg-slate-800/60 border border-slate-700/60 p-4 rounded-2xl">
              <div className="flex items-center space-x-2 text-emerald-400 text-xs font-bold mb-1">
                <CheckCircle2 className="w-4 h-4" />
                <span>Correct</span>
              </div>
              <span className="text-2xl font-bold font-mono">{correctCount}</span>
              <span className="text-[11px] text-slate-400 block mt-0.5">+{correctCount} Marks earned</span>
            </div>

            <div className="bg-slate-800/60 border border-slate-700/60 p-4 rounded-2xl">
              <div className="flex items-center space-x-2 text-rose-400 text-xs font-bold mb-1">
                <XCircle className="w-4 h-4" />
                <span>Incorrect</span>
              </div>
              <span className="text-2xl font-bold font-mono">{wrongCount}</span>
              <span className="text-[11px] text-slate-400 block mt-0.5">Negative penalty incurred</span>
            </div>

            <div className="bg-slate-800/60 border border-slate-700/60 p-4 rounded-2xl">
              <div className="flex items-center space-x-2 text-slate-300 text-xs font-bold mb-1">
                <Target className="w-4 h-4" />
                <span>Attempted</span>
              </div>
              <span className="text-2xl font-bold font-mono">
                {attemptedCount} / {questionResults.length}
              </span>
              <span className="text-[11px] text-slate-400 block mt-0.5">{unattemptedCount} Unattempted</span>
            </div>

            <div className="bg-slate-800/60 border border-slate-700/60 p-4 rounded-2xl">
              <div className="flex items-center space-x-2 text-amber-400 text-xs font-bold mb-1">
                <Clock className="w-4 h-4" />
                <span>Time Spent</span>
              </div>
              <span className="text-2xl font-bold font-mono">{formatTime(timeSpentSeconds)}</span>
              <span className="text-[11px] text-slate-400 block mt-0.5">
                Avg {questionResults.length > 0 ? Math.round(timeSpentSeconds / questionResults.length) : 0}s per Q
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Suggested Areas of Improvement Section */}
      <div className="mb-10">
        <div className="flex items-center space-x-2 mb-4">
          <div className="w-8 h-8 rounded-xl bg-amber-100 dark:bg-amber-950 text-amber-700 dark:text-amber-400 flex items-center justify-center">
            <Lightbulb className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-xl font-extrabold text-slate-900 dark:text-slate-100 tracking-tight">
              Recommended Areas of Improvement & Study Focus
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Personalized diagnosis pinpointing weak topics from this test with suggested revision steps
            </p>
          </div>
        </div>

        {areasOfImprovement && areasOfImprovement.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {areasOfImprovement.map((area, idx) => (
              <div
                key={idx}
                className="bg-white dark:bg-slate-900 p-5 rounded-2xl border-2 border-amber-200/80 dark:border-amber-800/60 shadow-sm relative overflow-hidden"
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="font-extrabold text-slate-900 dark:text-slate-100 text-sm">{area.subject}</span>
                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider ${
                      area.severity === 'High'
                        ? 'bg-rose-100 dark:bg-rose-950 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800'
                        : 'bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-800'
                    }`}
                  >
                    {area.severity} Priority
                  </span>
                </div>

                <div className="text-xs text-slate-700 dark:text-slate-300 font-medium mb-2 leading-relaxed">
                  {area.message}
                </div>

                <div className="p-3 rounded-xl bg-amber-50/70 dark:bg-amber-950/40 border border-amber-200/60 dark:border-amber-800/50 text-xs text-amber-900 dark:text-amber-300 leading-normal">
                  <strong>Action Plan:</strong> {area.recommendedAction}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 p-5 rounded-2xl text-emerald-800 dark:text-emerald-300 text-xs font-medium">
            Outstanding! You demonstrated solid mastery across all tested subjects in this mock exam.
          </div>
        )}
      </div>

      {/* Subject-wise Performance Breakdown */}
      <div className="mb-10">
        <h2 className="text-xl font-extrabold text-slate-900 dark:text-slate-100 tracking-tight mb-4">
          Subject-wise Accuracy Breakdown
        </h2>

        <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 font-bold uppercase tracking-wider">
                <tr>
                  <th className="py-3 px-4">Subject</th>
                  <th className="py-3 px-4">Total Qs</th>
                  <th className="py-3 px-4">Attempted</th>
                  <th className="py-3 px-4">Correct</th>
                  <th className="py-3 px-4">Incorrect</th>
                  <th className="py-3 px-4">Accuracy</th>
                  <th className="py-3 px-4">Marks Obtained</th>
                  <th className="py-3 px-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-medium text-slate-800 dark:text-slate-200">
                {subjectBreakdown.map((sub, i) => (
                  <tr key={i} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors">
                    <td className="py-3 px-4 font-bold text-slate-900 dark:text-slate-100">{sub.subject}</td>
                    <td className="py-3 px-4 font-mono">{sub.total}</td>
                    <td className="py-3 px-4 font-mono">{sub.attempted}</td>
                    <td className="py-3 px-4 font-mono text-emerald-600 dark:text-emerald-400 font-bold">{sub.correct}</td>
                    <td className="py-3 px-4 font-mono text-rose-600 dark:text-rose-400 font-bold">{sub.wrong}</td>
                    <td className="py-3 px-4 font-mono font-bold">
                      <div className="flex items-center space-x-2">
                        <div className="w-16 bg-slate-200 dark:bg-slate-700 rounded-full h-1.5 overflow-hidden">
                          <div
                            className={`h-full ${
                              sub.accuracy >= 70
                                ? 'bg-emerald-500'
                                : sub.accuracy >= 40
                                ? 'bg-amber-500'
                                : 'bg-rose-500'
                            }`}
                            style={{ width: `${sub.accuracy}%` }}
                          ></div>
                        </div>
                        <span>{sub.accuracy}%</span>
                      </div>
                    </td>
                    <td className="py-3 px-4 font-mono font-bold text-indigo-700 dark:text-indigo-400">
                      {sub.marksObtained} / {sub.maxMarks}
                    </td>
                    <td className="py-3 px-4">
                      <span
                        className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${
                          sub.status === 'Strong'
                            ? 'bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300'
                            : sub.status === 'Moderate'
                            ? 'bg-amber-100 dark:bg-amber-950 text-amber-700 dark:text-amber-300'
                            : 'bg-rose-100 dark:bg-rose-950 text-rose-700 dark:text-rose-300'
                        }`}
                      >
                        {sub.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Full Question Paper Review & Detailed Solutions */}
      <div>
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
          <div>
            <h2 className="text-xl font-extrabold text-slate-900 dark:text-slate-100 tracking-tight">
              Full Question Paper & Detailed Step-by-Step Solutions
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Inspect each question side-by-side with your marked answer, correct answer, and complete mathematical derivations.
            </p>
          </div>

          {/* Filter Tabs */}
          <div className="flex items-center bg-slate-200/70 dark:bg-slate-800 p-1 rounded-2xl text-xs font-bold">
            <button
              onClick={() => setFilterType('all')}
              className={`px-3 py-1.5 rounded-xl transition-all ${
                filterType === 'all'
                  ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100 shadow-sm'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              All ({questionResults.length})
            </button>
            <button
              onClick={() => setFilterType('correct')}
              className={`px-3 py-1.5 rounded-xl transition-all ${
                filterType === 'correct'
                  ? 'bg-white dark:bg-slate-700 text-emerald-700 dark:text-emerald-300 shadow-sm'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              Correct ({correctCount})
            </button>
            <button
              onClick={() => setFilterType('wrong')}
              className={`px-3 py-1.5 rounded-xl transition-all ${
                filterType === 'wrong'
                  ? 'bg-white dark:bg-slate-700 text-rose-700 dark:text-rose-300 shadow-sm'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              Incorrect ({wrongCount})
            </button>
            <button
              onClick={() => setFilterType('unattempted')}
              className={`px-3 py-1.5 rounded-xl transition-all ${
                filterType === 'unattempted'
                  ? 'bg-white dark:bg-slate-700 text-slate-700 dark:text-slate-300 shadow-sm'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              Unattempted ({unattemptedCount})
            </button>
          </div>
        </div>

        {/* List of Question Cards with Full Solutions */}
        <div className="space-y-6">
          {filteredQuestions.map((q, idx) => (
            <QuestionCard
              key={q.questionId || q.qId || idx}
              question={q}
              index={idx + 1}
              mode="review"
              userAnswer={q.userAnswer}
              evaluationResult={q}
              showFullSolutionByDefault={true}
            />
          ))}
        </div>
      </div>

      {/* Contest Leaderboard Modal */}
      {showContestLeaderboard && testResult?.leaderboard && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in">
          <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 max-w-2xl w-full p-6 sm:p-8 shadow-2xl max-h-[80vh] flex flex-col">
            <div className="flex items-center justify-between pb-4 border-b border-slate-200 dark:border-slate-800 mb-4">
              <div>
                <span className="text-xs font-bold uppercase text-amber-500">Contest Standings</span>
                <h3 className="text-lg font-extrabold text-slate-900 dark:text-slate-100">
                  {testResult.contestTitle || 'GATE Competitive Mock Contest'}
                </h3>
              </div>
              <button
                onClick={() => setShowContestLeaderboard(false)}
                className="text-xs font-bold px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300"
              >
                Close
              </button>
            </div>

            <div className="overflow-y-auto flex-1">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 dark:bg-slate-800/60 uppercase text-[10px] text-slate-500 font-bold sticky top-0">
                  <tr>
                    <th className="py-2.5 px-3">Rank</th>
                    <th className="py-2.5 px-3">Contestant</th>
                    <th className="py-2.5 px-3">Score</th>
                    <th className="py-2.5 px-3">Time</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {testResult.leaderboard.map((item, idx) => (
                    <tr
                      key={idx}
                      className={item.rank === testResult.rank ? 'bg-indigo-50/70 dark:bg-indigo-950/40 font-bold' : ''}
                    >
                      <td className="py-2.5 px-3 font-mono font-bold">
                        {item.rank === 1 ? '🥇 #1' : item.rank === 2 ? '🥈 #2' : item.rank === 3 ? '🥉 #3' : `#${item.rank}`}
                      </td>
                      <td className="py-2.5 px-3">
                        {item.username} {item.rank === testResult.rank && '(You)'}
                      </td>
                      <td className="py-2.5 px-3 font-mono text-indigo-600 dark:text-indigo-400 font-extrabold">
                        {item.score} / {item.maxScore || testResult.maxScore}
                      </td>
                      <td className="py-2.5 px-3 font-mono text-slate-500">
                        {Math.floor((item.timeSpentSeconds || 0) / 60)}m {(item.timeSpentSeconds || 0) % 60}s
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
