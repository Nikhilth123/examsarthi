import React, { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation, useNavigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import HomePage from './pages/HomePage';
import ProblemsPage from './pages/ProblemsPage';
import ProblemWorkspacePage from './pages/ProblemWorkspacePage';
import TestSetupPage from './pages/TestSetupPage';
import TestInterfacePage from './pages/TestInterfacePage';
import TestAnalysisPage from './pages/TestAnalysisPage';
import HistoryPage from './pages/HistoryPage';
import ProfilePage from './pages/ProfilePage';
import SettingsPage from './pages/SettingsPage';
import ContestsPage from './pages/ContestsPage';
import CreateContestPage from './pages/CreateContestPage';
import AuthModal from './components/AuthModal';
import ExamOnboardingModal from './components/ExamOnboardingModal';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';

function AppContent() {
  const { user } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const [activeTestData, setActiveTestData] = useState(() => {
    try {
      const saved = sessionStorage.getItem('rf_active_test');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [currentTestResult, setCurrentTestResult] = useState(() => {
    try {
      const saved = sessionStorage.getItem('rf_current_result');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [isOnboardingOpen, setIsOnboardingOpen] = useState(false);

  // Trigger Onboarding Modal if user is logged in but hasn't explicitly selected an exam
  useEffect(() => {
    if (user && !user.hasSelectedExam) {
      setIsOnboardingOpen(true);
    }
  }, [user]);

  // Switch to Test Interface
  const handleStartTest = (testData) => {
    setActiveTestData(testData);
    try {
      sessionStorage.setItem('rf_active_test', JSON.stringify(testData));
    } catch (e) {}
    navigate('/mock/active');
  };

  // Complete Test & View Analysis
  const handleCompleteTest = (result) => {
    setCurrentTestResult(result);
    try {
      sessionStorage.setItem('rf_current_result', JSON.stringify(result));
      sessionStorage.removeItem('rf_active_test');
    } catch (e) {}
    setActiveTestData(null);
    navigate('/mock/analysis');
  };

  // Select historical test to view its full analysis
  const handleSelectHistoryTest = (fullTestResult) => {
    setCurrentTestResult(fullTestResult);
    try {
      sessionStorage.setItem('rf_current_result', JSON.stringify(fullTestResult));
    } catch (e) {}
    navigate('/mock/analysis');
  };

  // Check if current screen is the distraction-free exam simulation
  const isExamScreen = location.pathname.startsWith('/mock/active');

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#1a1a1a] flex flex-col text-slate-900 dark:text-neutral-100 antialiased font-sans transition-colors duration-200">
      {/* Hide navbar only during active test interface for distraction-free exam conditions */}
      {!isExamScreen && (
        <Navbar
          onOpenAuth={() => setIsAuthOpen(true)}
          onOpenExamOnboarding={() => setIsOnboardingOpen(true)}
        />
      )}

      <main className="flex-1">
        <Routes>
          <Route 
            path="/" 
            element={
              <HomePage 
                onOpenAuth={() => setIsAuthOpen(true)} 
                onOpenExamOnboarding={() => setIsOnboardingOpen(true)} 
              />
            } 
          />
          <Route 
            path="/problems" 
            element={
              <ProblemsPage 
                onOpenExamOnboarding={() => setIsOnboardingOpen(true)} 
              />
            } 
          />
          <Route path="/problems/:id" element={<ProblemWorkspacePage />} />
          <Route 
            path="/contest" 
            element={
              <ContestsPage 
                onStartContestExam={handleStartTest} 
                onCreateContestClick={() => navigate('/contest/create')} 
              />
            } 
          />
          <Route 
            path="/contest/create" 
            element={
              <CreateContestPage 
                onBack={() => navigate('/contest')} 
                onContestCreated={() => navigate('/contest')} 
              />
            } 
          />
          <Route 
            path="/mock" 
            element={<TestSetupPage onStartTest={handleStartTest} />} 
          />
          <Route 
            path="/mock/active" 
            element={
              activeTestData ? (
                <TestInterfacePage 
                  testData={activeTestData} 
                  onCompleteTest={handleCompleteTest} 
                />
              ) : (
                <Navigate to="/mock" replace />
              )
            } 
          />
          <Route 
            path="/mock/analysis" 
            element={
              <TestAnalysisPage 
                testResult={currentTestResult} 
                onBackToDashboard={() => navigate('/')} 
                onRetakeTest={() => navigate('/mock')} 
              />
            } 
          />
          <Route 
            path="/history" 
            element={
              <HistoryPage 
                onSelectTestForAnalysis={handleSelectHistoryTest} 
                onStartNewTest={() => navigate('/mock')} 
              />
            } 
          />
          <Route 
            path="/profile" 
            element={
              <ProfilePage 
                onNavigateTab={(tab) => navigate(tab.startsWith('/') ? tab : `/${tab}`)} 
                onOpenExamOnboarding={() => setIsOnboardingOpen(true)} 
              />
            } 
          />
          <Route path="/settings" element={<SettingsPage />} />
          <Route path="/practice" element={<Navigate to="/problems" replace />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>

      {/* LeetCode-Style Minimal Footer */}
      {!isExamScreen && (
        <footer className="bg-white dark:bg-[#1a1a1a] border-t border-slate-200 dark:border-neutral-800 py-6 text-center text-xs text-slate-500 dark:text-neutral-400 transition-colors">
          <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2">
            <p className="font-semibold text-slate-700 dark:text-neutral-300">
              ExamSarthi • National Engineering & Technical Competitive Examination Platform
            </p>
            <p className="font-mono text-[11px] text-slate-400 dark:text-neutral-500">
              GATE • ISRO • BARC • UGC NET • NIELIT
            </p>
          </div>
        </footer>
      )}

      {/* Authentication Modal */}
      <AuthModal isOpen={isAuthOpen} onClose={() => setIsAuthOpen(false)} />

      {/* Target Exam Onboarding Modal */}
      <ExamOnboardingModal
        isOpen={isOnboardingOpen}
        onClose={() => setIsOnboardingOpen(false)}
        onExamSelected={() => setIsOnboardingOpen(false)}
      />
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <BrowserRouter>
          <AppContent />
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  );
}
