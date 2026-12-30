import React, { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import { AuthProvider, useAuth } from './context/AuthContext';
import { JobQueueProvider, useJobQueue } from './context/JobQueueContext';
import { ToastProvider } from './components/ui/ToastProvider';
import AppLayout from './components/layout/AppLayout';
import LandingPage from './pages/LandingPage';
import ContactPage from './pages/ContactPage';
import LoginPage from './pages/LoginPage';
import SignupPage from './pages/SignupPage';
import ProfilePage from './pages/ProfilePage';
import AtsEvaluatorPage from './pages/AtsEvaluatorPage';
import EnhancerPage from './pages/EnhancerPage';
import LatexEditorPage from './pages/LatexEditorPage';
import RoasterPage from './pages/RoasterPage';
import HistoryPage from './pages/HistoryPage';
import OpenSourcePage from './pages/OpenSourcePage';

function AuthExpiryNavigator() {
  const navigate = useNavigate();

  useEffect(() => {
    const handleExpiry = () => {
      navigate('/login', { replace: true });
    };
    window.addEventListener('graphcv:auth-expired', handleExpiry);
    return () => window.removeEventListener('graphcv:auth-expired', handleExpiry);
  }, [navigate]);

  return null;
}

function RouteJobSync() {
  const { user } = useAuth();
  const { syncActiveJobs } = useJobQueue();
  const { pathname } = useLocation();

  useEffect(() => {
    if (!user) return;
    syncActiveJobs();
  }, [user, pathname, syncActiveJobs]);

  return null;
}

function AuthLoadingShell() {
  return (
    <div className="min-h-screen bg-[#0A0D0C] obsidian-ambient flex flex-col">
      <div className="h-16 border-b border-white/[0.07]">
        <div className="max-w-[1280px] h-full mx-auto sm:border-x sm:border-white/[0.07] px-4 sm:px-6 flex items-center justify-between">
          <div className="skeleton-block h-5 w-28 rounded-md" />
          <div className="hidden md:flex items-center gap-3">
            <div className="skeleton-block h-4 w-16 rounded-md" />
            <div className="skeleton-block h-4 w-16 rounded-md" />
            <div className="skeleton-block h-4 w-16 rounded-md" />
          </div>
          <div className="skeleton-block h-8 w-24 rounded-lg" />
        </div>
      </div>
      <div className="max-w-[1280px] w-full flex-1 mx-auto sm:border-x sm:border-white/[0.07] flex flex-col">
        <div className="border-b border-white/[0.07] px-4 sm:px-6 lg:px-8 py-8 flex flex-col gap-3">
          <div className="skeleton-block h-3 w-28 rounded-md" />
          <div className="skeleton-block h-8 w-64 rounded-lg" />
          <div className="skeleton-block h-4 w-96 max-w-full rounded-md" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-px bg-white/[0.07] border-b border-white/[0.07]">
          <div className="bg-[#0A0D0C] p-6"><div className="skeleton-block h-32 rounded-xl" /></div>
          <div className="bg-[#0A0D0C] p-6"><div className="skeleton-block h-32 rounded-xl" /></div>
        </div>
      </div>
    </div>
  );
}

function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();
  const location = useLocation();
  if (loading) return <AuthLoadingShell />;
  if (!user) return <Navigate to="/login" state={{ from: location }} replace />;
  return children;
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <ToastProvider>
        <AuthProvider>
          <JobQueueProvider>
            <BrowserRouter>
              <AuthExpiryNavigator />
              <RouteJobSync />
              <Routes>
                <Route path="/" element={<LandingPage />} />
                <Route path="/contact" element={<ContactPage />} />
                <Route path="/login" element={<LoginPage />} />
                <Route path="/signup" element={<SignupPage />} />
                <Route path="/register" element={<SignupPage />} />

                <Route
                  element={
                    <ProtectedRoute>
                      <AppLayout />
                    </ProtectedRoute>
                  }
                >
                  <Route path="/profile" element={<ProfilePage />} />
                  <Route path="/evaluate" element={<AtsEvaluatorPage />} />
                  <Route path="/enhance" element={<EnhancerPage />} />
                  <Route path="/latex" element={<LatexEditorPage />} />
                  <Route path="/roast" element={<RoasterPage />} />
                  <Route path="/history" element={<HistoryPage />} />
                  <Route path="/open-source" element={<OpenSourcePage />} />
                </Route>

                <Route path="/ats-match" element={<Navigate to="/evaluate" replace />} />
                <Route path="/enhancer" element={<Navigate to="/enhance" replace />} />
                <Route path="/roaster" element={<Navigate to="/roast" replace />} />
                <Route path="/resume-builder" element={<Navigate to="/latex" replace />} />
                <Route path="/dashboard" element={<Navigate to="/history" replace />} />
                <Route path="/my-resumes" element={<Navigate to="/profile" replace />} />
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </BrowserRouter>
          </JobQueueProvider>
        </AuthProvider>
      </ToastProvider>
    </MotionConfig>
  );
}
