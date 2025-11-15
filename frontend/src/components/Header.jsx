import { Link, useLocation } from 'react-router-dom';
import { ShoppingCart, User, Heart, Bell, Menu } from 'lucide-react'; // Updated icons
import { useStore } from '../store/useStore';
import { useState } from 'react';

export default function Header() {
  const { cart, user } = useStore();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();

  // Calculate cart count (logic retained from your original component)
  const cartItemsCount = cart.reduce((total, item) => total + item.quantity, 0);

  // Navigation data array
  const navLinks = [
    { to: "/", label: "Home" },
    { to: "/products", label: "Collections" }, // Changed from Shop
    { to: "/products?featured=true", label: "Featured" }, // Changed from New
  ];

  // Helper function to determine if a link is active
  const isActive = (path) => location.pathname === path || location.search.includes(path.split('?')[1]);

  return (
    <header className="bg-white sticky top-0 z-50 shadow-sm h-[50px] flex items-center">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
        <div className="flex justify-between items-center h-[50px]">

          {/* Left Section: Menu Button (for Mobile) and Logo */}
          <div className="flex items-center space-x-4">
            <button
              className="md:hidden p-2 hover:bg-gray-100 rounded-full transition-colors"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-expanded={mobileMenuOpen}
              aria-label="Toggle mobile menu"
            >
              <Menu className="w-5 h-5 text-black" />
            </button>
            <Link to="/" className="text-xl font-extrabold tracking-widest text-black uppercase">
                FASHION
            </Link>
          </div>

          {/* Center Section: Desktop Navigation */}
          <nav className="hidden md:flex items-center space-x-10">
            {navLinks.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                className={`text-sm font-medium tracking-[2.00px] leading-[normal] uppercase py-1 transition duration-150 ease-in-out ${
                  isActive(link.to)
                    ? 'text-black border-b-2 border-black'
                    : 'text-gray-600 hover:text-black hover:border-b-2 hover:border-gray-300'
                }`}
              >
                {link.label}
              </Link>
            ))}
          </nav>

          {/* Right Section: Icons and Cart Button (styled like the new design) */}
          <div className="flex items-center space-x-2 sm:space-x-3">

            {/* Favorites Icon (Black) */}
            <button
              className="w-[40px] h-[40px] rounded-full flex items-center justify-center hover:bg-gray-100 transition-colors hidden sm:flex"
              aria-label="Favorites"
            >
              <Heart className="w-5 h-5 text-black" />
            </button>

            {/* Cart Button (Black Pill) */}
            <Link
              to="/cart"
              className="h-[40px] bg-black rounded-[20px] hover:bg-gray-800 transition-colors flex items-center px-3 relative"
              aria-label="Shopping cart"
            >
              <ShoppingCart className="w-5 h-5 text-white mr-2" />
              <span className="font-medium text-white text-xs tracking-[2.00px] leading-[normal] uppercase hidden sm:inline">
                Cart
              </span>
              {cartItemsCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-red-600 text-white text-xs font-medium rounded-full w-5 h-5 flex items-center justify-center ring-2 ring-white">
                  {cartItemsCount}
                </span>
              )}
            </Link>

            {/* Notifications Icon (Black) */}
            <button
              className="w-[40px] h-[40px] rounded-full flex items-center justify-center hover:bg-gray-100 transition-colors hidden sm:flex"
              aria-label="Notifications"
            >
              <Bell className="w-5 h-5 text-black" />
            </button>

            {/* User Account Icon (Black Pill Style) */}
            {user ? (
                <Link to="/profile" className="w-[40px] h-[40px] bg-black rounded-full flex items-center justify-center hover:bg-gray-800 transition-colors">
                    <User className="w-5 h-5 text-white" />
                </Link>
            ) : (
                <Link to="/login" className="w-[40px] h-[40px] bg-black rounded-full flex items-center justify-center hover:bg-gray-800 transition-colors">
                    <User className="w-5 h-5 text-white" />
                </Link>
            )}
          </div>
        </div>

        {/* Mobile Menu (Logic retained from your original component) */}
        {mobileMenuOpen && (
          <nav className="md:hidden py-2 border-t border-gray-100">
            {navLinks.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                className={`block px-4 py-3 text-sm font-medium transition duration-150 ease-in-out ${
                  isActive(link.to) ? 'bg-gray-50 text-black' : 'text-gray-700 hover:bg-gray-50 hover:text-black'
                }`}
                onClick={() => setMobileMenuOpen(false)}
              >
                {link.label}
              </Link>
            ))}
          </nav>
        )}
      </div>
    </header>
  );
}