/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import { HumanMapProvider, useHumanMap } from './context/HumanMapContext';
import { AppShell } from './components/layout/AppShell';
import { HumanMapAiAssistant } from './components/ai/HumanMapAiAssistant';
import { ProtectedRoute } from './components/auth/ProtectedRoute';
import { ErrorBoundary } from './components/common/ErrorBoundary';
import { HomePage } from './pages/HomePage';
import { HumanMapPage } from './pages/HumanMapPage';
import { ComparisonPage } from './pages/ComparisonPage';
import { OrganDetailPage } from './pages/OrganDetailPage';
import { SystemsPage } from './pages/SystemsPage';
import { SpecialtiesPage } from './pages/SpecialtiesPage';
import { HealthyHabitsPage } from './pages/HealthyHabitsPage';
import { AcademyPage } from './pages/AcademyPage';
import { VideoLibraryPage } from './pages/VideoLibraryPage';
import { AboutPage } from './pages/AboutPage';
import { AdminPage } from './pages/AdminPage';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { VerifyEmailPage } from './pages/VerifyEmailPage';
import { ForgotPasswordPage } from './pages/ForgotPasswordPage';
import { ResetPasswordPage } from './pages/ResetPasswordPage';
import { AccountPage } from './pages/AccountPage';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [pathname]);
  return null;
}

function RecoveryRedirectListener() {
  const { supabaseAuthEvent } = useHumanMap();
  const { pathname } = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    if (supabaseAuthEvent === 'PASSWORD_RECOVERY' && pathname !== '/reset-password') {
      navigate('/reset-password', { replace: true });
    }
  }, [supabaseAuthEvent, pathname, navigate]);

  return null;
}

export default function App() {
  return (
    <BrowserRouter>
      <ScrollToTop />
      <HumanMapProvider>
        <RecoveryRedirectListener />
        <AppShell>
          <ErrorBoundary>
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/human-map" element={<HumanMapPage />} />
              <Route path="/comparison" element={<ComparisonPage />} />
              <Route path="/organs" element={<OrganDetailPage />} />
              <Route path="/organs/:slug" element={<OrganDetailPage />} />
              <Route path="/systems" element={<SystemsPage />} />
              <Route path="/systems/:slug" element={<SystemsPage />} />
              <Route path="/specialties" element={<SpecialtiesPage />} />
              <Route path="/specialties/:slug" element={<SpecialtiesPage />} />
              <Route path="/healthy-habits" element={<HealthyHabitsPage />} />
              <Route path="/academy" element={<AcademyPage />} />
              <Route path="/videos" element={<VideoLibraryPage />} />
              <Route path="/about" element={<AboutPage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
              <Route path="/verify-email" element={<VerifyEmailPage />} />
              <Route path="/forgot-password" element={<ForgotPasswordPage />} />
              <Route path="/reset-password" element={<ResetPasswordPage />} />
              <Route
                path="/account/*"
                element={
                  <ProtectedRoute>
                    <AccountPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin"
                element={
                  <ProtectedRoute>
                    <AdminPage />
                  </ProtectedRoute>
                }
              />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </ErrorBoundary>
        </AppShell>
        <HumanMapAiAssistant />
      </HumanMapProvider>
    </BrowserRouter>
  );
}
