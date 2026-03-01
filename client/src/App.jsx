import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext.jsx';
import LoginPage from './pages/LoginPage.jsx';
import RegisterPage from './pages/RegisterPage.jsx';
import ForgotPasswordPage from './pages/ForgotPasswordPage.jsx';
import ResetPasswordPage from './pages/ResetPasswordPage.jsx';
import ParentLayout from './layouts/ParentLayout.jsx';
import ChildLayout from './layouts/ChildLayout.jsx';
import DashboardPage from './pages/parent/DashboardPage.jsx';
import ChildDetailPage from './pages/parent/ChildDetailPage.jsx';
import ParentHistoryPage from './pages/parent/HistoryPage.jsx';
import SettingsPage from './pages/parent/SettingsPage.jsx';
import MyMoneyPage from './pages/child/MyMoneyPage.jsx';
import MoveMoneyPage from './pages/child/MoveMoneyPage.jsx';
import SpendPage from './pages/child/SpendPage.jsx';
import ChildHistoryPage from './pages/child/HistoryPage.jsx';
import LoadingSpinner from './components/common/LoadingSpinner.jsx';

function ProtectedRoute({ children, role }) {
  const { user, loading } = useAuth();
  if (loading) return <LoadingSpinner />;
  if (!user) return <Navigate to="/login" replace />;
  if (role && user.role !== role) {
    return <Navigate to={user.role === 'parent' ? '/parent/dashboard' : '/child/my-money'} replace />;
  }
  return children;
}

function RootRedirect() {
  const { user, loading } = useAuth();
  if (loading) return <LoadingSpinner />;
  if (!user) return <Navigate to="/login" replace />;
  return <Navigate to={user.role === 'parent' ? '/parent/dashboard' : '/child/my-money'} replace />;
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/" element={<RootRedirect />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />
          <Route path="/reset-password" element={<ResetPasswordPage />} />

          <Route path="/parent" element={<ProtectedRoute role="parent"><ParentLayout /></ProtectedRoute>}>
            <Route index element={<Navigate to="dashboard" replace />} />
            <Route path="dashboard" element={<DashboardPage />} />
            <Route path="child/:id" element={<ChildDetailPage />} />
            <Route path="history" element={<ParentHistoryPage />} />
            <Route path="settings" element={<SettingsPage />} />
          </Route>

          <Route path="/child" element={<ProtectedRoute role="child"><ChildLayout /></ProtectedRoute>}>
            <Route index element={<Navigate to="my-money" replace />} />
            <Route path="my-money" element={<MyMoneyPage />} />
            <Route path="move" element={<MoveMoneyPage />} />
            <Route path="spend" element={<SpendPage />} />
            <Route path="history" element={<ChildHistoryPage />} />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}
