import React, { useEffect, useState } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';

// Utility Imports
import { useStore } from './store/useStore';
import { api } from './services/api';

// Existing pages
import Home from './pages/Home';
import Products from './pages/Products';
import ProductDetail from './pages/ProductDetail';
import Cart from './pages/Cart';
import Checkout from './pages/Checkout';
import Login from './pages/Login';
import Register from './pages/Register';
import Profile from './pages/Profile';
import ProfileEdit from './pages/ProfileEdit';
import Orders from './pages/Orders';
import OrderDetail from './pages/OrderDetail';
import Addresses from './pages/Addresses';
import PaymentMethods from './pages/PaymentMethods';
import Notifications from './pages/Notifications';
import Settings from './pages/Settings';
import Wishlist from './pages/Wishlist';
// Admin pages
import AdminDashboard from './pages/admin/Dashboard';
import AdminProducts from './pages/admin/Products';
import AdminProductForm from './pages/admin/ProductForm';
import AdminOrders from './pages/admin/Orders';
import AdminOrderDetail from './pages/admin/AdminOrderDetail';
import AdminUsers from './pages/admin/Users';
import AdminCategories from './pages/admin/Categories';
import AdminCollections from './pages/admin/Collections';

// Components
import Header from './components/Header';
import Footer from './components/Footer';
import ProtectedRoute from './utils/ProtectedRoute';

function App() {
  const { setUser, setIsAuthChecked } = useStore();
  const [loading, setLoading] = useState(true);

  // --- CRITICAL AUTH CHECK: Runs once on app load ---
  useEffect(() => {
    const checkAuth = async () => {
      // Check for the token saved by your Login.jsx
      const token = localStorage.getItem('authToken');

      try {
        if (token) {
          // Essential: Manually set the header immediately for the next request
          api.defaults.headers.common['Authorization'] = `Bearer ${token}`;

          try {
            // Attempt to get profile using the stored token
            const profileResponse = await api.get('/api/profile/');
            setUser(profileResponse.data);
          } catch (error) {
            // If the token is expired or invalid, clear all local data
            console.error("Stored token failed, logging out:", error);
            localStorage.removeItem('authToken');
            localStorage.removeItem('refresh');
            api.defaults.headers.common['Authorization'] = null;
            setUser(null);
          }
        }
      } catch (error) {
        // Log any unexpected error during the auth process
        console.error("Authentication process failed:", error);
        setUser(null);
      } finally {
        // GUARANTEED TO RUN: Signal that the initial auth check is complete and hide the loading screen
        setIsAuthChecked(true);
        setLoading(false);
      }
    };

    checkAuth();
  }, [setUser, setIsAuthChecked]);


  // Show loading screen while auth check is pending
  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen bg-gray-100">
        <h1 className="text-2xl font-semibold">Loading Application...</h1>
      </div>
    );
  }

  return (
    <Router>
      <Routes>
        {/* Public Routes */}
        <Route path="/" element={<><Header /><Home /><Footer /></>} />
        <Route path="/products" element={<><Header /><Products /><Footer /></>} />
        {/*<Route path="/product/:slug" element={<><Header /><ProductDetail /><Footer /></>} />*/}
        <Route path="/product/:id" element={<><Header /><ProductDetail /><Footer /></>} />
        <Route path="/cart" element={<><Header /><Cart /><Footer /></>} />
        <Route path="/checkout" element={<><Header /><Checkout /><Footer /></>} />
        <Route path="/login" element={<><Header /><Login /><Footer /></>} />
        <Route path="/register" element={<><Header /><Register /><Footer /></>} />

        {/* Profile & Account Routes - Protected for ALL Logged-in Users */}
        <Route
          path="/profile"
          element={
            <ProtectedRoute>
              <Header />
              <Profile />
              <Footer />
            </ProtectedRoute>
          }
        />
        <Route
          path="/profile/edit"
          element={
            <ProtectedRoute>
              <Header />
              <ProfileEdit />
              <Footer />
            </ProtectedRoute>
          }
        />
        <Route
          path="/orders"
          element={
            <ProtectedRoute>
              <Header />
              <Orders />
              <Footer />
            </ProtectedRoute>
          }
        />
        <Route
          path="/orders/:id"
          element={
            <ProtectedRoute>
              <Header />
              <OrderDetail />
              <Footer />
            </ProtectedRoute>
          }
        />
        <Route
          path="/profile/addresses"
          element={
            <ProtectedRoute>
              <Header />
              <Addresses />
              <Footer />
            </ProtectedRoute>
          }
        />
        <Route
          path="/profile/payment-methods"
          element={
            <ProtectedRoute>
              <Header />
              <PaymentMethods />
              <Footer />
            </ProtectedRoute>
          }
        />
        <Route
          path="/profile/notifications"
          element={
            <ProtectedRoute>
              <Header />
              <Notifications />
              <Footer />
            </ProtectedRoute>
          }
        />
        <Route
          path="/profile/settings"
          element={
            <ProtectedRoute>
              <Header />
              <Settings />
              <Footer />
            </ProtectedRoute>
          }
        />
        <Route
          path="/wishlist"
          element={
            <ProtectedRoute>
              <Header />
              <Wishlist />
              <Footer />
            </ProtectedRoute>
          }
        />

        {/* Admin Routes - Protected for ADMINS ONLY */}
        <Route
          path="/admin"
          element={
            <ProtectedRoute adminOnly>
              <AdminDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/products"
          element={
            <ProtectedRoute adminOnly>
              <AdminProducts />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/products/new"
          element={
            <ProtectedRoute adminOnly>
              <AdminProductForm />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/products/:id/edit"
          element={
            <ProtectedRoute adminOnly>
              <AdminProductForm />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/orders"
          element={
            <ProtectedRoute adminOnly>
              <AdminOrders />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/orders/:id"
          element={
            <ProtectedRoute adminOnly>
              <AdminOrderDetail />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/users"
          element={
            <ProtectedRoute adminOnly>
              <AdminUsers />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/categories"
          element={
            <ProtectedRoute adminOnly>
              <AdminCategories />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/collections"
          element={
            <ProtectedRoute adminOnly>
              <AdminCollections />
            </ProtectedRoute>
          }
        />
      </Routes>
    </Router>
  );
}

export default App;