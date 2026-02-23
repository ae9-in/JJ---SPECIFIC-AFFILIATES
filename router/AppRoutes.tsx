import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { ProtectedRoute, PublicOnlyRoute } from '../components/AuthGuard';
import HomePage from '../pages/HomePage';
import AboutPage from '../pages/AboutPage';
import CatalogPage from '../pages/CatalogPage';
import RegisterPage from '../pages/RegisterPage';
import LoginPage from '../pages/LoginPage';
import Dashboard from '../pages/Dashboard';
import MarginsPage from '../pages/MarginsPage';
import PaymentPage from '../pages/PaymentPage';
import AddressPage from '../pages/AddressPage';
import OrderHistoryPage from '../pages/OrderHistoryPage';
import PaymentSuccessPage from '../pages/PaymentSuccessPage';

// ── Admin Panel (fully isolated — no Supabase auth dependency) ────────────────
import AdminGuard from '../admin/AdminGuard';
import AdminLayout from '../admin/AdminLayout';
import AdminLoginPage from '../admin/pages/AdminLoginPage';
import AdminDashboard from '../admin/pages/AdminDashboard';
import AdminProducts from '../admin/pages/AdminProducts';
import AdminOrders from '../admin/pages/AdminOrders';
import AdminUsers from '../admin/pages/AdminUsers';
import AdminSettings from '../admin/pages/AdminSettings';

const AppRoutes: React.FC = () => {
  const { isLoading } = useAuth();

  // Show loading state while checking auth
  if (isLoading) {
    return (
      <div className="min-h-[90vh] flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border border-[#C5A059] border-t-transparent"></div>
          <p className="mt-4 text-[#C5A059]">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/" element={<HomePage />} />
      <Route path="/about" element={<AboutPage />} />
      <Route path="/catalog" element={<CatalogPage />} />

      {/* Auth Routes - only accessible when logged out */}
      <Route path="/login" element={
        <PublicOnlyRoute>
          <LoginPage />
        </PublicOnlyRoute>
      } />
      <Route path="/register" element={
        <PublicOnlyRoute>
          <RegisterPage />
        </PublicOnlyRoute>
      } />

      {/* Payment Flow */}
      <Route path="/cart" element={<Dashboard />} />
      <Route path="/address" element={<AddressPage />} />
      <Route path="/payment" element={<PaymentPage />} />
      <Route path="/payment/success" element={<PaymentSuccessPage />} />

      {/* Protected Member Routes */}
      <Route path="/dashboard" element={
        <ProtectedRoute>
          <Dashboard />
        </ProtectedRoute>
      } />
      <Route path="/margins" element={
        <ProtectedRoute>
          <MarginsPage />
        </ProtectedRoute>
      } />
      <Route path="/order-history" element={
        <ProtectedRoute>
          <OrderHistoryPage />
        </ProtectedRoute>
      } />

      {/* ── Admin Panel ──────────────────────────────────────────────────────── */}
      {/* Login lives at /admin itself */}
      <Route path="/admin" element={<AdminLoginPage />} />
      {/* Protected pages with sidebar layout */}
      <Route path="/admin" element={
        <AdminGuard>
          <AdminLayout />
        </AdminGuard>
      }>
        <Route path="dashboard" element={<AdminDashboard />} />
        <Route path="products" element={<AdminProducts />} />
        <Route path="orders" element={<AdminOrders />} />
        <Route path="users" element={<AdminUsers />} />
        <Route path="settings" element={<AdminSettings />} />
      </Route>

      {/* Fallback */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};

export default AppRoutes;
