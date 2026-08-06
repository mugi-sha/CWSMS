import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext.jsx';
import Login          from './pages/Login.jsx';
import Dashboard      from './pages/Dashboard.jsx';
import Cars           from './pages/Cars.jsx';
import Packages       from './pages/Packages.jsx';
import ServiceRecords from './pages/ServiceRecords.jsx';
import Payments       from './pages/Payments.jsx';
import Reports        from './pages/Reports.jsx';

function PrivateRoute({ children }) {
  const { isAuthenticated } = useAuth();
  return isAuthenticated ? children : <Navigate to="/login" replace />;
}

function AppRoutes() {
  const { isAuthenticated } = useAuth();
  return (
    <Routes>
      <Route path="/login" element={isAuthenticated ? <Navigate to="/dashboard" replace /> : <Login />} />
      <Route path="/dashboard"      element={<PrivateRoute><Dashboard /></PrivateRoute>} />
      <Route path="/cars"           element={<PrivateRoute><Cars /></PrivateRoute>} />
      <Route path="/packages"       element={<PrivateRoute><Packages /></PrivateRoute>} />
      <Route path="/service-records" element={<PrivateRoute><ServiceRecords /></PrivateRoute>} />
      <Route path="/payments"       element={<PrivateRoute><Payments /></PrivateRoute>} />
      <Route path="/reports"        element={<PrivateRoute><Reports /></PrivateRoute>} />
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Toaster position="top-right" toastOptions={{ duration: 3000 }} />
        <AppRoutes />
      </BrowserRouter>
    </AuthProvider>
  );
}
