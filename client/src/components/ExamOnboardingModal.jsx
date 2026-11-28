import React, { useState } from 'react';
import { 
  Plane, Rocket, Atom, GraduationCap, Shield, 
  Check, ArrowRight, Sparkles, X, Target 
} from 'lucide-react';
import { EXAMS_CONFIG } from '../utils/constants';
import { useAuth } from '../context/AuthContext';

export default function ExamOnboardingModal({ isOpen, onClose, onExamSelected }) {
  const { user, updateTargetExam } = useAuth();
  const [selectedId, setSelectedId] = useState(user?.targetExam || 'GATE');
  const [saving, setSaving] = useState(false);

  if (!isOpen) return null;

  const examsList = [
    {
      id: 'GATE',
      name: 'GATE CS & IT',
      fullName: 'Graduate Aptitude Test in Engineering',
      desc: '27-Year authentic archive (2000–2026), 540 live questions with step-by-step mathematical proofs.',
      icon: Plane,
      color: 'bg-sky-500/10 text-sky-500 border border-sky-500/20',
      tag: '540 PYQs Live'
    },
    {
      id: 'ISRO',
      name: 'ISRO Scientist / Engineer',
      fullName: 'ISRO Centralised Recruitment Board (ICRB - SC)',
      desc: 'Satellite networks, space avionics, real-time operating systems, and computer architecture.',
      icon: Rocket,
      color: 'bg-amber-500/10 text-amber-500 border border-amber-500/20',
      tag: '380 Questions'
    },
    {
      id: 'BARC',
      name: 'BARC Scientific Officer',
      fullName: 'Bhabha Atomic Research Centre (OCES / DGFS)',
      desc: 'High-performance computing, nuclear reactor control systems, parallel computing & algorithms.',
      icon: Atom,
      color: 'bg-emerald-500/10 text-emerald-500 border border-emerald-500/20',
      tag: '320 Questions'
    },
    {
      id: 'UGCNET',
      name: 'UGC NET Computer Science',
      fullName: 'National Eligibility Test (Assistant Professor & JRF)',
      desc: 'Paper II core syllabus: discrete structures, AI & ML, software engineering, and database systems.',
      icon: GraduationCap,
      color: 'bg-purple-500/10 text-purple-500 border border-purple-500/20',
      tag: '450 Questions'
    },
    {
      id: 'NIELIT',
      name: 'NIELIT Technical Officer',
      fullName: 'Scientist-B & Technical Assistant Matrix',
      desc: 'Digital electronics, computer organization, Linux systems, network defense, and algorithms.',
      icon: Shield,
      color: 'bg-blue-500/10 text-blue-500 border border-blue-500/20',
      tag: '290 Questions'
    }
  ];

  const handleConfirm = async () => {
    setSaving(true);
    try {
      await updateTargetExam(selectedId);
      if (onExamSelected) onExamSelected(selectedId);
      onClose();
    } catch (e) {
      console.error('Error selecting exam:', e);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="relative w-full max-w-2xl bg-white dark:bg-[#1e1e1e] rounded-2xl border border-slate-200 dark:border-neutral-800 shadow-2xl overflow-hidden p-6 sm:p-8">
        {/* Close Button (if user already had a selected exam) */}
        {user?.hasSelectedExam && (
          <button
            onClick={onClose}
            className="absolute top-5 right-5 p-2 rounded-xl text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-neutral-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        )}

        <div className="text-center max-w-lg mx-auto mb-6">
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-600 dark:text-amber-400 text-xs font-bold mb-3">
            <Target className="w-3.5 h-3.5 text-amber-500" />
            <span>Target Examination Setup</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Which exam are you targeting?
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-neutral-400 mt-1.5 leading-relaxed">
            <strong>ExamSarthi</strong> will personalize your problems stream, previous year question archive, and All-India standing for this exam. You can change this anytime in Settings.
          </p>
        </div>

        {/* Exam Cards Selection */}
        <div className="space-y-3 mb-6 max-h-[50vh] overflow-y-auto pr-1">
          {examsList.map((exam) => {
            const Icon = exam.icon;
            const isSelected = selectedId === exam.id;

            return (
              <div
                key={exam.id}
                onClick={() => setSelectedId(exam.id)}
                className={`p-4 rounded-xl border transition-all flex items-start space-x-4 cursor-pointer ${
                  isSelected
                    ? 'border-amber-500 bg-amber-500/10 dark:bg-amber-500/[0.08] ring-1 ring-amber-500 shadow-sm'
                    : 'border-slate-200 dark:border-neutral-800 bg-white dark:bg-[#262626] hover:border-slate-300 dark:hover:border-neutral-700'
                }`}
              >
                <div className={`w-10 h-10 rounded-xl ${exam.color} flex items-center justify-center shrink-0 mt-0.5`}>
                  <Icon className="w-5 h-5" />
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">
                      {exam.name}
                    </h3>
                    <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-slate-100 dark:bg-neutral-800 text-slate-600 dark:text-neutral-400 border border-slate-200 dark:border-neutral-700">
                      {exam.tag}
                    </span>
                  </div>
                  <p className="text-[11px] text-amber-600 dark:text-amber-400 font-semibold mt-0.5">
                    {exam.fullName}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-neutral-400 mt-1 leading-relaxed">
                    {exam.desc}
                  </p>
                </div>

                <div className="shrink-0 self-center pl-2">
                  <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-colors ${
                    isSelected
                      ? 'border-amber-500 bg-amber-500 text-white'
                      : 'border-slate-300 dark:border-neutral-700'
                  }`}>
                    {isSelected && <Check className="w-3 h-3 stroke-[3]" />}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Action Button */}
        <button
          onClick={handleConfirm}
          disabled={saving}
          className="w-full py-3.5 rounded-xl bg-amber-500 hover:bg-amber-600 disabled:opacity-50 text-white font-extrabold text-sm shadow-md shadow-amber-500/20 transition-all hover:scale-[1.01] active:scale-[0.99] flex items-center justify-center space-x-2"
        >
          <span>{saving ? 'Setting Up Dashboard...' : `Proceed with ${EXAMS_CONFIG[selectedId]?.name || selectedId} →`}</span>
        </button>
      </div>
    </div>
  );
}
