import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useStore } from '../store/useStore'; // Path from src/utils/

// ProtectedRoute component handles access control for routes using global state.
const ProtectedRoute = ({ adminOnly, children }) => {
  // Pull user and authentication status from the global store
  const { user, isAuthChecked } = useStore();

  // 1. Show a loading state while we check authentication status (CRITICAL STEP)
  if (!isAuthChecked) {
    return (
      <div className="flex items-center justify-center h-screen bg-gray-100">
        <h1 className="text-2xl font-semibold text-gray-700">Checking Authorization...</h1>
      </div>
    );
  }

  // 2. If authentication check is complete but user is null, redirect to login.
  if (!user) {
    return <Navigate to="/login" replace />;
  }

  // 3. If the route requires admin privileges, check user roles.
  if (adminOnly && (!user.is_staff && !user.is_superuser)) {
    // Redirect non-admin users to the home page
    return <Navigate to="/" replace />;
  }

  // 4. If all checks pass, render the child route elements.
  return children ? children : <Outlet />;
};

export default ProtectedRoute;