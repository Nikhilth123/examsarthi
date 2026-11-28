import React, { useState } from 'react';
import { Target, User, KeyRound, Check, Plane, Rocket, Atom, GraduationCap, Shield } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { api } from '../utils/api';
import { EXAMS_CONFIG } from '../utils/constants';

export default function SettingsPage() {
  const { user, updateUser, updateTargetExam } = useAuth();

  // Settings State: Profile
  const [newUsername, setNewUsername] = useState(user?.username || '');
  const [selectedAvatar, setSelectedAvatar] = useState(user?.avatar || `https://api.dicebear.com/7.x/bottts/svg?seed=${user?.username || 'user'}`);
  const [selectedExamTarget, setSelectedExamTarget] = useState(user?.targetExam || 'GATE');
  const [profileMsg, setProfileMsg] = useState('');
  const [profileError, setProfileError] = useState('');
  const [savingProfile, setSavingProfile] = useState(false);

  // Settings State: Target Exam
  const [examMsg, setExamMsg] = useState('');
  const [examError, setExamError] = useState('');
  const [savingExam, setSavingExam] = useState(false);

  const avatarPresets = [
    `https://api.dicebear.com/7.x/bottts/svg?seed=${user?.username || 'nikhil'}`,
    `https://api.dicebear.com/7.x/bottts/svg?seed=Aspirant26`,
    `https://api.dicebear.com/7.x/bottts/svg?seed=GATETopper`,
    `https://api.dicebear.com/7.x/bottts/svg?seed=Quantum`,
    `https://api.dicebear.com/7.x/bottts/svg?seed=Cyber`,
    `https://api.dicebear.com/7.x/bottts/svg?seed=Techie`
  ];

  const availableExamsList = [
    { id: 'GATE', name: 'GATE CS & IT', tag: '540 PYQs (2000–2026)', icon: Plane, color: 'text-sky-500' },
    { id: 'ISRO', name: 'ISRO Scientist / Engineer', tag: '380 Questions (ICRB)', icon: Rocket, color: 'text-amber-500' },
    { id: 'BARC', name: 'BARC Scientific Officer', tag: '320 Questions (OCES/DGFS)', icon: Atom, color: 'text-emerald-500' },
    { id: 'UGCNET', name: 'UGC NET Computer Science', tag: '450 Questions (Paper II)', icon: GraduationCap, color: 'text-purple-500' },
    { id: 'NIELIT', name: 'NIELIT Technical Officer', tag: '290 Questions (Scientist-B)', icon: Shield, color: 'text-blue-500' }
  ];

  const handleSaveExamTarget = async (e) => {
    e.preventDefault();
    setExamMsg('');
    setExamError('');
    setSavingExam(true);

    try {
      await updateTargetExam(selectedExamTarget);
      setExamMsg(`Target examination successfully updated to ${EXAMS_CONFIG[selectedExamTarget]?.name || selectedExamTarget}!`);
    } catch (err) {
      setExamError('Failed to update target examination.');
    } finally {
      setSavingExam(false);
    }
  };

  const handleSaveProfileSettings = async (e) => {
    e.preventDefault();
    setProfileMsg('');
    setProfileError('');
    setSavingProfile(true);

    try {
      const res = await api.updateProfileSettings({
        username: newUsername.trim(),
        avatar: selectedAvatar
      });

      if (res.success && res.user) {
        updateUser(res.user);
        setProfileMsg('Profile details & avatar updated successfully!');
      } else {
        setProfileError(res.error || 'Failed to update profile settings.');
      }
    } catch (err) {
      setProfileError('Connection error saving profile settings.');
    } finally {
      setSavingProfile(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 space-y-6 transition-colors">
      <div className="border-b border-slate-200 dark:border-neutral-800 pb-3">
        <h1 className="text-xl font-extrabold text-slate-900 dark:text-white">Account & Exam Settings</h1>
        <p className="text-xs text-slate-500 dark:text-neutral-400 mt-0.5">Manage your target competitive examination, username, and avatar.</p>
      </div>

      {/* Target Examination Setting */}
      <div className="bg-white dark:bg-[#262626] rounded-xl border border-slate-200 dark:border-neutral-800 p-6 shadow-sm">
        <div className="flex items-center space-x-2.5 pb-4 border-b border-slate-100 dark:border-neutral-700/80 mb-5">
          <Target className="w-5 h-5 text-amber-500" />
          <div>
            <h2 className="text-sm font-extrabold text-slate-900 dark:text-white">Target Examination</h2>
            <p className="text-xs text-slate-500 dark:text-neutral-400">Your problem streams, syllabus metrics, and All-India ranking adapt to this exam.</p>
          </div>
        </div>

        {examMsg && (
          <div className="mb-4 p-3 rounded-lg bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300 text-xs font-semibold">
            {examMsg}
          </div>
        )}
        {examError && (
          <div className="mb-4 p-3 rounded-lg bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 text-rose-800 dark:text-rose-300 text-xs font-semibold">
            {examError}
          </div>
        )}

        <form onSubmit={handleSaveExamTarget} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {availableExamsList.map((exam) => {
              const Icon = exam.icon;
              const isSelected = selectedExamTarget === exam.id;

              return (
                <div
                  key={exam.id}
                  onClick={() => setSelectedExamTarget(exam.id)}
                  className={`p-3.5 rounded-xl border-2 cursor-pointer transition-all flex items-center justify-between ${
                    isSelected
                      ? 'border-amber-500 bg-amber-500/10 shadow-sm'
                      : 'border-slate-200 dark:border-neutral-700 hover:border-slate-300 dark:hover:border-neutral-600'
                  }`}
                >
                  <div className="flex items-center space-x-2.5">
                    <Icon className={`w-4 h-4 ${exam.color}`} />
                    <div>
                      <h4 className="text-xs font-bold text-slate-900 dark:text-white">{exam.name}</h4>
                      <span className="text-[10px] text-slate-500 dark:text-neutral-400 font-mono">{exam.tag}</span>
                    </div>
                  </div>
                  <div className={`w-4 h-4 rounded-full border-2 flex items-center justify-center ${
                    isSelected ? 'border-amber-500 bg-amber-500 text-white' : 'border-slate-300 dark:border-neutral-600'
                  }`}>
                    {isSelected && <Check className="w-2.5 h-2.5 stroke-[3]" />}
                  </div>
                </div>
              );
            })}
          </div>

          <button
            type="submit"
            disabled={savingExam}
            className="px-5 py-2 rounded-lg bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold transition-colors disabled:opacity-50"
          >
            {savingExam ? 'Saving Target...' : `Set Target to ${EXAMS_CONFIG[selectedExamTarget]?.name || selectedExamTarget}`}
          </button>
        </form>
      </div>

      {/* Profile & Avatar Setting */}
      <div className="bg-white dark:bg-[#262626] rounded-xl border border-slate-200 dark:border-neutral-800 p-6 shadow-sm">
        <div className="flex items-center space-x-2.5 pb-4 border-b border-slate-100 dark:border-neutral-700/80 mb-5">
          <User className="w-5 h-5 text-indigo-500" />
          <div>
            <h2 className="text-sm font-extrabold text-slate-900 dark:text-white">Profile & Display Avatar</h2>
            <p className="text-xs text-slate-500 dark:text-neutral-400">Update your username and select an avatar representation.</p>
          </div>
        </div>

        {profileMsg && (
          <div className="mb-4 p-3 rounded-lg bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300 text-xs font-semibold">
            {profileMsg}
          </div>
        )}
        {profileError && (
          <div className="mb-4 p-3 rounded-lg bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 text-rose-800 dark:text-rose-300 text-xs font-semibold">
            {profileError}
          </div>
        )}

        <form onSubmit={handleSaveProfileSettings} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-neutral-300 mb-1">
              Username
            </label>
            <input
              type="text"
              required
              value={newUsername}
              onChange={(e) => setNewUsername(e.target.value)}
              className="w-full max-w-sm px-3 py-2 rounded-lg border border-slate-200 dark:border-neutral-700 bg-slate-50 dark:bg-neutral-800 text-xs text-slate-900 dark:text-white outline-none focus:border-amber-500"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-neutral-300 mb-2">
              Choose Preset Avatar:
            </label>
            <div className="grid grid-cols-6 gap-2 max-w-sm mb-2">
              {avatarPresets.map((av, i) => (
                <div
                  key={i}
                  onClick={() => setSelectedAvatar(av)}
                  className={`p-1 rounded-lg border-2 cursor-pointer transition-all ${
                    selectedAvatar === av ? 'border-amber-500 scale-105' : 'border-slate-200 dark:border-neutral-700'
                  }`}
                >
                  <img src={av} alt="Preset" className="w-full h-auto rounded" />
                </div>
              ))}
            </div>
          </div>

          <button
            type="submit"
            disabled={savingProfile}
            className="px-5 py-2 rounded-lg bg-slate-900 dark:bg-white text-white dark:text-neutral-900 text-xs font-bold transition-colors disabled:opacity-50"
          >
            {savingProfile ? 'Saving...' : 'Save Profile Details'}
          </button>
        </form>
      </div>
    </div>
  );
}
