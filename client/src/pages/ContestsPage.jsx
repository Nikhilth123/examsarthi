import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Trophy, Clock, Users, Calendar, ArrowRight, ShieldCheck, Plus, 
  CheckCircle2, AlertCircle, Play, Eye, Flame, Search, Sparkles, Medal, Award, X
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { api } from '../utils/api';

export default function ContestsPage({ onStartContestExam, onCreateContestClick }) {
  const navigate = useNavigate();
  const handleCreateClick = onCreateContestClick || (() => navigate('/contest/create'));
  const { user } = useAuth();
  const [contests, setContests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterTab, setFilterTab] = useState('all'); // 'all' | 'upcoming' | 'live' | 'ended'
  const [selectedLeaderboard, setSelectedLeaderboard] = useState(null);
  const [leaderboardLoading, setLeaderboardLoading] = useState(false);
  const [registeringId, setRegisteringId] = useState(null);

  const isAdmin = user?.role === 'admin' || user?.username === 'nikhilth121';

  useEffect(() => {
    loadContests();
  }, []);

  const loadContests = async () => {
    try {
      setLoading(true);
      const res = await api.getContests();
      if (Array.isArray(res)) {
        setContests(res);
      }
    } catch (err) {
      console.error('Error loading contests:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (contestId) => {
    if (!user) {
      alert('Please log in to register for contests.');
      return;
    }
    setRegisteringId(contestId);
    try {
      const res = await api.registerContest(contestId);
      if (res.success) {
        alert(res.message || 'Successfully registered for this contest!');
        await loadContests();
      } else {
        alert(res.error || 'Failed to register.');
      }
    } catch (e) {
      alert('Failed to register. Please check your connection.');
    } finally {
      setRegisteringId(null);
    }
  };

  const handleEnterContest = async (contestId) => {
    if (!user) {
      alert('Please log in to participate in the contest.');
      return;
    }
    try {
      const contestExam = await api.startContest(contestId);
      if (contestExam && !contestExam.error) {
        onStartContestExam(contestExam);
      } else {
        alert(contestExam.error || 'Cannot enter contest at this moment.');
      }
    } catch (e) {
      alert('Error initiating contest session.');
    }
  };

  const handleOpenLeaderboard = async (contestId) => {
    setLeaderboardLoading(true);
    try {
      const res = await api.getContestLeaderboard(contestId);
      setSelectedLeaderboard(res);
    } catch (e) {
      console.error('Error fetching leaderboard:', e);
    } finally {
      setLeaderboardLoading(false);
    }
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return '';
    return new Date(dateStr).toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const filteredContests = contests.filter((c) => {
    if (filterTab === 'all') return true;
    return c.status === filterTab;
  });

  const upcomingCount = contests.filter(c => c.status === 'upcoming').length;
  const liveCount = contests.filter(c => c.status === 'live').length;
  const endedCount = contests.filter(c => c.status === 'ended').length;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 transition-colors">
      {/* Contest Banner Header (LeetCode Styled) */}
      <div className="bg-white dark:bg-[#262626] rounded-2xl p-6 sm:p-8 shadow-sm border border-slate-200 dark:border-neutral-800 mb-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div>
          <div className="inline-flex items-center space-x-2 px-2.5 py-0.5 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-500 text-xs font-bold mb-2.5">
            <Trophy className="w-3.5 h-3.5 text-amber-500" />
            <span>Competitive Contests • LeetCode / Codeforces Style</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            ExamSarthi National Contests
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-neutral-400 mt-1.5 max-w-2xl leading-relaxed">
            Register for upcoming competitive contests across GATE, ISRO, BARC, and national technical exams. Compete live for real-time all-India ranks or take past contests in <strong className="text-slate-800 dark:text-neutral-200">Virtual Mode</strong> anytime!
          </p>
        </div>

        {/* Admin Button to Navigate to Create Contest Page */}
        {isAdmin && (
          <button
            onClick={handleCreateClick}
            className="flex items-center space-x-2 px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-bold text-xs shadow-sm transition-all hover:scale-[1.02] shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>Create Contest (Admin)</span>
          </button>
        )}
      </div>

      {/* Filter Tabs (Matching Problems Page Subject Pills) */}
      <div className="flex items-center space-x-2 mb-6 overflow-x-auto pb-1 text-xs">
        <button
          onClick={() => setFilterTab('all')}
          className={`px-4 py-2 rounded-full font-bold whitespace-nowrap transition-colors ${
            filterTab === 'all'
              ? 'bg-slate-900 dark:bg-white text-white dark:text-neutral-900 shadow-sm'
              : 'bg-slate-100 dark:bg-neutral-800 text-slate-600 dark:text-neutral-400 hover:bg-slate-200 dark:hover:bg-neutral-700'
          }`}
        >
          All Contests ({contests.length})
        </button>

        <button
          onClick={() => setFilterTab('upcoming')}
          className={`px-4 py-2 rounded-full font-bold whitespace-nowrap transition-colors flex items-center space-x-1.5 ${
            filterTab === 'upcoming'
              ? 'bg-slate-900 dark:bg-white text-white dark:text-neutral-900 shadow-sm'
              : 'bg-slate-100 dark:bg-neutral-800 text-slate-600 dark:text-neutral-400 hover:bg-slate-200 dark:hover:bg-neutral-700'
          }`}
        >
          <span>Upcoming Contests</span>
          <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-sky-500/20 text-sky-400">
            {upcomingCount}
          </span>
        </button>

        <button
          onClick={() => setFilterTab('live')}
          className={`px-4 py-2 rounded-full font-bold whitespace-nowrap transition-colors flex items-center space-x-1.5 ${
            filterTab === 'live'
              ? 'bg-slate-900 dark:bg-white text-white dark:text-neutral-900 shadow-sm'
              : 'bg-slate-100 dark:bg-neutral-800 text-slate-600 dark:text-neutral-400 hover:bg-slate-200 dark:hover:bg-neutral-700'
          }`}
        >
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          <span>Live Ongoing</span>
          <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-emerald-500/20 text-emerald-400">
            {liveCount}
          </span>
        </button>

        <button
          onClick={() => setFilterTab('ended')}
          className={`px-4 py-2 rounded-full font-bold whitespace-nowrap transition-colors flex items-center space-x-1.5 ${
            filterTab === 'ended'
              ? 'bg-slate-900 dark:bg-white text-white dark:text-neutral-900 shadow-sm'
              : 'bg-slate-100 dark:bg-neutral-800 text-slate-600 dark:text-neutral-400 hover:bg-slate-200 dark:hover:bg-neutral-700'
          }`}
        >
          <span>Past / Virtual Ready</span>
          <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-neutral-700 text-neutral-300">
            {endedCount}
          </span>
        </button>
      </div>

      {/* Contests List */}
      {loading ? (
        <div className="py-24 text-center">
          <div className="w-8 h-8 border-2 border-amber-500 border-t-transparent rounded-full animate-spin mx-auto mb-3"></div>
          <p className="text-xs text-slate-500 dark:text-neutral-400 font-mono">Loading competitive contests...</p>
        </div>
      ) : filteredContests.length === 0 ? (
        <div className="bg-white dark:bg-[#262626] rounded-2xl border border-slate-200 dark:border-neutral-800 p-12 text-center max-w-lg mx-auto shadow-sm">
          <Trophy className="w-10 h-10 text-slate-400 dark:text-neutral-600 mx-auto mb-3" />
          <h3 className="text-base font-bold text-slate-800 dark:text-neutral-200">No Contests in this Category</h3>
          <p className="text-xs text-slate-500 dark:text-neutral-400 mt-1 mb-4">
            {isAdmin ? 'Click "Create Contest" to publish a new competitive contest!' : 'Check back soon for upcoming contests!'}
          </p>
          {isAdmin && (
            <button
              onClick={handleCreateClick}
              className="px-4 py-2 rounded-xl bg-amber-500 text-white text-xs font-bold hover:bg-amber-600 transition-colors"
            >
              Create Contest Now
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          {filteredContests.map((c) => {
            const isLive = c.status === 'live';
            const isUpcoming = c.status === 'upcoming';
            const isEnded = c.status === 'ended';
            const currentUserId = user?._id || user?.id;
            const isRegistered = currentUserId && Array.isArray(c.registeredUserIds) && c.registeredUserIds.includes(String(currentUserId));

            const diffColor = 
              c.difficulty === 'Hard' ? 'text-lc-hard bg-rose-500/10 border-rose-500/20' :
              c.difficulty === 'Medium' ? 'text-lc-medium bg-amber-500/10 border-amber-500/20' :
              'text-lc-easy bg-emerald-500/10 border-emerald-500/20';

            return (
              <div
                key={c.id}
                className={`bg-white dark:bg-[#262626] rounded-2xl border p-5 sm:p-6 shadow-sm transition-all flex flex-col md:flex-row items-start md:items-center justify-between gap-5 ${
                  isLive
                    ? 'border-emerald-500/60 ring-1 ring-emerald-500/30'
                    : 'border-slate-200 dark:border-neutral-800 hover:border-neutral-700'
                }`}
              >
                {/* Left Metadata */}
                <div className="space-y-2 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded border ${
                        isLive
                          ? 'bg-emerald-500 text-white border-emerald-400 animate-pulse'
                          : isUpcoming
                          ? 'bg-sky-500/10 text-sky-400 border-sky-500/20'
                          : 'bg-neutral-800 text-neutral-400 border-neutral-700'
                      }`}
                    >
                      {isLive ? '● LIVE CONTEST' : isUpcoming ? 'UPCOMING CONTEST' : 'PAST (VIRTUAL READY)'}
                    </span>

                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded border ${diffColor}`}>
                      {c.difficulty}
                    </span>

                    <span className="text-xs font-mono text-slate-500 dark:text-neutral-400">
                      {c.questionCount} Questions • {c.totalMarks} Marks
                    </span>

                    {isRegistered && (
                      <span className="text-[10px] font-extrabold px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 flex items-center space-x-1">
                        <CheckCircle2 className="w-3 h-3" />
                        <span>Registered</span>
                      </span>
                    )}
                  </div>

                  <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                    {c.title}
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-neutral-400 max-w-2xl leading-relaxed">
                    {c.description}
                  </p>

                  <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500 dark:text-neutral-400 font-mono pt-0.5">
                    <span className="flex items-center space-x-1">
                      <Calendar className="w-3.5 h-3.5 text-amber-500" />
                      <span>Starts: {formatDate(c.startTime)}</span>
                    </span>
                    <span>•</span>
                    <span className="flex items-center space-x-1">
                      <Clock className="w-3.5 h-3.5 text-amber-500" />
                      <span>{c.durationMinutes} mins</span>
                    </span>
                    <span>•</span>
                    <span className="flex items-center space-x-1">
                      <Users className="w-3.5 h-3.5 text-amber-500" />
                      <span>{c.registeredCount || 0} Reg • {c.participantCount || 0} Part</span>
                    </span>
                  </div>
                </div>

                {/* Right Action Buttons */}
                <div className="flex flex-col sm:flex-row md:flex-col lg:flex-row items-center gap-2.5 w-full md:w-auto shrink-0">
                  {/* Leaderboard button */}
                  <button
                    onClick={() => handleOpenLeaderboard(c.id)}
                    className="w-full sm:w-auto px-4 py-2 rounded-xl border border-slate-200 dark:border-neutral-700 hover:bg-slate-100 dark:hover:bg-neutral-800 text-xs font-bold text-slate-700 dark:text-neutral-300 transition-colors flex items-center justify-center space-x-1.5"
                  >
                    <Trophy className="w-3.5 h-3.5 text-amber-500" />
                    <span>Leaderboard</span>
                  </button>

                  {/* Participate / Register Action */}
                  {isLive ? (
                    <button
                      onClick={() => handleEnterContest(c.id)}
                      className="w-full sm:w-auto px-5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white font-extrabold text-xs shadow transition-all flex items-center justify-center space-x-1.5"
                    >
                      <Play className="w-3.5 h-3.5 fill-current" />
                      <span>ENTER LIVE CONTEST</span>
                    </button>
                  ) : isUpcoming ? (
                    isRegistered ? (
                      <button
                        disabled
                        className="w-full sm:w-auto px-5 py-2 rounded-xl bg-emerald-500/10 text-emerald-400 font-extrabold text-xs border border-emerald-500/20 flex items-center justify-center space-x-1.5 cursor-default"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Registered</span>
                      </button>
                    ) : (
                      <button
                        onClick={() => handleRegister(c.id)}
                        disabled={registeringId === c.id}
                        className="w-full sm:w-auto px-5 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-bold text-xs shadow transition-all flex items-center justify-center space-x-1.5 disabled:opacity-50"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>{registeringId === c.id ? 'Registering...' : 'Register for Contest'}</span>
                      </button>
                    )
                  ) : (
                    <button
                      onClick={() => handleEnterContest(c.id)}
                      className="w-full sm:w-auto px-5 py-2 rounded-xl bg-neutral-800 hover:bg-neutral-700 border border-neutral-700 text-amber-400 font-bold text-xs transition-all flex items-center justify-center space-x-1.5"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>Virtual Mode</span>
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Leaderboard Modal (LeetCode Style) */}
      {selectedLeaderboard && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4 animate-in fade-in">
          <div className="bg-white dark:bg-[#262626] rounded-2xl border border-slate-200 dark:border-neutral-800 max-w-3xl w-full p-6 sm:p-7 shadow-2xl max-h-[85vh] flex flex-col">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-neutral-800 mb-4">
              <div>
                <span className="text-xs font-bold uppercase text-amber-500 flex items-center space-x-1">
                  <Trophy className="w-3.5 h-3.5" />
                  <span>Real-Time Contest Standings</span>
                </span>
                <h3 className="text-lg font-extrabold text-slate-900 dark:text-white mt-0.5">
                  {selectedLeaderboard.title}
                </h3>
              </div>
              <button
                onClick={() => setSelectedLeaderboard(null)}
                className="p-1.5 rounded-lg bg-slate-100 dark:bg-neutral-800 text-slate-600 dark:text-neutral-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="overflow-y-auto flex-1 font-mono text-xs">
              {!selectedLeaderboard.leaderboard || selectedLeaderboard.leaderboard.length === 0 ? (
                <p className="text-center text-xs text-slate-500 dark:text-neutral-400 py-12">No submissions recorded yet for this contest.</p>
              ) : (
                <table className="w-full text-left font-medium">
                  <thead>
                    <tr className="border-b border-slate-100 dark:border-neutral-800 text-[11px] text-slate-400 uppercase">
                      <th className="py-2.5 px-3">Rank</th>
                      <th className="py-2.5 px-3">User</th>
                      <th className="py-2.5 px-3">Score</th>
                      <th className="py-2.5 px-3">Accuracy</th>
                      <th className="py-2.5 px-3">Time</th>
                      <th className="py-2.5 px-3">Type</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-neutral-800">
                    {selectedLeaderboard.leaderboard.map((item, idx) => {
                      const isCurrentUser = user && (item.userId === (user._id || user.id) || item.username === user.username);
                      const mins = item.timeSpentSeconds ? Math.floor(item.timeSpentSeconds / 60) : 0;
                      const secs = item.timeSpentSeconds ? item.timeSpentSeconds % 60 : 0;

                      return (
                        <tr key={idx} className={`hover:bg-slate-50 dark:hover:bg-neutral-800/50 ${isCurrentUser ? 'bg-amber-500/10' : ''}`}>
                          <td className="py-2.5 px-3 font-bold">
                            {item.rank === 1 ? (
                              <span className="text-amber-400 font-bold">🥇 #1</span>
                            ) : item.rank === 2 ? (
                              <span className="text-slate-300 font-bold">🥈 #2</span>
                            ) : item.rank === 3 ? (
                              <span className="text-amber-600 font-bold">🥉 #3</span>
                            ) : (
                              <span>#{item.rank}</span>
                            )}
                          </td>
                          <td className="py-2.5 px-3 font-bold text-slate-900 dark:text-white">
                            {item.username}
                            {isCurrentUser && (
                              <span className="ml-2 px-1.5 py-0.2 rounded text-[10px] bg-amber-500/20 text-amber-400">
                                You
                              </span>
                            )}
                          </td>
                          <td className="py-2.5 px-3 text-emerald-500 font-bold">
                            {item.score} <span className="text-slate-500 font-normal">/ {item.maxScore || selectedLeaderboard.totalMarks || 20}</span>
                          </td>
                          <td className="py-2.5 px-3">
                            {item.accuracy}%
                          </td>
                          <td className="py-2.5 px-3 text-slate-400">
                            {mins}m {secs}s
                          </td>
                          <td className="py-2.5 px-3">
                            {item.isVirtual ? (
                              <span className="text-[10px] px-2 py-0.5 rounded bg-neutral-800 text-neutral-300 border border-neutral-700">
                                Virtual
                              </span>
                            ) : (
                              <span className="text-[10px] px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                                Live
                              </span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
