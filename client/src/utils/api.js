const API_BASE = import.meta.env.VITE_API_URL || '/api';

const getHeaders = () => {
  const token = localStorage.getItem('gate_token');
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers['Authorization'] = `Bearer ${token}`;
  return headers;
};

export const api = {
  // Auth
  async login(identifier, password) {
    const res = await fetch(`${API_BASE}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ identifier, password })
    });
    return res.json();
  },

  async register(username, email, password) {
    const res = await fetch(`${API_BASE}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, email, password })
    });
    return res.json();
  },

  async forgotPassword(identifier, newPassword) {
    const res = await fetch(`${API_BASE}/auth/forgot-password`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ identifier, newPassword })
    });
    return res.json();
  },

  async getMe() {
    const res = await fetch(`${API_BASE}/auth/me`, { headers: getHeaders() });
    return res.json();
  },

  async getProfile(exam) {
    const url = exam ? `${API_BASE}/auth/profile?exam=${exam}` : `${API_BASE}/auth/profile`;
    const res = await fetch(url, { headers: getHeaders() });
    return res.json();
  },

  async updateTargetExam(targetExam) {
    const res = await fetch(`${API_BASE}/auth/target-exam`, {
      method: 'PUT',
      headers: getHeaders(),
      body: JSON.stringify({ targetExam })
    });
    return res.json();
  },

  // Settings
  async updateProfileSettings(payload) {
    const res = await fetch(`${API_BASE}/auth/settings/profile`, {
      method: 'PUT',
      headers: getHeaders(),
      body: JSON.stringify(payload)
    });
    return res.json();
  },

  async updatePasswordSettings(payload) {
    const res = await fetch(`${API_BASE}/auth/settings/password`, {
      method: 'PUT',
      headers: getHeaders(),
      body: JSON.stringify(payload)
    });
    return res.json();
  },

  // Bookmarks / Saved Questions
  async toggleBookmark(qId) {
    const res = await fetch(`${API_BASE}/auth/bookmark`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify({ qId })
    });
    return res.json();
  },

  async getBookmarks() {
    const res = await fetch(`${API_BASE}/auth/bookmarks`, { headers: getHeaders() });
    return res.json();
  },

  // Questions
  async getQuestions(params = {}) {
    const query = new URLSearchParams(params).toString();
    const res = await fetch(`${API_BASE}/questions?${query}`, { headers: getHeaders() });
    return res.json();
  },

  async getSubtopics(subject) {
    const url = subject && subject !== 'All' 
      ? `${API_BASE}/questions/subtopics?subject=${encodeURIComponent(subject)}` 
      : `${API_BASE}/questions/subtopics`;
    const res = await fetch(url, { headers: getHeaders() });
    return res.json();
  },

  async getQuestionStats() {
    const res = await fetch(`${API_BASE}/questions/stats`, { headers: getHeaders() });
    return res.json();
  },

  async getQuestionById(id) {
    const res = await fetch(`${API_BASE}/questions/${id}`, { headers: getHeaders() });
    return res.json();
  },

  // Check Practice Answer
  async checkAnswer(questionId, userAnswer) {
    const res = await fetch(`${API_BASE}/questions/${questionId}/check`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify({ userAnswer })
    });
    return res.json();
  },

  // Custom Test
  async generateTest(config) {
    const res = await fetch(`${API_BASE}/test/generate`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(config)
    });
    return res.json();
  },

  async submitTest(payload) {
    const res = await fetch(`${API_BASE}/test/submit`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(payload)
    });
    return res.json();
  },

  // History
  async getHistory(userId) {
    const query = userId ? `?userId=${userId}` : '';
    const res = await fetch(`${API_BASE}/history${query}`, { headers: getHeaders() });
    return res.json();
  },

  async getHistoryDetail(testId) {
    const res = await fetch(`${API_BASE}/history/${testId}`, { headers: getHeaders() });
    return res.json();
  },

  // Contests
  async getContests() {
    const res = await fetch(`${API_BASE}/contests`, { headers: getHeaders() });
    return res.json();
  },

  async createContest(payload) {
    const res = await fetch(`${API_BASE}/contests/create`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(payload)
    });
    return res.json();
  },

  async registerContest(contestId) {
    const res = await fetch(`${API_BASE}/contests/${contestId}/register`, {
      method: 'POST',
      headers: getHeaders()
    });
    return res.json();
  },

  async startContest(contestId) {
    const res = await fetch(`${API_BASE}/contests/${contestId}/start`, {
      headers: getHeaders()
    });
    return res.json();
  },

  async submitContest(contestId, payload) {
    const res = await fetch(`${API_BASE}/contests/${contestId}/submit`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(payload)
    });
    return res.json();
  },

  async getContestLeaderboard(contestId) {
    const res = await fetch(`${API_BASE}/contests/${contestId}/leaderboard`, {
      headers: getHeaders()
    });
    return res.json();
  }
};
