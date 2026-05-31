import React, { useContext, useState, useEffect } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { CartContext } from '../context/CartContext';
import { ShoppingBag, User, LogOut, Compass, Palette, Menu, X, Heart, Flower2, Sun, Moon } from 'lucide-react';
import UserInitials from './UserInitials';

const Navbar = () => {
  const { user, logout } = useContext(AuthContext);
  const { getCartCount } = useContext(CartContext);
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);

  const [theme, setTheme] = useState(localStorage.getItem('theme') || 'light');

  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    localStorage.setItem('theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prev => prev === 'light' ? 'dark' : 'light');
  };

  const handleLogout = () => {
    logout();
    setUserDropdownOpen(false);
    navigate('/');
  };

  const activeStyle = ({ isActive }) =>
    `relative text-terracotta-600 dark:text-terracotta-400 font-semibold px-1 py-1 transition-all after:content-[''] after:absolute after:left-0 after:bottom-0 after:h-[2.5px] after:w-full after:bg-terracotta-600 dark:after:bg-terracotta-400 after:rounded-full after:scale-x-100`;

  const inactiveStyle = () =>
    `relative text-craft-600 dark:text-craft-400 hover:text-craft-950 dark:hover:text-white font-medium px-1 py-1 transition-all after:content-[''] after:absolute after:left-0 after:bottom-0 after:h-[2.5px] after:w-full after:bg-terracotta-600 dark:after:bg-terracotta-400 after:rounded-full after:scale-x-0 hover:after:scale-x-100 after:transition-transform after:duration-300`;

  return (
    <nav class="sticky top-0 z-40 w-full bg-white/75 dark:bg-craft-950/80 backdrop-blur-lg border-b border-craft-100 dark:border-craft-900 shadow-sm transition-all duration-300">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="flex items-center justify-between h-20">
          
          {/* Logo Section */}
          <div class="flex-shrink-0 flex items-center">
            <Link to="/" class="flex items-center gap-2.5 group">
              <div class="w-10 h-10 rounded-xl bg-gradient-to-tr from-amber-600 via-orange-500 to-yellow-500 flex items-center justify-center shadow-md shadow-amber-600/10 group-hover:scale-105 transition-transform duration-300">
                <Flower2 class="w-6 h-6 text-white animate-spin-slow" />
              </div>
              <span class="text-2xl font-bold tracking-tight bg-gradient-to-r from-craft-900 to-craft-700 dark:from-white dark:to-craft-200 bg-clip-text text-transparent font-sans">
                Artisan <span class="text-terracotta-600 dark:text-terracotta-400 font-semibold">Alley</span>
              </span>
            </Link>
          </div>

          {/* Navigation Links */}
          <div class="hidden md:flex items-center gap-8">
            <NavLink to="/" class={activeStyle}>Home</NavLink>
            <NavLink to="/shop" class={({ isActive }) => isActive ? activeStyle({ isActive }) : inactiveStyle()}>Shop Catalog</NavLink>
          </div>

          {/* Action Icons (Cart, Auth) */}
          <div class="hidden md:flex items-center gap-5">
            {/* Theme Toggle Icon */}
            <button
              onClick={toggleTheme}
              class="p-2.5 rounded-xl hover:bg-craft-50 dark:hover:bg-craft-900 text-craft-600 dark:text-craft-400 hover:text-craft-900 dark:hover:text-white transition-all cursor-pointer"
              title="Toggle Theme"
            >
              {theme === 'light' ? (
                <Moon class="w-6 h-6 hover:rotate-12 transition-transform duration-350" />
              ) : (
                <Sun class="w-6 h-6 hover:rotate-45 transition-transform duration-350" />
              )}
            </button>

            {/* Cart Icon */}
            <Link to={user ? "/cart" : "/auth?redirect=cart"} class="relative p-2.5 rounded-xl hover:bg-craft-50 dark:hover:bg-craft-900 text-craft-600 dark:text-craft-400 hover:text-craft-900 dark:hover:text-white transition-all group">
              <ShoppingBag class="w-6.5 h-6.5 group-hover:scale-105 transition-transform duration-300" />
              {getCartCount() > 0 && (
                <span class="absolute top-1 right-1 min-w-5 h-5 px-1 bg-terracotta-600 text-white text-[11px] font-bold rounded-full flex items-center justify-center animate-pulse">
                  {getCartCount()}
                </span>
              )}
            </Link>

            {/* User Profile / Dropdown */}
            {user ? (
              <div class="relative">
                <button
                  onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                  class="flex items-center gap-2 p-1 rounded-full hover:bg-craft-50 transition-colors focus:outline-none cursor-pointer"
                >
                  <UserInitials name={user.name} />
                  <div class="text-left hidden lg:block pr-2">
                    <p class="text-xs text-craft-400 font-medium capitalize">{user.role}</p>
                    <p class="text-sm font-semibold text-craft-800 -mt-1 leading-tight">{user.name.split(' ')[0]}</p>
                  </div>
                </button>

                {/* Dropdown Card */}
                {userDropdownOpen && (
                  <div class="absolute right-0 mt-3 w-56 glass-panel rounded-2xl p-2 shadow-2xl animate-fade-up z-50">
                    <div class="px-4 py-3 border-b border-craft-100">
                      <p class="text-xs text-craft-400 font-medium">Signed in as</p>
                      <p class="text-sm font-semibold text-craft-800 truncate">{user.name}</p>
                    </div>
                    <div class="py-1">
                      {user.role === 'artisan' ? (
                        <Link
                          to="/dashboard/artisan"
                          onClick={() => setUserDropdownOpen(false)}
                          class="flex items-center gap-3 px-4 py-3 text-sm text-craft-700 hover:bg-craft-50 rounded-xl transition-all"
                        >
                          <Palette class="w-4 h-4 text-terracotta-500" />
                          Artisan Dashboard
                        </Link>
                      ) : (
                        <Link
                          to="/dashboard/customer"
                          onClick={() => setUserDropdownOpen(false)}
                          class="flex items-center gap-3 px-4 py-3 text-sm text-craft-700 hover:bg-craft-50 rounded-xl transition-all"
                        >
                          <User class="w-4 h-4 text-terracotta-500" />
                          Customer Dashboard
                        </Link>
                      )}
                    </div>
                    <div class="border-t border-craft-100 pt-1">
                      <button
                        onClick={handleLogout}
                        class="flex items-center gap-3 w-full text-left px-4 py-3 text-sm text-red-600 hover:bg-red-50 rounded-xl transition-all font-semibold cursor-pointer"
                      >
                        <LogOut class="w-4 h-4" />
                        Log Out
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <Link
                to="/auth"
                class="btn-primary py-2 px-5 text-sm"
              >
                <User class="w-4 h-4" />
                Sign In
              </Link>
            )}
          </div>

          {/* Mobile Menu Button */}
          <div class="flex items-center md:hidden gap-3">
            {/* Mobile Theme Toggle */}
            <button
              onClick={toggleTheme}
              class="p-2 text-craft-600 dark:text-craft-400 hover:text-craft-900 dark:hover:text-white transition-all cursor-pointer"
            >
              {theme === 'light' ? (
                <Moon class="w-6 h-6" />
              ) : (
                <Sun class="w-6 h-6" />
              )}
            </button>

            {/* Mobile Cart */}
            <Link to={user ? "/cart" : "/auth?redirect=cart"} class="relative p-2.5 text-craft-600 dark:text-craft-400">
              <ShoppingBag class="w-6.5 h-6.5" />
              {getCartCount() > 0 && (
                <span class="absolute top-1 right-1 w-5 h-5 bg-terracotta-600 text-white text-[11px] font-bold rounded-full flex items-center justify-center">
                  {getCartCount()}
                </span>
              )}
            </Link>

            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              class="p-2 text-craft-600 dark:text-craft-400 hover:text-craft-900 dark:hover:text-white rounded-xl hover:bg-craft-50 dark:hover:bg-craft-900"
            >
              {mobileMenuOpen ? <X class="w-6 h-6" /> : <Menu class="w-6 h-6" />}
            </button>
          </div>

        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div class="md:hidden bg-white dark:bg-craft-950 border-b border-craft-100 dark:border-craft-900 py-4 px-6 animate-fade-up transition-colors duration-305">
          <div class="flex flex-col gap-4">
            <Link
              to="/"
              onClick={() => setMobileMenuOpen(false)}
              class="text-lg font-semibold text-craft-700 dark:text-craft-300 hover:text-terracotta-600 dark:hover:text-terracotta-400 transition-colors"
            >
              Home
            </Link>
            <Link
              to="/shop"
              onClick={() => setMobileMenuOpen(false)}
              class="text-lg font-semibold text-craft-700 dark:text-craft-300 hover:text-terracotta-600 dark:hover:text-terracotta-400 transition-colors"
            >
              Shop Catalog
            </Link>
            
            <div class="border-t border-craft-100 pt-4 flex flex-col gap-4">
              {user ? (
                <>
                  <div class="flex items-center gap-3">
                    <UserInitials name={user.name} />
                    <div>
                      <p class="text-sm font-semibold text-craft-800">{user.name}</p>
                      <p class="text-xs text-craft-400 capitalize">{user.role}</p>
                    </div>
                  </div>
                  {user.role === 'artisan' ? (
                    <Link
                      to="/dashboard/artisan"
                      onClick={() => setMobileMenuOpen(false)}
                      class="text-sm font-semibold text-terracotta-600 hover:text-terracotta-700 transition-colors"
                    >
                      Artisan Dashboard
                    </Link>
                  ) : (
                    <Link
                      to="/dashboard/customer"
                      onClick={() => setMobileMenuOpen(false)}
                      class="text-sm font-semibold text-terracotta-600 hover:text-terracotta-700 transition-colors"
                    >
                      Customer Dashboard
                    </Link>
                  )}
                  <button
                    onClick={handleLogout}
                    class="flex items-center gap-2 text-sm text-red-600 font-semibold text-left cursor-pointer"
                  >
                    <LogOut class="w-4 h-4" />
                    Log Out
                  </button>
                </>
              ) : (
                <Link
                  to="/auth"
                  onClick={() => setMobileMenuOpen(false)}
                  class="btn-primary w-full text-center"
                >
                  <User class="w-4 h-4" />
                  Sign In
                </Link>
              )}
            </div>
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
