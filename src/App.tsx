import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { CartProvider } from './context/CartContext';

// Layout
import Navbar from './components/layout/Navbar';
import Footer from './components/layout/Footer';

// Pages
import HomePage from './pages/HomePage';
import ProductsPage from './pages/ProductsPage';
import ProductDetailPage from './pages/ProductDetailPage';
import SearchPage from './pages/SearchPage';
import CartPage from './pages/CartPage';
import CheckoutPage from './pages/CheckoutPage';
import OrderConfirmationPage from './pages/OrderConfirmationPage';
import { LoginPage, RegisterPage } from './pages/AuthPages';
import { ProfilePage, OrderHistoryPage } from './pages/ProfilePages';
import AdminPage from './pages/AdminPage';
import ContactPage from './pages/ContactPage';

// Protected route wrapper
const ProtectedRoute: React.FC<{ children: React.ReactNode; adminOnly?: boolean }> = ({
  children,
  adminOnly = false,
}) => {
  const { currentUser } = useAuth();
  if (!currentUser) return <Navigate to="/login" replace />;
  if (adminOnly && currentUser.role !== 'admin') return <Navigate to="/" replace />;
  return <>{children}</>;
};

// Page wrapper with Navbar + Footer (most pages)
const PageLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div className="flex flex-col min-h-screen">
    <Navbar />
    <main className="flex-1">{children}</main>
    <Footer />
  </div>
);

// Admin layout — no footer
const AdminLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div className="min-h-screen">{children}</div>
);

const AppRoutes: React.FC = () => {
  return (
    <Routes>
      {/* Public pages */}
      <Route path="/" element={<PageLayout><HomePage /></PageLayout>} />
      <Route path="/products" element={<PageLayout><ProductsPage /></PageLayout>} />
      <Route path="/products/:id" element={<PageLayout><ProductDetailPage /></PageLayout>} />
      <Route path="/search" element={<PageLayout><SearchPage /></PageLayout>} />
      <Route path="/cart" element={<PageLayout><CartPage /></PageLayout>} />
      <Route path="/contact" element={<PageLayout><ContactPage /></PageLayout>} />

      {/* Auth pages — no footer */}
      <Route path="/login" element={<div className="flex flex-col min-h-screen"><Navbar /><main className="flex-1"><LoginPage /></main></div>} />
      <Route path="/register" element={<div className="flex flex-col min-h-screen"><Navbar /><main className="flex-1"><RegisterPage /></main></div>} />

      {/* Protected pages */}
      <Route path="/checkout" element={
        <ProtectedRoute>
          <PageLayout><CheckoutPage /></PageLayout>
        </ProtectedRoute>
      } />
      <Route path="/order-confirmation/:orderId" element={
        <ProtectedRoute>
          <PageLayout><OrderConfirmationPage /></PageLayout>
        </ProtectedRoute>
      } />
      <Route path="/profile" element={
        <ProtectedRoute>
          <PageLayout><ProfilePage /></PageLayout>
        </ProtectedRoute>
      } />
      <Route path="/orders" element={
        <ProtectedRoute>
          <PageLayout><OrderHistoryPage /></PageLayout>
        </ProtectedRoute>
      } />

      {/* Admin page */}
      <Route path="/admin" element={
        <ProtectedRoute adminOnly>
          <AdminLayout><AdminPage /></AdminLayout>
        </ProtectedRoute>
      } />

      {/* Catch-all */}
      <Route path="*" element={
        <PageLayout>
          <div className="min-h-[60vh] flex flex-col items-center justify-center text-center px-4">
            <div className="text-8xl font-display font-bold text-gray-200 mb-4">404</div>
            <h1 className="text-2xl font-display font-bold text-gray-900 mb-2">Page Not Found</h1>
            <p className="text-gray-500 mb-8">The page you're looking for doesn't exist or has been moved.</p>
            <a href="/" className="bg-primary-600 hover:bg-primary-700 text-white px-6 py-3 rounded-xl font-semibold transition-colors">
              Go Back Home
            </a>
          </div>
        </PageLayout>
      } />
    </Routes>
  );
};

const App: React.FC = () => {
  return (
    <BrowserRouter>
      <AuthProvider>
        <CartProvider>
          <AppRoutes />
        </CartProvider>
      </AuthProvider>
    </BrowserRouter>
  );
};

export default App;
