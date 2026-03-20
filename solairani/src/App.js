import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Layout from './components/common/Layout';
import Dashboard from './components/dashboard/Dashboard';
import AttendanceMain from './components/attendance/AttendanceMain';
import FinanceMain from './components/finance/FinanceMain';
import LoadsMain from './components/loads/LoadsMain';
import ReportsMain from './components/reports/ReportsMain';
import LoginPage from './components/auth/LoginPage';

// Protects routes — redirects to /login if not authenticated
const PrivateRoute = ({ children }) => {
  const { isLoggedIn, loading } = useAuth();
  if (loading) {
    return (
      <div style={{
        minHeight: '100vh', display: 'flex', alignItems: 'center',
        justifyContent: 'center', background: 'linear-gradient(135deg, #0f0c29, #302b63)'
      }}>
        <div style={{ textAlign: 'center', color: 'rgba(255,255,255,0.7)' }}>
          <div style={{ fontSize: '2rem', marginBottom: '12px' }}>♻️</div>
          <div>Loading…</div>
        </div>
      </div>
    );
  }
  return isLoggedIn ? children : <Navigate to="/login" replace />;
};

function App() {
  return (
    <AuthProvider>
      <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
        <Routes>
          {/* Public route */}
          <Route path="/login" element={<LoginPage />} />

          {/* Protected routes */}
          <Route
            path="/"
            element={
              <PrivateRoute>
                <Layout />
              </PrivateRoute>
            }
          >
            <Route index element={<Dashboard />} />
            <Route path="attendance/*" element={<AttendanceMain />} />
            <Route path="finance/*" element={<FinanceMain />} />
            <Route path="loads/*" element={<LoadsMain />} />
            <Route path="reports/*" element={<ReportsMain />} />
          </Route>

          {/* Catch-all */}
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
