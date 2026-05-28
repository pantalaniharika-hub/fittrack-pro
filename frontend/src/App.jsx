import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';

// Layout & Navigation Components
import Sidebar from './components/Sidebar';
import Navbar from './components/Navbar';

// Pages Roster
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Members from './pages/Members';
import MemberProfile from './pages/MemberProfile';
import Trainers from './pages/Trainers';
import Payments from './pages/Payments';
import Attendance from './pages/Attendance';
import WorkoutAI from './pages/WorkoutAI';
import Reports from './pages/Reports';
import MemberDashboard from './pages/MemberDashboard';
import Register from './pages/Register';

// 1. Loader screen
function ScreenLoader() {
  return (
    <div className="min-h-screen bg-[#080B11] flex flex-col items-center justify-center gap-4 text-white">
      <div className="w-12 h-12 rounded-2xl border-4 border-t-gym-accent border-slate-800 animate-spin" />
      <p className="text-sm font-semibold tracking-wider text-slate-400 uppercase">FitTrack Pro is loading...</p>
    </div>
  );
}

// 2. Protected Route Guard
function ProtectedRoute({ children, allowedRoles }) {
  const { user, loading } = useAuth();

  if (loading) return <ScreenLoader />;

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    if (user.role === 'member') {
      return <Navigate to="/member-dashboard" replace />;
    }
    return <Navigate to="/" replace />;
  }

  return children;
}

// 3. Main Dashboard Layout Grid Wrapper
function Layout() {
  return (
    <div className="min-h-screen bg-[#080B11] text-slate-100 flex">
      {/* Fixed Sidebar Drawer */}
      <Sidebar />

      {/* Right Content Column */}
      <div className="flex-1 pl-64 flex flex-col min-w-0 min-h-screen">
        {/* Top Sticky Header */}
        <Navbar />

        {/* Scrollable Content Body */}
        <main className="flex-1 mt-20 p-8 overflow-y-auto">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/members" element={<Members />} />
            <Route path="/members/:id" element={<MemberProfile />} />
            <Route path="/attendance" element={<Attendance />} />
            <Route path="/payments" element={<Payments />} />
            <Route path="/trainers" element={<Trainers />} />
            <Route path="/workout-ai" element={<WorkoutAI />} />
            <Route path="/reports" element={<Reports />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          
          {/* Member Dashboard Portal */}
          <Route 
            path="/member-dashboard" 
            element={
              <ProtectedRoute allowedRoles={['member']}>
                <MemberDashboard />
              </ProtectedRoute>
            } 
          />

          <Route 
            path="/*" 
            element={
              <ProtectedRoute allowedRoles={['admin', 'trainer']}>
                <Layout />
              </ProtectedRoute>
            } 
          />
        </Routes>
      </Router>
    </AuthProvider>
  );
}
