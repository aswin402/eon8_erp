import { createBrowserRouter, RouterProvider, Navigate } from 'react-router-dom';
import { AuthProvider } from '@/providers/AuthProvider';
import { AuthGuard } from '@/components/guards/AuthGuard';
import { AdminGuard } from '@/components/guards/AdminGuard';
import { Toaster } from '@/components/ui/sonner';

// Layouts
import AuthLayout from '@/components/layout/AuthLayout';
import DashboardLayout from '@/components/layout/DashboardLayout';

// Pages
import LoginPage from '@/pages/auth/LoginPage';
import ForgotPasswordPage from '@/pages/auth/ForgotPasswordPage';
import DashboardPage from '@/pages/dashboard/DashboardPage';
import EmployeeListPage from '@/pages/employees/EmployeeListPage';
import EmployeeDetailPage from '@/pages/employees/EmployeeDetailPage';
import CalendarPage from '@/pages/calendar/CalendarPage';
import HolidaysPage from '@/pages/holidays/HolidaysPage';
import LeavePage from '@/pages/leave/LeavePage';
import WfhPage from '@/pages/wfh/WfhPage';
import EventsPage from '@/pages/events/EventsPage';
import AnnouncementsPage from '@/pages/announcements/AnnouncementsPage';
import ProfilePage from '@/pages/profile/ProfilePage';
import SettingsPage from '@/pages/settings/SettingsPage';
import { NotFoundPage } from '@/pages/NotFoundPage';

import './App.css';

const router = createBrowserRouter([
  // Redirect root to dashboard
  {
    path: '/',
    element: <Navigate to="/dashboard" replace />,
  },
  // Auth Routes
  {
    element: <AuthLayout />,
    children: [
      {
        path: '/login',
        element: <LoginPage />,
      },
      {
        path: '/forgot-password',
        element: <ForgotPasswordPage />,
      },
    ],
  },
  // Dashboard Protected Routes
  {
    element: (
      <AuthGuard>
        <DashboardLayout />
      </AuthGuard>
    ),
    children: [
      {
        path: '/dashboard',
        element: <DashboardPage />,
      },
      {
        path: '/employees',
        element: <EmployeeListPage />,
      },
      {
        path: '/employees/:id',
        element: <EmployeeDetailPage />,
      },
      {
        path: '/calendar',
        element: <CalendarPage />,
      },
      {
        path: '/holidays',
        element: <HolidaysPage />,
      },
      {
        path: '/leave',
        element: <LeavePage />,
      },
      {
        path: '/wfh',
        element: <WfhPage />,
      },
      {
        path: '/events',
        element: <EventsPage />,
      },
      {
        path: '/announcements',
        element: <AnnouncementsPage />,
      },
      {
        path: '/profile',
        element: <ProfilePage />,
      },
      {
        path: '/settings',
        element: (
          <AdminGuard>
            <SettingsPage />
          </AdminGuard>
        ),
      },
      {
        path: '*',
        element: <NotFoundPage />,
      },
    ],
  },
]);

function App() {
  return (
    <AuthProvider>
      <RouterProvider router={router} />
      <Toaster position="top-right" richColors />
    </AuthProvider>
  );
}

export default App;
