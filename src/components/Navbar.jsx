import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { Car, Plus, ShieldCheck, LogOut, User, Sun, Moon } from 'lucide-react';

export default function Navbar() {
  const { user, profile, signOut } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await signOut();
    navigate('/');
  };

  return (
    <header className="sticky top-0 z-40 bg-white/85 dark:bg-obsidian/85 backdrop-blur-md border-b border-zinc-200 dark:border-white/10 transition-colors">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-2">
        <Link
          to="/"
          className="flex items-center gap-2 font-extrabold text-zinc-900 dark:text-white text-sm sm:text-lg tracking-tight whitespace-nowrap shrink-0"
        >
          <span className="w-8 h-8 rounded-lg bg-gold/20 flex items-center justify-center shrink-0">
            <Car className="w-4 h-4 sm:w-5 sm:h-5 text-gold" />
          </span>
          <span>
            ApexMotors <span className="hidden sm:inline text-gold">Bungoma</span>
          </span>
        </Link>

        <nav className="flex items-center gap-1.5 sm:gap-3 shrink-0">
          <Link
            to="/"
            className="hidden sm:inline-block px-3 py-2 text-xs font-semibold text-zinc-600 dark:text-zinc-300 hover:text-zinc-900 dark:hover:text-white whitespace-nowrap"
          >
            Inventory
          </Link>

          {user && (
            <Link
              to="/my-listings"
              className="hidden sm:inline-block px-2 sm:px-3 py-2 text-xs font-semibold text-zinc-600 dark:text-zinc-300 hover:text-zinc-900 dark:hover:text-white whitespace-nowrap"
            >
              My Listings
            </Link>
          )}

          {profile?.role === 'admin' && (
            <Link
              to="/admin"
              className="inline-flex items-center gap-1 px-2 sm:px-3 py-2 rounded-xl bg-amber-500/15 border border-amber-500/30 text-amber-600 dark:text-amber-400 text-xs font-bold whitespace-nowrap"
            >
              <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
              <span className="hidden sm:inline">Admin</span>
            </Link>
          )}

          {/* Theme Toggle */}
          <button
            onClick={toggleTheme}
            aria-label="Toggle theme"
            className="p-2 rounded-xl bg-zinc-100 dark:bg-white/5 hover:bg-zinc-200 dark:hover:bg-white/10 border border-zinc-200 dark:border-white/10 text-zinc-700 dark:text-zinc-200 transition-colors shrink-0"
          >
            {theme === 'dark' ? (
              <Sun className="w-4 h-4 text-gold" />
            ) : (
              <Moon className="w-4 h-4" />
            )}
          </button>

          {!user ? (
            <Link
              to="/auth"
              className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-2 rounded-xl bg-zinc-100 dark:bg-white/5 hover:bg-zinc-200 dark:hover:bg-white/10 border border-zinc-200 dark:border-white/10 text-xs font-semibold text-zinc-900 dark:text-white whitespace-nowrap shrink-0"
            >
              <User className="w-3.5 h-3.5 text-gold shrink-0" />
              <span>Sign In</span>
            </Link>
          ) : (
            <button
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 px-2 sm:px-3 py-2 rounded-xl bg-zinc-100 dark:bg-white/5 hover:bg-red-500/15 border border-zinc-200 dark:border-white/10 text-xs font-semibold text-zinc-700 dark:text-zinc-300 hover:text-red-500 dark:hover:text-red-400 whitespace-nowrap shrink-0"
            >
              <LogOut className="w-3.5 h-3.5 shrink-0" />
              <span className="hidden sm:inline">Log Out</span>
            </button>
          )}

          <Link
            to="/sell"
            className="inline-flex items-center gap-1 px-2.5 sm:px-3.5 py-2 rounded-xl bg-gold hover:bg-yellow-400 text-obsidian text-xs font-bold shadow-sm whitespace-nowrap shrink-0"
          >
            <Plus className="w-4 h-4 shrink-0" />
            <span className="hidden sm:inline">List Car</span>
            <span className="sm:hidden">List</span>
          </Link>
        </nav>
      </div>
    </header>
  );
}