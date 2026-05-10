import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { DashboardLayout } from './layouts/DashboardLayout';

// Pages
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import ProductRegistration from './pages/ProductRegistration';
import ProductTracking from './pages/ProductTracking';
import ProductList from './pages/ProductList';
import OwnershipTransfer from './pages/OwnershipTransfer';
import ShipmentUpdate from './pages/ShipmentUpdate';
import ProductHistoryPage from './pages/ProductHistory';

const ProtectedRoute = ({ 
  children, 
  allowedRoles 
}: { 
  children: React.ReactNode; 
  allowedRoles?: User['role'][] 
}) => {
  const { isAuthenticated, user, loading } = useAuth();
  
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-slate-900 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-slate-500 font-bold uppercase tracking-widest text-xs">Verifying Session...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && user && !allowedRoles.includes(user.role)) {
    return <Navigate to="/" replace />;
  }

  return <DashboardLayout>{children}</DashboardLayout>;
};

export default function App() {
  return (
    <Router>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<Login />} />
          
          <Route path="/" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
          <Route path="/products" element={<ProtectedRoute><ProductList /></ProtectedRoute>} />
          
          <Route 
            path="/register" 
            element={
              <ProtectedRoute allowedRoles={['MANUFACTURER', 'ADMIN']}>
                <ProductRegistration />
              </ProtectedRoute>
            } 
          />
          
          <Route path="/track" element={<ProtectedRoute><ProductTracking /></ProtectedRoute>} />
          <Route path="/transfer" element={<ProtectedRoute><OwnershipTransfer /></ProtectedRoute>} />
          
          <Route 
            path="/shipment" 
            element={
              <ProtectedRoute allowedRoles={['DISTRIBUTOR', 'RETAILER', 'ADMIN']}>
                <ShipmentUpdate />
              </ProtectedRoute>
            } 
          />
          
          <Route path="/history" element={<ProtectedRoute><ProductHistoryPage /></ProtectedRoute>} />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthProvider>
    </Router>
  );
}
