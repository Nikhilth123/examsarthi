import React, { useState } from 'react';
import { Sparkles, Clock, Target, ShieldCheck, AlertCircle, ArrowRight, Check, Layers } from 'lucide-react';
import { SUBJECTS, DIFFICULTY_PRESETS, TEST_DURATION_PRESETS, EXAMS_CONFIG } from '../utils/constants';
import { api } from '../utils/api';
import { useAuth } from '../context/AuthContext';

export default function TestSetupPage({ onStartTest }) {
  const { user } = useAuth();
  const currentExamKey = user?.targetExam || 'GATE';
  const currentExamConfig = EXAMS_CONFIG[currentExamKey] || EXAMS_CONFIG.GATE;
  const rawSubjects = currentExamConfig.subjects || SUBJECTS;
  const examSubjects = rawSubjects.map(s => (typeof s === 'string' ? s : (s.name || s.id)));

  const [questionCount, setQuestionCount] = useState(15);
  const [durationMinutes, setDurationMinutes] = useState(30);
  const [difficulty, setDifficulty] = useState('Medium');
  const [selectedSubjects, setSelectedSubjects] = useState(['All']);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const toggleSubject = (subName) => {
    if (subName === 'All') {
      setSelectedSubjects(['All']);
      return;
    }

    let updated = selectedSubjects.filter((s) => s !== 'All');
    if (updated.includes(subName)) {
      updated = updated.filter((s) => s !== subName);
      if (updated.length === 0) updated = ['All'];
    } else {
      updated.push(subName);
    }
    setSelectedSubjects(updated);
  };

  const handleLaunchTest = async () => {
    setError('');
    setLoading(true);

    try {
      const config = {
        totalQuestions: questionCount,
        durationMinutes: durationMinutes,
        difficulty: difficulty,
        subjects: selectedSubjects.includes('All') ? [] : selectedSubjects,
        exam: currentExamKey
      };

      const testData = await api.generateTest(config);
      if (testData && testData.questions && testData.questions.length > 0) {
        onStartTest({
          ...testData,
          difficulty,
          durationMinutes
        });
      } else {
        setError('Could not generate test with chosen parameters. Please try again.');
      }
    } catch (err) {
      console.error('Error starting test:', err);
      setError('Failed to start test session. Please check your network or server.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 transition-colors">
      <div className="mb-6">
        <div className="inline-flex items-center space-x-2 px-2.5 py-0.5 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-500 text-xs font-bold mb-2">
          <Sparkles className="w-3.5 h-3.5" />
          <span>{currentExamConfig.name} Adaptive Exam Simulator</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
          Configure Your Mock Examination
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 dark:text-neutral-400 mt-1">
          Customized algorithmic question generation tailored for {currentExamConfig.name}. Real exam timing, negative marks, and instant post-exam analytics.
        </p>
      </div>

      {error && (
        <div className="mb-6 p-4 rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 text-xs flex items-center space-x-2">
          <AlertCircle className="w-4 h-4 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <div className="bg-white dark:bg-[#262626] rounded-2xl border border-slate-200 dark:border-neutral-800 shadow-sm overflow-hidden p-6 sm:p-7 space-y-7 transition-colors">
        {/* Step 1: Select Difficulty */}
        <div>
          <div className="flex items-center space-x-2 mb-3">
            <span className="w-5 h-5 rounded-full bg-amber-500 text-white text-[11px] flex items-center justify-center font-bold">1</span>
            <label className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-neutral-200">
              Select Difficulty Profile
            </label>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
            {[
              {
                level: 'Easy',
                badge: 'Conceptual Foundation',
                description: 'Ideal for rapid formula revision, direct definitions, and high-speed solving.',
                color: 'text-lc-easy border-emerald-500/30 bg-emerald-500/10',
                activeRing: 'border-emerald-500 ring-1 ring-emerald-500/30'
              },
              {
                level: 'Medium',
                badge: 'Authentic Exam Tier',
                description: 'Balanced mix matching official papers with standard traps and derivations.',
                color: 'text-lc-medium border-amber-500/30 bg-amber-500/10',
                activeRing: 'border-amber-500 ring-1 ring-amber-500/30'
              },
              {
                level: 'Hard',
                badge: 'Advanced AIR Ranker',
                description: 'High-complexity multi-concept numericals designed to push you to Rank 1.',
                color: 'text-lc-hard border-rose-500/30 bg-rose-500/10',
                activeRing: 'border-rose-500 ring-1 ring-rose-500/30'
              }
            ].map((d) => (
              <div
                key={d.level}
                onClick={() => setDifficulty(d.level)}
                className={`p-4 rounded-xl border transition-all cursor-pointer relative ${
                  difficulty === d.level
                    ? `${d.activeRing} bg-slate-50 dark:bg-neutral-800/80 shadow-sm`
                    : 'border-slate-200 dark:border-neutral-800 hover:border-neutral-700 bg-white dark:bg-neutral-900/40'
                }`}
              >
                {difficulty === d.level && (
                  <div className="absolute top-3 right-3 w-4 h-4 rounded-full bg-amber-500 text-white flex items-center justify-center text-[10px]">
                    <Check className="w-3 h-3 stroke-[3]" />
                  </div>
                )}
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded border ${d.color}`}>
                  {d.badge}
                </span>
                <h3 className="text-base font-extrabold text-slate-900 dark:text-white mt-2 mb-1">{d.level}</h3>
                <p className="text-xs text-slate-500 dark:text-neutral-400 leading-relaxed">{d.description}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Step 2: Number of Questions & Duration Presets */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-5 border-t border-slate-100 dark:border-neutral-800">
          <div>
            <div className="flex items-center space-x-2 mb-3">
              <span className="w-5 h-5 rounded-full bg-amber-500 text-white text-[11px] flex items-center justify-center font-bold">2</span>
              <label className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-neutral-200">
                Number of Questions
              </label>
            </div>
            <div className="grid grid-cols-5 gap-2">
              {[10, 15, 20, 30, 65].map((cnt) => (
                <button
                  key={cnt}
                  type="button"
                  onClick={() => setQuestionCount(cnt)}
                  className={`py-2.5 rounded-xl border text-center font-mono font-bold text-xs transition-all ${
                    questionCount === cnt
                      ? 'border-amber-500 bg-amber-500 text-white shadow-sm'
                      : 'border-slate-200 dark:border-neutral-800 text-slate-700 dark:text-neutral-300 hover:bg-slate-50 dark:hover:bg-neutral-800'
                  }`}
                >
                  {cnt} Qs
                </button>
              ))}
            </div>
            <p className="text-[11px] text-slate-400 dark:text-neutral-500 font-mono mt-2">
              Full official paper has {currentExamConfig.totalQuestions || 65} questions.
            </p>
          </div>

          <div>
            <div className="flex items-center space-x-2 mb-3">
              <span className="w-5 h-5 rounded-full bg-amber-500 text-white text-[11px] flex items-center justify-center font-bold">3</span>
              <label className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-neutral-200">
                Test Duration (Minutes)
              </label>
            </div>
            <div className="grid grid-cols-5 gap-2">
              {[15, 30, 45, 60, 180].map((mins) => (
                <button
                  key={mins}
                  type="button"
                  onClick={() => setDurationMinutes(mins)}
                  className={`py-2.5 rounded-xl border text-center font-mono font-bold text-xs transition-all ${
                    durationMinutes === mins
                      ? 'border-amber-500 bg-amber-500 text-white shadow-sm'
                      : 'border-slate-200 dark:border-neutral-800 text-slate-700 dark:text-neutral-300 hover:bg-slate-50 dark:hover:bg-neutral-800'
                  }`}
                >
                  {mins}m
                </button>
              ))}
            </div>
            <p className="text-[11px] text-slate-400 dark:text-neutral-500 font-mono mt-2">
              Official standard duration is 180 minutes (3 hours).
            </p>
          </div>
        </div>

        {/* Step 3: Subject Selection */}
        <div className="pt-5 border-t border-slate-100 dark:border-neutral-800">
          <div className="flex items-center space-x-2 mb-3">
            <span className="w-5 h-5 rounded-full bg-amber-500 text-white text-[11px] flex items-center justify-center font-bold">4</span>
            <label className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-neutral-200">
              Curriculum Disciplines ({currentExamConfig.name})
            </label>
          </div>

          <div className="flex flex-wrap gap-2 text-xs">
            <button
              type="button"
              onClick={() => toggleSubject('All')}
              className={`px-3.5 py-1.5 rounded-full font-bold whitespace-nowrap transition-colors flex items-center space-x-1.5 ${
                selectedSubjects.includes('All')
                  ? 'bg-slate-900 dark:bg-white text-white dark:text-neutral-900 shadow-sm'
                  : 'bg-slate-100 dark:bg-neutral-800 text-slate-600 dark:text-neutral-400 hover:bg-slate-200 dark:hover:bg-neutral-700'
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              <span>All Disciplines (Full Syllabus)</span>
            </button>
            {examSubjects.map((subName) => {
              const isSelected = selectedSubjects.includes(subName);
              return (
                <button
                  key={subName}
                  type="button"
                  onClick={() => toggleSubject(subName)}
                  className={`px-3.5 py-1.5 rounded-full font-medium whitespace-nowrap transition-colors ${
                    isSelected
                      ? 'bg-amber-500 text-white font-bold shadow-sm'
                      : 'bg-slate-100 dark:bg-neutral-800 text-slate-600 dark:text-neutral-400 hover:bg-slate-200 dark:hover:bg-neutral-700'
                  }`}
                >
                  {subName}
                </button>
              );
            })}
          </div>
        </div>

        {/* Official Examination Rules */}
        <div className="p-4 rounded-xl bg-slate-50 dark:bg-neutral-900/60 border border-slate-200 dark:border-neutral-800 text-xs text-slate-600 dark:text-neutral-400 space-y-1">
          <div className="font-bold text-slate-800 dark:text-neutral-200 flex items-center space-x-1.5 mb-1">
            <ShieldCheck className="w-4 h-4 text-emerald-500" />
            <span>Official Examination Rules:</span>
          </div>
          <p>• <strong>1-Mark Questions:</strong> +1 for correct, -0.33 for wrong answer in MCQs.</p>
          <p>• <strong>2-Mark Questions:</strong> +2 for correct, -0.66 for wrong answer in MCQs.</p>
          <p>• <strong>NAT & MSQs:</strong> Zero negative marking.</p>
          <p>• No solutions or subject details shown during live testing; full solution report available after submission.</p>
        </div>

        {/* Start Button */}
        <div>
          <button
            type="button"
            disabled={loading}
            onClick={handleLaunchTest}
            className="w-full py-3.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-extrabold text-sm shadow-md transition-all flex items-center justify-center space-x-2 disabled:opacity-60"
          >
            <span>{loading ? 'Preparing Examination Paper...' : 'Start Mock Examination'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
