import React, { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Menu,
  X,
  ChevronDown,
  FileCode2,
  User,
  History,
  LogOut,
  Sparkles,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import GraphCVLogo from '../brand/GraphCVLogo';

const PRIMARY_LINKS = [
  { label: 'Home', to: '/' },
  { label: 'Contact', to: '/contact' },
  { label: 'ATS Score Evaluator', to: '/evaluate' },
  { label: 'Roaster', to: '/roast' },
  { label: 'Enhancer', to: '/enhance' },
];

const WORKSPACE_MENU_LINKS = [
  { label: 'LaTeX Studio', to: '/latex', icon: FileCode2 },
  { label: 'Profile & Vault', to: '/profile', icon: User },
  { label: 'Run History', to: '/history', icon: History },
];

export default function SiteNavbar() {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    setMobileOpen(false);
    setMenuOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const onPointerDown = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setMenuOpen(false);
      }
    };
    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        setMenuOpen(false);
        setMobileOpen(false);
      }
    };
    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, []);

  useEffect(() => {
    if (!mobileOpen) return undefined;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [mobileOpen]);

  const handleLogout = async () => {
    setMenuOpen(false);
    setMobileOpen(false);
    await logout();
    navigate('/');
  };

  const creditsLabel =
    user?.plan === 'PRO'
      ? 'PRO'
      : `${user?.credits ?? 0} Credits`;

  const displayName = user?.name || user?.username || (user?.email ? user.email.split('@')[0] : 'Account');
  const initials = displayName
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || '')
    .join('');

  const mobileDrawer =
    typeof document !== 'undefined'
      ? createPortal(
          <AnimatePresence>
            {mobileOpen && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.18 }}
                onClick={() => setMobileOpen(false)}
                className="fixed inset-0 z-[9999] lg:hidden bg-black/75 backdrop-blur-sm flex justify-end"
              >
                <motion.aside
                  initial={{ x: '100%' }}
                  animate={{ x: 0 }}
                  exit={{ x: '100%' }}
                  transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                  onClick={(e) => e.stopPropagation()}
                  className="w-full max-w-[320px] h-dvh bg-[#0D1210] border-l border-white/[0.08] flex flex-col"
                >
                  <div className="h-16 px-5 border-b border-white/[0.08] flex items-center justify-between shrink-0">
                    <GraphCVLogo size="sm" />
                    <button
                      type="button"
                      onClick={() => setMobileOpen(false)}
                      aria-label="Close navigation menu"
                      className="h-8 w-8 rounded-lg border border-white/[0.1] bg-[#111614] text-[#8E9994] hover:text-[#EDEDED] inline-flex items-center justify-center cursor-pointer"
                    >
                      <X size={16} strokeWidth={1.65} />
                    </button>
                  </div>

                  <div className="flex-1 overflow-y-auto px-4 py-5 flex flex-col gap-6">
                    <div className="flex flex-col gap-1">
                      {PRIMARY_LINKS.map((item) => {
                        const active = location.pathname === item.to;
                        return (
                          <Link
                            key={item.to}
                            to={item.to}
                            className={`px-3.5 py-2.5 rounded-lg font-sans text-[14px] font-medium transition-colors duration-150 ${
                              active
                                ? 'bg-[#3ECF8E] text-[#06130E] font-semibold'
                                : 'text-[#8E9994] hover:bg-[#18201D] hover:text-[#EDEDED]'
                            }`}
                          >
                            {item.label}
                          </Link>
                        );
                      })}
                    </div>

                    <div className="border-t border-white/[0.08] pt-5 flex flex-col gap-1">
                      <span className="px-3.5 pb-1.5 font-mono text-[10.5px] uppercase tracking-[0.1em] text-[#5C6963]">
                        Workspace
                      </span>
                      {WORKSPACE_MENU_LINKS.map((item) => {
                        const Icon = item.icon;
                        const active = location.pathname === item.to;
                        return (
                          <Link
                            key={item.to}
                            to={item.to}
                            className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-lg font-sans text-[14px] font-medium transition-colors duration-150 ${
                              active
                                ? 'bg-[#18201D] text-[#3ECF8E] border border-[#3ECF8E]/25'
                                : 'text-[#8E9994] hover:bg-[#18201D] hover:text-[#EDEDED]'
                            }`}
                          >
                            <Icon size={15} strokeWidth={1.65} />
                            <span>{item.label === 'Run History' ? 'History' : item.label}</span>
                          </Link>
                        );
                      })}
                    </div>
                  </div>

                  <div className="p-4 border-t border-white/[0.08] flex flex-col gap-2.5 shrink-0">
                    {user ? (
                      <>
                        <div className="flex items-center justify-between px-3 py-2 rounded-lg bg-[#111614] border border-white/[0.08]">
                          <span className="text-xs text-[#EDEDED] truncate">{displayName}</span>
                          <span className="font-mono text-[11px] text-[#3ECF8E] tabular-nums shrink-0">
                            {creditsLabel}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={handleLogout}
                          className="h-10 w-full rounded-lg bg-rose-500/10 border border-rose-500/25 text-rose-400 text-sm font-medium inline-flex items-center justify-center gap-2 cursor-pointer"
                        >
                          <LogOut size={15} strokeWidth={1.65} />
                          <span>Sign Out</span>
                        </button>
                      </>
                    ) : (
                      <>
                        <Link
                          to="/login"
                          className="h-10 w-full rounded-lg border border-white/[0.1] bg-[#070A09] text-[#EDEDED] text-sm font-medium inline-flex items-center justify-center"
                        >
                          Sign In
                        </Link>
                        <Link
                          to="/register"
                          className="h-10 w-full rounded-lg bg-[#3ECF8E] text-[#06130E] text-sm font-semibold inline-flex items-center justify-center"
                        >
                          Get Started
                        </Link>
                      </>
                    )}
                  </div>
                </motion.aside>
              </motion.div>
            )}
          </AnimatePresence>,
          document.body
        )
      : null;

  return (
    <>
      <header className="sticky top-0 z-40 h-16 bg-[#0A0D0C]/85 backdrop-blur-xl border-b border-white/[0.08]">
        <div className="max-w-7xl h-full mx-auto px-4 sm:px-6 flex items-center justify-between gap-4">
          <Link to="/" className="shrink-0 focus-visible:rounded-lg">
            <GraphCVLogo size="sm" />
          </Link>

          <nav
            aria-label="Primary navigation"
            className="hidden lg:flex items-center gap-1"
          >
            {PRIMARY_LINKS.map((item) => {
              const active = location.pathname === item.to;
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  className={`relative font-sans text-[13.5px] font-medium px-3 py-1.5 rounded-lg whitespace-nowrap transition-colors duration-150 ${
                    active ? 'text-[#EDEDED]' : 'text-[#8E9994] hover:text-[#EDEDED]'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="nav-active-pill"
                      transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                      className="absolute inset-0 rounded-lg bg-[#18201D] border border-[#3ECF8E]/25"
                    />
                  )}
                  <span className="relative z-10">{item.label}</span>
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-2.5 shrink-0">
            {user ? (
              <>
                <Link
                  to="/latex"
                  className={`hidden sm:inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border font-sans text-[13px] font-medium whitespace-nowrap transition-colors duration-150 ${
                    location.pathname === '/latex'
                      ? 'bg-[#18201D] border-[#3ECF8E]/40 text-[#3ECF8E]'
                      : 'bg-[#070A09] border-white/[0.1] text-[#EDEDED] hover:border-[#3ECF8E]/35'
                  }`}
                >
                  <FileCode2 size={13.5} strokeWidth={1.65} className="text-[#3ECF8E]" />
                  <span>LaTeX Studio</span>
                </Link>

                <div className="relative hidden lg:block" ref={dropdownRef}>
                  <button
                    type="button"
                    onClick={() => setMenuOpen((prev) => !prev)}
                    aria-expanded={menuOpen}
                    aria-haspopup="menu"
                    className="h-9 pl-1.5 pr-2.5 rounded-lg bg-[#111614] border border-white/[0.08] hover:border-[#3ECF8E]/35 inline-flex items-center gap-2 text-[13px] font-medium text-[#EDEDED] cursor-pointer transition-colors duration-150"
                  >
                    <span className="w-6 h-6 rounded-md bg-[#18201D] border border-[#3ECF8E]/25 flex items-center justify-center font-mono text-[10px] font-semibold text-[#3ECF8E]">
                      {initials || 'U'}
                    </span>
                    <span className="max-w-[104px] truncate">{displayName}</span>
                    <ChevronDown
                      size={13}
                      strokeWidth={1.65}
                      className={`text-[#8E9994] transition-transform duration-150 ${
                        menuOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>

                  <AnimatePresence>
                    {menuOpen && (
                      <motion.div
                        role="menu"
                        initial={{ opacity: 0, y: 6, scale: 0.98 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 4, scale: 0.98 }}
                        transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
                        className="absolute right-0 mt-2 w-60 bg-[#111614] border border-white/[0.1] shadow-[0_24px_60px_-20px_rgba(0,0,0,0.9)] rounded-xl p-1.5 z-50"
                      >
                        <div className="px-3 py-2 border-b border-white/[0.08] mb-1">
                          <p className="text-xs font-medium text-[#EDEDED] truncate">{displayName}</p>
                          {user.email && (
                            <p className="font-mono text-[10.5px] text-[#5C6963] truncate mt-0.5">
                              {user.email}
                            </p>
                          )}
                        </div>

                        <div className="px-3 py-2 mb-1 rounded-lg bg-[#070A09] border border-white/[0.06] flex items-center justify-between">
                          <span className="inline-flex items-center gap-1.5 font-mono text-[10.5px] uppercase tracking-[0.08em] text-[#8E9994]">
                            <Sparkles size={11} strokeWidth={1.65} className="text-[#3ECF8E]" />
                            Credits
                          </span>
                          <span className="font-mono text-xs font-medium text-[#3ECF8E] tabular-nums">
                            {creditsLabel}
                          </span>
                        </div>

                        <Link
                          role="menuitem"
                          to="/profile"
                          className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-[13px] font-medium transition-colors duration-150 ${
                            location.pathname === '/profile'
                              ? 'bg-[#18201D] text-[#3ECF8E]'
                              : 'text-[#8E9994] hover:bg-[#18201D] hover:text-[#EDEDED]'
                          }`}
                        >
                          <User size={14} strokeWidth={1.65} />
                          <span>Profile &amp; Vault</span>
                        </Link>

                        <Link
                          role="menuitem"
                          to="/history"
                          className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-[13px] font-medium transition-colors duration-150 ${
                            location.pathname === '/history'
                              ? 'bg-[#18201D] text-[#3ECF8E]'
                              : 'text-[#8E9994] hover:bg-[#18201D] hover:text-[#EDEDED]'
                          }`}
                        >
                          <History size={14} strokeWidth={1.65} />
                          <span>Run History</span>
                        </Link>

                        <div className="border-t border-white/[0.08] mt-1 pt-1">
                          <button
                            type="button"
                            role="menuitem"
                            onClick={handleLogout}
                            className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-[13px] font-medium text-rose-400 hover:bg-rose-500/10 cursor-pointer transition-colors duration-150"
                          >
                            <LogOut size={14} strokeWidth={1.65} />
                            <span>Sign Out</span>
                          </button>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </>
            ) : (
              <div className="hidden lg:flex items-center gap-2.5">
                <Link
                  to="/login"
                  className="h-9 px-3 rounded-lg font-sans text-[13.5px] font-medium text-[#8E9994] hover:text-[#EDEDED] hover:bg-[#18201D] inline-flex items-center transition-colors duration-150 whitespace-nowrap"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  className="h-9 px-4 rounded-lg bg-[#3ECF8E] text-[#06130E] hover:bg-[#4AD99A] font-sans text-[13.5px] font-semibold inline-flex items-center transition-colors duration-150 whitespace-nowrap"
                >
                  Get Started
                </Link>
              </div>
            )}

            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden h-9 w-9 rounded-lg border border-white/[0.1] bg-[#111614] hover:border-[#3ECF8E]/30 text-[#EDEDED] inline-flex items-center justify-center cursor-pointer transition-colors duration-150"
            >
              <Menu size={17} strokeWidth={1.65} />
            </button>
          </div>
        </div>
      </header>

      {mobileDrawer}
    </>
  );
}
