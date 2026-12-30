import React, { Suspense, lazy } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { AppLayout } from '../components/layout/AppLayout';
import { AuthLayout } from '../components/layout/AuthLayout';
import { useAuth } from '../context/AuthContext';

const LoginPage = lazy(() => import('../features/auth/LoginPage').then((m) => ({ default: m.LoginPage })));
const DcnDashboardPage = lazy(() => import('../features/dcn/DcnDashboardPage').then((m) => ({ default: m.DcnDashboardPage })));
const DcnStudentDatabasePage = lazy(() => import('../features/dcn/DcnStudentDatabasePage').then((m) => ({ default: m.DcnStudentDatabasePage })));
const DcnStudentProfilePage = lazy(() => import('../features/dcn/DcnStudentProfilePage').then((m) => ({ default: m.DcnStudentProfilePage })));
const DcnAdmissionPage = lazy(() => import('../features/dcn/DcnAdmissionPage').then((m) => ({ default: m.DcnAdmissionPage })));
const DcnTutorManagementPage = lazy(() => import('../features/dcn/DcnTutorManagementPage').then((m) => ({ default: m.DcnTutorManagementPage })));
const DcnLabManagementPage = lazy(() => import('../features/dcn/DcnLabManagementPage').then((m) => ({ default: m.DcnLabManagementPage })));
const DcnTimetablePage = lazy(() => import('../features/dcn/DcnTimetablePage').then((m) => ({ default: m.DcnTimetablePage })));
const DcnFacultyManagementPage = lazy(() => import('../features/dcn/DcnFacultyManagementPage').then((m) => ({ default: m.DcnFacultyManagementPage })));
const DcnProgressionPage = lazy(() => import('../features/dcn/DcnProgressionPage').then((m) => ({ default: m.DcnProgressionPage })));
const DcnEventsPage = lazy(() => import('../features/dcn/DcnEventsPage').then((m) => ({ default: m.DcnEventsPage })));
const DcnIndustryInteractionPage = lazy(() => import('../features/dcn/DcnIndustryInteractionPage').then((m) => ({ default: m.DcnIndustryInteractionPage })));
const DcnProjectManagementPage = lazy(() => import('../features/dcn/DcnProjectManagementPage').then((m) => ({ default: m.DcnProjectManagementPage })));
const DcnRecycleBinPage = lazy(() => import('../features/dcn/DcnRecycleBinPage').then((m) => ({ default: m.DcnRecycleBinPage })));
const DcnSettingsPage = lazy(() => import('../features/dcn/DcnSettingsPage').then((m) => ({ default: m.DcnSettingsPage })));

function RouteFallback() {
  return (
    <div className="flex items-center justify-center py-20 text-sm text-slate-500">
      Loading module…
    </div>
  );
}

function ProtectedRoute({ children, roles = ['*'] }) {
  const { isAuthenticated, isLoading, hasRole } = useAuth();
  if (isLoading) return null;
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (!roles.includes('*') && !hasRole(roles)) {
    return <Navigate to="/" replace />;
  }
  return children;
}

/**
 * Active Routes for the DCN Department Management System (13 concise modules).
 * Route-level code splitting via React.lazy + Suspense keeps initial bundle lean.
 */
export function AppRoutes() {
  return (
    <Suspense fallback={<RouteFallback />}>
      <Routes>
      <Route element={<AuthLayout />}>
        <Route path="/login" element={<LoginPage />} />
      </Route>

      <Route
        element={
          <ProtectedRoute>
            <AppLayout />
          </ProtectedRoute>
        }
      >
        <Route path="/" element={<DcnDashboardPage />} />
        <Route path="/students" element={<DcnStudentDatabasePage />} />
        <Route path="/students/:studentId" element={<DcnStudentProfilePage />} />
        <Route
          path="/admissions"
          element={
            <ProtectedRoute roles={['ADMIN', 'HOD', 'TUTOR']}>
              <DcnAdmissionPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/tutors"
          element={
            <ProtectedRoute roles={['ADMIN', 'HOD', 'TUTOR']}>
              <DcnTutorManagementPage />
            </ProtectedRoute>
          }
        />
        <Route path="/labs" element={<DcnLabManagementPage />} />
        <Route path="/timetable" element={<DcnTimetablePage />} />
        <Route path="/faculty" element={<DcnFacultyManagementPage />} />
        <Route
          path="/progression"
          element={
            <ProtectedRoute roles={['ADMIN', 'HOD', 'TUTOR', 'FACULTY']}>
              <DcnProgressionPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/events"
          element={
            <ProtectedRoute roles={['ADMIN', 'HOD', 'TUTOR', 'FACULTY']}>
              <DcnEventsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/industry"
          element={
            <ProtectedRoute roles={['ADMIN', 'HOD', 'TUTOR', 'FACULTY']}>
              <DcnIndustryInteractionPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/projects"
          element={
            <ProtectedRoute roles={['ADMIN', 'HOD', 'TUTOR', 'FACULTY']}>
              <DcnProjectManagementPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/recycle-bin"
          element={
            <ProtectedRoute roles={['ADMIN', 'HOD', 'TUTOR']}>
              <DcnRecycleBinPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/settings"
          element={
            <ProtectedRoute roles={['ADMIN', 'HOD']}>
              <DcnSettingsPage />
            </ProtectedRoute>
          }
        />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Suspense>
  );
}

export default AppRoutes;
