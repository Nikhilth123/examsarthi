import React, { useState, useEffect } from 'react';
import { History, Calendar, Clock, Trophy, Target, ArrowRight, RotateCcw, AlertCircle, FileText, CheckCircle2, XCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { api } from '../utils/api';
import { EXAMS_CONFIG } from '../utils/constants';

export default function HistoryPage({ onSelectTestForAnalysis, onStartNewTest }) {
  const { user } = useAuth();
  const currentExamKey = user?.targetExam || 'GATE';
  const currentExamConfig = EXAMS_CONFIG[currentExamKey] || EXAMS_CONFIG.GATE;

  const [historyList, setHistoryList] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadHistory();
  }, [user]);

  const loadHistory = async () => {
    try {
      setLoading(true);
      const res = await api.getHistory(user?.id || 'guest');
      if (Array.isArray(res)) {
        setHistoryList(res);
      }
    } catch (err) {
      console.error('Failed to load history:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleViewAnalysis = async (testId) => {
    try {
      const fullTest = await api.getHistoryDetail(testId);
      if (fullTest && !fullTest.error) {
        onSelectTestForAnalysis(fullTest);
      }
    } catch (err) {
      console.error('Error opening test analysis:', err);
    }
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return 'Recent';
    const d = new Date(dateStr);
    return d.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const formatDuration = (secs) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m}m ${s}s`;
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 transition-colors">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Assessment & Test History Log
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-neutral-400 mt-1">
            Review your past mock examinations, detailed step-by-step mathematical proofs, and topic diagnosis.
          </p>
        </div>

        <button
          onClick={onStartNewTest}
          className="flex items-center space-x-1.5 px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold shadow-sm transition-all"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Take New Mock Test</span>
        </button>
      </div>

      {loading ? (
        <div className="py-24 text-center">
          <div className="w-8 h-8 border-2 border-amber-500 border-t-transparent rounded-full animate-spin mx-auto mb-3"></div>
          <p className="text-xs text-slate-500 dark:text-neutral-400 font-mono">Loading examination history from database...</p>
        </div>
      ) : historyList.length === 0 ? (
        <div className="bg-white dark:bg-[#262626] rounded-2xl border border-slate-200 dark:border-neutral-800 p-12 text-center max-w-lg mx-auto shadow-sm">
          <div className="w-12 h-12 rounded-2xl bg-amber-500/10 text-amber-500 flex items-center justify-center mx-auto mb-3">
            <History className="w-6 h-6" />
          </div>
          <h3 className="text-base font-bold text-slate-800 dark:text-neutral-200">No Tests Taken Yet</h3>
          <p className="text-xs text-slate-500 dark:text-neutral-400 mt-1 mb-5">
            You haven't completed any mock examinations yet. Start your first custom test to generate your performance analytics!
          </p>
          <button
            onClick={onStartNewTest}
            className="px-5 py-2.5 bg-amber-500 text-white rounded-xl text-xs font-bold hover:bg-amber-600 shadow-sm transition-all"
          >
            Start First Test Now
          </button>
        </div>
      ) : (
        <div className="space-y-3.5">
          {historyList.map((test, index) => {
            const testId = test._id ? test._id.toString() : test.resultId;
            const diffColor = 
              test.difficulty === 'Hard' ? 'text-lc-hard bg-rose-500/10 border-rose-500/20' :
              test.difficulty === 'Medium' ? 'text-lc-medium bg-amber-500/10 border-amber-500/20' :
              'text-lc-easy bg-emerald-500/10 border-emerald-500/20';

            return (
              <div
                key={testId || index}
                className="bg-white dark:bg-[#262626] rounded-2xl border border-slate-200 dark:border-neutral-800 hover:border-neutral-700 p-5 sm:p-6 shadow-sm transition-all flex flex-col md:flex-row items-start md:items-center justify-between gap-4 group"
              >
                {/* Left Test Meta */}
                <div className="space-y-1.5">
                  <div className="flex items-center space-x-2.5">
                    <span className="font-extrabold text-base text-slate-900 dark:text-white group-hover:text-amber-500 transition-colors">
                      {test.testTitle || `${currentExamConfig.name} Custom Mock`}
                    </span>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded border ${diffColor}`}>
                      {test.difficulty}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500 dark:text-neutral-400 font-mono">
                    <span className="flex items-center space-x-1">
                      <Calendar className="w-3.5 h-3.5 text-amber-500" />
                      <span>{formatDate(test.createdAt)}</span>
                    </span>
                    <span>•</span>
                    <span className="flex items-center space-x-1">
                      <Clock className="w-3.5 h-3.5 text-amber-500" />
                      <span>{formatDuration(test.timeSpentSeconds || 0)}</span>
                    </span>
                    <span>•</span>
                    <span>{test.totalQuestions} Questions</span>
                  </div>
                </div>

                {/* Score & Metrics */}
                <div className="flex items-center space-x-6 w-full md:w-auto justify-between md:justify-end border-t md:border-t-0 pt-3 md:pt-0 border-slate-100 dark:border-neutral-800">
                  <div className="text-center md:text-right font-mono">
                    <span className="text-[10px] uppercase font-bold text-slate-400 dark:text-neutral-500 block tracking-wider">Score</span>
                    <div className="text-lg font-extrabold text-slate-900 dark:text-white">
                      {test.score} <span className="text-xs text-slate-500 font-normal">/ {test.maxScore}</span>
                    </div>
                  </div>

                  <div className="text-center md:text-right font-mono">
                    <span className="text-[10px] uppercase font-bold text-slate-400 dark:text-neutral-500 block tracking-wider">Accuracy</span>
                    <div className="text-base font-bold text-emerald-500">
                      {test.accuracy}%
                    </div>
                  </div>

                  <div className="flex items-center space-x-2 text-xs font-mono">
                    <span className="text-emerald-500 font-bold flex items-center space-x-0.5">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>{test.correctCount || 0}</span>
                    </span>
                    <span className="text-rose-500 font-bold flex items-center space-x-0.5">
                      <XCircle className="w-3.5 h-3.5" />
                      <span>{test.wrongCount || 0}</span>
                    </span>
                  </div>

                  {/* View Full Analysis Action */}
                  <button
                    onClick={() => handleViewAnalysis(testId)}
                    className="flex items-center space-x-1.5 px-4 py-2 rounded-xl border border-slate-200 dark:border-neutral-700 bg-slate-50 dark:bg-neutral-800 hover:border-amber-500/60 text-slate-700 dark:text-neutral-200 text-xs font-bold transition-all shadow-sm"
                  >
                    <span>View Analysis</span>
                    <ArrowRight className="w-3.5 h-3.5 text-amber-500" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
