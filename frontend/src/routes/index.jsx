import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { AppLayout } from '../components/layout/AppLayout';
import { AuthLayout } from '../components/layout/AuthLayout';
import { LoginPage } from '../features/auth/LoginPage';
import { DashboardDispatcher } from '../features/dashboard/DashboardDispatcher';
import { AcademicHealthPage } from '../features/health/AcademicHealthPage';
import { DepartmentDetailPage } from '../features/departments/DepartmentDetailPage';
import { ReportsDashboard } from '../features/reports/ReportsDashboard';
import { AIAssistantPage } from '../features/ai/AIAssistantPage';
import { StudentsPage } from '../features/students/StudentsPage';
import { FeesPage } from '../features/fees/FeesPage';
import { CurriculumPage } from '../features/curriculum/CurriculumPage';
import { TimetablePage } from '../features/timetable/TimetablePage';
import { AttendancePage } from '../features/attendance/AttendancePage';
import { ExaminationsPage } from '../features/examinations/ExaminationsPage';
import { AssignmentsPage } from '../features/assignments/AssignmentsPage';
import { FacultyPage } from '../features/faculty/FacultyPage';
import { GenericModulePage } from '../features/system/GenericModulePage';
import { useAuth } from '../context/AuthContext';

function ProtectedRoute({ children }) {
  const { isAuthenticated, isLoading } = useAuth();
  if (isLoading) return null;
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  return children;
}

export function AppRoutes() {
  return (
    <Routes>
      {/* Public Auth Routes */}
      <Route element={<AuthLayout />}>
        <Route path="/login" element={<LoginPage />} />
      </Route>

      {/* Authenticated Application Routes */}
      <Route
        element={
          <ProtectedRoute>
            <AppLayout />
          </ProtectedRoute>
        }
      >
        <Route path="/" element={<DashboardDispatcher />} />
        <Route path="/departments/:code" element={<DepartmentDetailPage />} />
        <Route path="/departments" element={<DepartmentDetailPage />} />
        <Route path="/academic-health" element={<AcademicHealthPage />} />
        <Route path="/reports" element={<ReportsDashboard />} />
        <Route path="/ai-assistant" element={<AIAssistantPage />} />
        <Route path="/students" element={<StudentsPage />} />
        <Route path="/fees" element={<FeesPage />} />
        <Route path="/subjects" element={<CurriculumPage />} />
        <Route path="/timetable" element={<TimetablePage />} />
        <Route path="/attendance" element={<AttendancePage />} />
        <Route path="/examinations" element={<ExaminationsPage />} />
        <Route path="/assignments" element={<AssignmentsPage />} />
        <Route path="/faculty" element={<FacultyPage />} />
        <Route path="/library" element={<GenericModulePage moduleKey="library" />} />
        <Route path="/notifications" element={<GenericModulePage moduleKey="notifications" />} />
        <Route path="/audit-logs" element={<GenericModulePage moduleKey="audit-logs" />} />
        <Route path="/profile" element={<GenericModulePage moduleKey="profile" />} />
      </Route>

      {/* Fallback */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default AppRoutes;

