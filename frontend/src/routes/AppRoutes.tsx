import React, { lazy, Suspense } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { ProtectedLayout } from '../layouts/ProtectedLayout';
import { PublicLayout } from '../layouts/PublicLayout';
import { LoadingRoute } from '../components/common/LoadingRoute';

// Lazy-loaded page components for performance
const LandingPage = lazy(() => import('../pages/LandingPage'));
const GetStartedPage = lazy(() => import('../pages/GetStartedPage'));
const LoginPage = lazy(() => import('../pages/LoginPage'));
const RegisterPage = lazy(() => import('../pages/RegisterPage'));
const ProfilePage = lazy(() => import('../pages/ProfilePage'));
const DashboardPage = lazy(() => import('../pages/DashboardPage'));
const ImageDetectionPage = lazy(() => import('../pages/ImageDetectionPage'));
const VideoDetectionPage = lazy(() => import('../pages/VideoDetectionPage'));
const LiveDetectionPage = lazy(() => import('../pages/LiveDetectionPage'));
const HistoryPage = lazy(() => import('../pages/HistoryPage'));
const ReportsPage = lazy(() => import('../pages/ReportsPage'));
const SettingsPage = lazy(() => import('../pages/SettingsPage'));
const DocumentationPage = lazy(() => import('../pages/DocumentationPage'));
const NotFoundPage = lazy(() => import('../pages/NotFoundPage'));

export const AppRoutes: React.FC = () => {
  return (
    <Suspense fallback={<LoadingRoute />}>
      <Routes>
        {/* Landing Page at Root */}
        <Route
          path="/"
          element={
            <PublicLayout>
              <LandingPage />
            </PublicLayout>
          }
        />

        {/* Public Auth Routes */}
        <Route path="/get-started" element={<PublicLayout><GetStartedPage /></PublicLayout>} />
        <Route path="/login/admin" element={<PublicLayout><LoginPage entry="admin" /></PublicLayout>} />
        <Route path="/login/inspector" element={<PublicLayout><LoginPage entry="inspector" /></PublicLayout>} />
        <Route
          path="/login"
          element={
            <PublicLayout>
              <LoginPage />
            </PublicLayout>
          }
        />
        <Route
          path="/register"
          element={
            <PublicLayout>
              <RegisterPage />
            </PublicLayout>
          }
        />

        {/* Protected Application Routes */}
        <Route
          path="/dashboard"
          element={
            <ProtectedLayout>
              <DashboardPage />
            </ProtectedLayout>
          }
        />
        <Route
          path="/profile"
          element={
            <ProtectedLayout>
              <ProfilePage />
            </ProtectedLayout>
          }
        />
        <Route
          path="/image"
          element={
            <ProtectedLayout>
              <ImageDetectionPage />
            </ProtectedLayout>
          }
        />
        <Route
          path="/video"
          element={
            <ProtectedLayout>
              <VideoDetectionPage />
            </ProtectedLayout>
          }
        />
        <Route
          path="/live"
          element={
            <ProtectedLayout>
              <LiveDetectionPage />
            </ProtectedLayout>
          }
        />
        <Route
          path="/history"
          element={
            <ProtectedLayout>
              <HistoryPage />
            </ProtectedLayout>
          }
        />
        <Route
          path="/reports"
          element={
            <ProtectedLayout>
              <ReportsPage />
            </ProtectedLayout>
          }
        />
        <Route
          path="/settings"
          element={
            <ProtectedLayout>
              <SettingsPage />
            </ProtectedLayout>
          }
        />
        <Route
          path="/documentation"
          element={
            <ProtectedLayout>
              <DocumentationPage />
            </ProtectedLayout>
          }
        />

        {/* Legacy Route Aliases — prevent 404 on old paths */}
        <Route path="/dashboard/detect" element={<Navigate to="/image" replace />} />
        <Route path="/detect" element={<Navigate to="/image" replace />} />
        <Route path="/dashboard/history" element={<Navigate to="/history" replace />} />
        <Route path="/dashboard/reports" element={<Navigate to="/reports" replace />} />

        {/* 404 Fallback Route */}
        <Route
          path="*"
          element={
            <PublicLayout>
              <NotFoundPage />
            </PublicLayout>
          }
        />
      </Routes>
    </Suspense>
  );
};

export default AppRoutes;
