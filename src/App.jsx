import React, { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { MotionConfig, motion, useReducedMotion } from 'motion/react';
import { DEFAULT_MOTION_TRANSITION, EASE_SILKY, DURATION } from './lib/motion';
import Layout from './components/Layout';
import Dashboard from './components/Dashboard';
import RoasterView from './components/RoasterView';
import EnhancerView from './components/EnhancerView';
import ATSMatcherView from './components/ATSMatcherView';
import ProofAuditorPage from './pages/ProofAuditorPage';
import VersionComparePage from './pages/VersionComparePage';
import InterviewBriefPage from './pages/InterviewBriefPage';
import SharedReportPage from './pages/SharedReportPage';
import AnalyticsHistoryPage from './pages/AnalyticsHistoryPage';
import RoasterHistory from './components/history/RoasterHistory';
import EnhancerHistory from './components/history/EnhancerHistory';
import ATSMatchHistory from './components/history/ATSMatchHistory';
import RoastResultDetail from './components/history/RoastResultDetail';
import ATSEvalResultDetail from './components/history/ATSEvalResultDetail';
import EnhancementResultDetail from './components/history/EnhancementResultDetail';
import Login from './components/Login';
import Signup from './components/Signup';
import ResumeBuilder from './components/ResumeBuilder';
import MyResumes from './components/MyResumes.jsx';
import Upgrade from './components/Upgrade';
import Contact from './pages/Contact';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider } from './components/theme/PaperThemeTransition';
import { PipelineLoader } from './components/ui/GraphCvLoaders';

function ScrollToTop() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (hash) return;
    window.scrollTo(0, 0);
  }, [pathname, hash]);
  return null;
}

function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) {
    return (
      <div className="py-20 flex items-center justify-center">
        <PipelineLoader compact statusText="verifying session..." />
      </div>
    );
  }
  if (!user) return <Navigate to="/login" replace />;
  return children;
}

function AppContent() {
  const location = useLocation();
  const shouldReduceMotion = useReducedMotion();

  return (
    <Layout>
      <ScrollToTop />
      <motion.div
        key={location.pathname}
        initial={shouldReduceMotion ? false : { opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: DURATION.surface, ease: EASE_SILKY }}
      >
        <Routes location={location}>
          <Route path="/" element={<Dashboard />} />
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/share/:token" element={<SharedReportPage />} />

          <Route
            path="/evaluate"
            element={
              <ProtectedRoute>
                <ATSMatcherView />
              </ProtectedRoute>
            }
          />
          <Route
            path="/ats-match"
            element={
              <ProtectedRoute>
                <ATSMatcherView />
              </ProtectedRoute>
            }
          />
          <Route
            path="/enhance"
            element={
              <ProtectedRoute>
                <EnhancerView />
              </ProtectedRoute>
            }
          />
          <Route
            path="/enhancer"
            element={
              <ProtectedRoute>
                <EnhancerView />
              </ProtectedRoute>
            }
          />
          <Route
            path="/roast"
            element={
              <ProtectedRoute>
                <RoasterView />
              </ProtectedRoute>
            }
          />
          <Route
            path="/roaster"
            element={
              <ProtectedRoute>
                <RoasterView />
              </ProtectedRoute>
            }
          />
          <Route
            path="/audit-proof"
            element={
              <ProtectedRoute>
                <ProofAuditorPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/compare"
            element={
              <ProtectedRoute>
                <VersionComparePage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/interview-brief"
            element={
              <ProtectedRoute>
                <InterviewBriefPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <AnalyticsHistoryPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/history"
            element={
              <ProtectedRoute>
                <AnalyticsHistoryPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/resume-builder"
            element={
              <ProtectedRoute>
                <ResumeBuilder />
              </ProtectedRoute>
            }
          />
          <Route
            path="/my-resumes"
            element={
              <ProtectedRoute>
                <MyResumes />
              </ProtectedRoute>
            }
          />
          <Route
            path="/upgrade"
            element={
              <ProtectedRoute>
                <Upgrade />
              </ProtectedRoute>
            }
          />

          <Route
            path="/roaster-history"
            element={
              <ProtectedRoute>
                <RoasterHistory />
              </ProtectedRoute>
            }
          />
          <Route
            path="/enhancer-history"
            element={
              <ProtectedRoute>
                <EnhancerHistory />
              </ProtectedRoute>
            }
          />
          <Route
            path="/ats-match-history"
            element={
              <ProtectedRoute>
                <ATSMatchHistory />
              </ProtectedRoute>
            }
          />

          <Route
            path="/roast-result-detail"
            element={
              <ProtectedRoute>
                <RoastResultDetail />
              </ProtectedRoute>
            }
          />
          <Route
            path="/atseval-result-detail"
            element={
              <ProtectedRoute>
                <ATSEvalResultDetail />
              </ProtectedRoute>
            }
          />
          <Route
            path="/enhancement-result-detail"
            element={
              <ProtectedRoute>
                <EnhancementResultDetail />
              </ProtectedRoute>
            }
          />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </motion.div>
    </Layout>
  );
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user" transition={DEFAULT_MOTION_TRANSITION}>
      <ThemeProvider>
        <AuthProvider>
          <BrowserRouter>
            <AppContent />
          </BrowserRouter>
        </AuthProvider>
      </ThemeProvider>
    </MotionConfig>
  );
}
