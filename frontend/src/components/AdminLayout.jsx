import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useStore } from '../store/useStore';

// Icon placeholders (using Lucide icons as reference)
const HomeIcon = () => <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"></path></svg>;
const ProductsIcon = () => <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2m-7 0h2"></path></svg>;
const OrdersIcon = () => <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01"></path></svg>;
const LogoutIcon = () => <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"></path></svg>;


const AdminLayout = ({ children }) => {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const { user, setUser } = useStore();
  const navigate = useNavigate();

  const handleLogout = () => {
    // Clear tokens and state
    localStorage.removeItem('authToken');
    localStorage.removeItem('refresh');
    // Clear user from global state (using the fixed logout action is better practice)
    useStore.getState().logout();
    // Redirect to login page
    navigate('/login');
  };

  const navItems = [
    { name: 'Dashboard', path: '/admin', icon: HomeIcon },
    { name: 'Products', path: '/admin/products', icon: ProductsIcon },
    { name: 'Orders', path: '/admin/orders', icon: OrdersIcon },
  ];

  const sidebarWidth = sidebarOpen ? 'w-64' : 'w-20';
  const mainContentMargin = sidebarOpen ? 'ml-64' : 'ml-20';

  return (
    <div className="flex h-screen bg-gray-100 font-sans">
      {/* Sidebar */}
      <div
        className={`fixed top-0 left-0 h-full bg-gray-800 text-white transition-all duration-300 ease-in-out ${sidebarWidth} flex flex-col`}
      >
        <div className="flex items-center justify-center h-16 border-b border-gray-700 p-4">
          <h1 className={`text-xl font-bold transition-opacity duration-300 ${sidebarOpen ? 'opacity-100' : 'opacity-0 hidden'}`}>Admin Panel</h1>
          <h1 className={`text-xl font-bold transition-opacity duration-300 ${sidebarOpen ? 'hidden' : 'opacity-100 block'}`}>AD</h1>
        </div>

        <nav className="flex-1 px-4 py-6 space-y-2 overflow-y-auto">
          {navItems.map((item) => (
            <NavLink
              key={item.name}
              to={item.path}
              className={({ isActive }) =>
                `flex items-center p-3 rounded-lg transition-colors duration-200 
                ${isActive ? 'bg-blue-600 text-white shadow-md' : 'text-gray-300 hover:bg-gray-700'} 
                ${sidebarOpen ? 'justify-start' : 'justify-center'}
                `
              }
            >
              <item.icon />
              <span className={`ml-4 transition-opacity duration-300 ${sidebarOpen ? 'opacity-100' : 'opacity-0 hidden'}`}>{item.name}</span>
            </NavLink>
          ))}
        </nav>

        {/* User Info / Logout */}
        <div className="p-4 border-t border-gray-700">
          <p className={`text-sm font-semibold transition-opacity duration-300 ${sidebarOpen ? 'opacity-100' : 'opacity-0 hidden'}`}>
            Welcome, {user?.username || 'Admin'}
          </p>
          <button
            onClick={handleLogout}
            className="mt-2 w-full flex items-center p-3 text-sm text-red-300 bg-gray-700 rounded-lg hover:bg-red-700 hover:text-white transition-colors duration-200"
          >
            <LogoutIcon />
            <span className={`ml-4 transition-opacity duration-300 ${sidebarOpen ? 'opacity-100' : 'opacity-0 hidden'}`}>Log Out</span>
          </button>
        </div>
      </div>

      {/* Main Content Area */}
      <div className={`flex flex-col flex-1 transition-all duration-300 ease-in-out ${mainContentMargin}`}>
        {/* Header */}
        <header className="flex items-center justify-between h-16 bg-white shadow p-4">
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="text-gray-500 hover:text-gray-700 focus:outline-none"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16"></path></svg>
          </button>
          <h2 className="text-xl font-semibold text-gray-800">Administrator View</h2>
        </header>

        {/* Page Content */}
        <main className="p-6 overflow-y-auto flex-1">
          {children}
        </main>

        {/* Footer (Optional, simple placeholder) */}
        <footer className="h-10 bg-white border-t border-gray-200 flex items-center justify-center text-sm text-gray-500">
          &copy; {new Date().getFullYear()} Admin Dashboard
        </footer>
      </div>
    </div>
  );
};

export default AdminLayout;