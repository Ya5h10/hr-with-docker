import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClientProvider } from '@tanstack/react-query';
import { queryClient } from '@/lib/queryClient';
import { ProtectedRoute } from '@/components/shared/ProtectedRoute';
import { AppLayout } from '@/components/layout/AppLayout';
import { Toaster } from '@/components/ui/toaster';
import { useSocket } from '@/hooks/useSocket';
import Login from '@/pages/Login';
import Register from '@/pages/Register';
import Dashboard from '@/pages/Dashboard';
import Profile from '@/pages/Profile';
import Settings from '@/pages/Settings';
import Jobs from '@/pages/Jobs';
import JobForm from '@/pages/JobForm';
import JobDetail from '@/pages/JobDetail';
import CalendarPage from '@/pages/Calendar';
import BookingPage from '@/pages/Booking';
import AICallBookingPage from '@/pages/AICallBooking';
import TeamPage from '@/pages/Team';
import IntegrationsPage from '@/pages/Integrations';
import Funnel from '@/pages/Funnel';
import CandidateProfile from '@/pages/CandidateProfile';
import ClientPortal from '@/pages/ClientPortal';
import ClientShortlist from '@/pages/ClientShortlist';
import ClientFeedback from '@/pages/ClientFeedback';
import ClientReports from '@/pages/ClientReports';
import Credits from '@/pages/Credits';
import CreditSettings from '@/pages/CreditSettings';
import ClientCandidateDetail from '@/pages/ClientCandidateDetail';
import CandidateOnboardingForm from '@/pages/CandidateOnboardingForm';

function AppContent() {
  // Initialize socket connection
  useSocket();

  return (
    <>
      <BrowserRouter>
        <Routes>
          {/* Public routes */}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/forgot-password" element={<div className="min-h-screen flex items-center justify-center"><p>Forgot Password - Coming Soon</p></div>} />
          <Route path="/booking/:token" element={<BookingPage />} />
          <Route path="/ai-call/:token" element={<AICallBookingPage />} />
          <Route path="/onboarding/:token" element={<CandidateOnboardingForm />} />

          {/* Protected routes */}
          <Route
            element={
              <ProtectedRoute>
                <AppLayout />
              </ProtectedRoute>
            }
          >
            <Route path="/" element={<Dashboard />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="/jobs" element={<Jobs />} />
            <Route path="/jobs/new" element={<JobForm />} />
            <Route path="/jobs/:id" element={<JobDetail />} />
            <Route path="/jobs/:id/edit" element={<JobForm />} />
            <Route path="/candidates" element={<Funnel />} />
            <Route path="/candidates/:id" element={<CandidateProfile />} />
            <Route path="/calendar" element={<CalendarPage />} />
            <Route path="/team" element={<TeamPage />} />
            <Route path="/integrations" element={<IntegrationsPage />} />
            <Route path="/credits" element={<Credits />} />
            <Route path="/credits/settings" element={<CreditSettings />} />
            <Route path="/client-portal" element={<ClientPortal />} />
            <Route path="/client-portal/shortlist" element={<ClientShortlist />} />
            <Route path="/client-portal/pending" element={<ClientShortlist />} />
            <Route path="/client-portal/jobs/:jobId" element={<ClientPortal />} />
            <Route path="/client-portal/candidates/:candidateId" element={<ClientCandidateDetail />} />
            <Route path="/client-portal/feedback/:candidateId" element={<ClientFeedback />} />
            <Route path="/client-portal/reports" element={<ClientReports />} />
            <Route path="/settings" element={<Settings />} />
          </Route>

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
      <Toaster />
    </>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AppContent />
    </QueryClientProvider>
  );
}

export default App;
