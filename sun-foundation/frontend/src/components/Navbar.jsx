import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Menu, X, Search, GraduationCap, UserCheck, Shield } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { GlobalSearchModal } from './ui/GlobalSearchModal';

const NAV_LINKS = [
  { to: '/', label: 'Home' },
  { to: '/about', label: 'About Us' },
  { to: '/courses', label: 'Courses' },
  { to: '/admissions', label: 'Admissions' },
  { to: '/faculty', label: 'Faculty' },
  { to: '/placements', label: 'Placements' },
  { to: '/news-events', label: 'News & Events' },
  { to: '/contact', label: 'Contact' },
];

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const { user } = useAuth();

  const portalTarget = user
    ? user.role === 'student'
      ? '/student'
      : '/admin'
    : '/portal/login';

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur-sm">
        {/* Top institutional utility bar */}
        <div className="bg-[#09192b] text-slate-200 text-xs">
          <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-1.5 sm:px-6 lg:px-8">
            <p className="truncate">
              Sun Foundation – World Class Skill Centre (WCSC) • India
            </p>
            <div className="hidden sm:flex items-center gap-4">
              <Link to="/admissions#track" className="hover:text-white transition-colors">
                Track Application
              </Link>
              <span className="text-slate-600">|</span>
              <Link to="/portal/login" className="hover:text-white transition-colors">
                Student &amp; Staff Portal
              </Link>
            </div>
          </div>
        </div>

        {/* Main navigation */}
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
          <Link to="/" className="flex items-center gap-3 shrink-0 group">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#0f2942] text-white shadow-sm group-hover:bg-[#163b5f] transition-colors">
              <GraduationCap className="h-5 w-5" />
            </div>
            <div>
              <span className="block text-sm font-bold tracking-tight text-[#0f2942] sm:text-base leading-tight">
                Sun Foundation
              </span>
              <span className="block text-[11px] font-medium uppercase tracking-wider text-slate-500">
                World Class Skill Centre
              </span>
            </div>
          </Link>

          <nav className="hidden lg:flex items-center gap-1" aria-label="Main navigation">
            {NAV_LINKS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) =>
                  `rounded-md px-3 py-2 text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-slate-100 text-[#0f2942] font-semibold'
                      : 'text-slate-600 hover:bg-slate-50 hover:text-[#0f2942]'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-2 text-xs font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition-colors"
              aria-label="Open global search"
            >
              <Search className="h-4 w-4" />
              <span className="hidden xl:inline">Search</span>
            </button>

            <Link
              to={portalTarget}
              className="hidden sm:inline-flex items-center gap-1.5 rounded-lg border border-[#0f2942]/20 bg-white px-3 py-2 text-sm font-semibold text-[#0f2942] hover:bg-slate-50 transition-colors"
            >
              {user ? (
                user.role === 'student' ? (
                  <>
                    <UserCheck className="h-4 w-4" />
                    Student Portal
                  </>
                ) : (
                  <>
                    <Shield className="h-4 w-4" />
                    Admin Console
                  </>
                )
              ) : (
                'Portal Login'
              )}
            </Link>

            <Link
              to="/admissions"
              className="hidden sm:inline-flex items-center rounded-lg bg-[#0f2942] px-3.5 py-2 text-sm font-semibold text-white hover:bg-[#163b5f] transition-colors shadow-xs"
            >
              Apply Now
            </Link>

            <button
              type="button"
              onClick={() => setMobileOpen(!mobileOpen)}
              className="inline-flex lg:hidden items-center justify-center rounded-lg border border-slate-200 p-2 text-slate-700 hover:bg-slate-50"
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileOpen}
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Mobile navigation drawer */}
        {mobileOpen && (
          <div className="lg:hidden border-t border-slate-200 bg-white px-4 py-4 space-y-1">
            {NAV_LINKS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `block rounded-lg px-3 py-2.5 text-sm font-medium ${
                    isActive
                      ? 'bg-slate-100 text-[#0f2942] font-semibold'
                      : 'text-slate-700 hover:bg-slate-50'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
            <div className="pt-3 mt-3 border-t border-slate-100 flex flex-col gap-2">
              <Link
                to={portalTarget}
                onClick={() => setMobileOpen(false)}
                className="w-full text-center rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-[#0f2942]"
              >
                {user ? 'Open Dashboard' : 'Portal Login'}
              </Link>
              <Link
                to="/admissions"
                onClick={() => setMobileOpen(false)}
                className="w-full text-center rounded-lg bg-[#0f2942] px-4 py-2 text-sm font-semibold text-white"
              >
                Apply Now
              </Link>
            </div>
          </div>
        )}
      </header>

      <GlobalSearchModal open={searchOpen} onClose={() => setSearchOpen(false)} />
    </>
  );
}
