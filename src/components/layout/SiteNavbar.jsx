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
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import GraphCVLogo from '../brand/GraphCVLogo';
import SignOutDialog from '../ui/SignOutDialog';
import AnimatedIcon from '../ui/AnimatedIcon';
import GridButton from '../ui/GridButton';

const PRIMARY_LINKS = [
  { label: 'ATS Evaluator', to: '/evaluate' },
  { label: 'Enhancer', to: '/enhance' },
  { label: 'Roaster', to: '/roast' },
  { label: 'Open Source', to: '/open-source' },
  { label: 'Contact', to: '/contact' },
];

const MOBILE_NAV_LINKS = [
  { label: 'Home', to: '/' },
  ...PRIMARY_LINKS,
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
  const [signOutOpen, setSignOutOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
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
      if (event.key === 'Escape' && !signOutOpen) {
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
  }, [signOutOpen]);

  useEffect(() => {
    if (!mobileOpen) return undefined;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [mobileOpen]);

  const requestSignOut = () => {
    setMenuOpen(false);
    setMobileOpen(false);
    setSignOutOpen(true);
  };

  const confirmSignOut = async () => {
    setSigningOut(true);
    try {
      await logout();
      setSignOutOpen(false);
      navigate('/', { replace: true });
    } finally {
      setSigningOut(false);
    }
  };

  const displayName = user?.name || (user?.email ? user.email.split('@')[0] : 'Account');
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
                    <Link
                      to="/"
                      aria-label="Graph CV Home"
                      className="shrink-0 cursor-pointer rounded-md transition-opacity duration-150 hover:opacity-85"
                    >
                      <GraphCVLogo size="sm" />
                    </Link>
                    <GridButton
                      variant="icon"
                      size="sm"
                      onClick={() => setMobileOpen(false)}
                      aria-label="Close navigation menu"
                      leftIcon={X}
                      leftIconEffect="close"
                    />
                  </div>

                  <div className="flex-1 overflow-y-auto px-4 py-5 flex flex-col gap-6">
                    <div className="flex flex-col gap-1">
                      {MOBILE_NAV_LINKS.map((item) => {
                        const active = location.pathname === item.to;
                        return (
                          <Link
                            key={item.to}
                            to={item.to}
                            className={`px-3.5 py-2.5 rounded-lg font-sans text-[14px] font-medium cursor-pointer transition-colors duration-150 ${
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
                            className={`group flex items-center gap-2.5 px-3.5 py-2.5 rounded-lg font-sans text-[14px] font-medium transition-colors duration-150 ${
                              active
                                ? 'bg-[#18201D] text-[#3ECF8E] border border-[#3ECF8E]/25'
                                : 'text-[#8E9994] hover:bg-[#18201D] hover:text-[#EDEDED]'
                            }`}
                          >
                            <AnimatedIcon
                              icon={Icon}
                              effect={item.to === '/latex' ? 'file' : 'pop'}
                              size={15}
                              strokeWidth={1.65}
                            />
                            <span>{item.label === 'Run History' ? 'History' : item.label}</span>
                          </Link>
                        );
                      })}
                    </div>
                  </div>

                  <div className="p-4 border-t border-white/[0.08] flex flex-col gap-2.5 shrink-0">
                    {user ? (
                      <>
                        <div className="flex flex-col gap-0.5 px-3 py-2 rounded-lg bg-[#111614] border border-white/[0.08]">
                          <span className="text-xs font-medium text-[#EDEDED] truncate">{displayName}</span>
                          {user.email && (
                            <span className="font-mono text-[10.5px] text-[#5C6963] truncate">
                              {user.email}
                            </span>
                          )}
                        </div>
                        <GridButton
                          variant="danger"
                          size="md"
                          fullWidth
                          onClick={requestSignOut}
                          leftIcon={LogOut}
                          leftIconEffect="logout"
                        >
                          Sign Out
                        </GridButton>
                      </>
                    ) : (
                      <>
                        <GridButton
                          as={Link}
                          to="/login"
                          variant="secondary"
                          size="md"
                          fullWidth
                        >
                          Sign In
                        </GridButton>
                        <GridButton
                          as={Link}
                          to="/register"
                          variant="glass"
                          size="md"
                          fullWidth
                        >
                          Get Started
                        </GridButton>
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
      <header className="sticky top-0 z-40 h-16 bg-[#0A0D0C]/85 backdrop-blur-md border-b border-white/[0.07]">
        <div className="max-w-[1280px] h-full mx-auto sm:border-x sm:border-white/[0.07] px-4 sm:px-6 flex items-center justify-between gap-4">
          <Link
            to="/"
            aria-label="Graph CV Home"
            className="shrink-0 cursor-pointer rounded-md transition-opacity duration-150 hover:opacity-85 focus-visible:outline focus-visible:outline-1 focus-visible:outline-[#3ECF8E] focus-visible:outline-offset-2"
          >
            <GraphCVLogo size="sm" />
          </Link>

          <nav
            aria-label="Primary navigation"
            className="hidden lg:flex items-center gap-1.5"
          >
            {PRIMARY_LINKS.map((item) => {
              const active = location.pathname === item.to;
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  className={`relative font-sans text-sm font-medium px-3 py-1.5 rounded-md whitespace-nowrap cursor-pointer transition-colors duration-150 ${
                    active
                      ? 'text-[#EDEDED] bg-white/[0.05]'
                      : 'text-[#8E9994] hover:text-[#EDEDED] hover:bg-white/[0.03]'
                  }`}
                >
                  <span className="relative z-10">{item.label}</span>
                  {active && (
                    <motion.span
                      layoutId="nav-active-indicator"
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                      className="absolute left-2 right-2 bottom-0 h-[2px] bg-[#3ECF8E]"
                    />
                  )}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-2.5 shrink-0">
            {user ? (
              <>
                <GridButton
                  as={Link}
                  to="/latex"
                  variant={location.pathname === '/latex' ? 'glass' : 'secondary'}
                  size="sm"
                  leftIcon={FileCode2}
                  leftIconEffect="file"
                  className="hidden sm:inline-flex h-9"
                >
                  LaTeX Studio
                </GridButton>

                <div className="relative hidden lg:block" ref={dropdownRef}>
                  <button
                    type="button"
                    onClick={() => setMenuOpen((prev) => !prev)}
                    aria-expanded={menuOpen}
                    aria-haspopup="menu"
                    className="group relative h-9 pl-1.5 pr-2.5 rounded-[4px] bg-[#111614] border border-white/[0.1] shadow-[inset_0_1px_0_0_rgba(255,255,255,0.05)] hover:border-[#3ECF8E]/45 inline-flex items-center gap-2 text-[13px] font-medium text-[#EDEDED] cursor-pointer transition-[border-color,background-color] duration-150"
                  >
                    <span aria-hidden="true" className="pointer-events-none absolute -top-px -left-px w-[5px] h-[5px] border-t border-l border-white/25 group-hover:border-[#3ECF8E]" />
                    <span aria-hidden="true" className="pointer-events-none absolute -bottom-px -right-px w-[5px] h-[5px] border-b border-r border-white/25 group-hover:border-[#3ECF8E]" />
                    <span className="w-6 h-6 rounded-[3px] bg-[#18201D] border border-[#3ECF8E]/25 flex items-center justify-center font-mono text-[10px] font-semibold text-[#3ECF8E]">
                      {initials || 'U'}
                    </span>
                    <span className="max-w-[120px] truncate">{displayName}</span>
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

                        <Link
                          role="menuitem"
                          to="/profile"
                          className={`group flex items-center gap-2.5 px-3 py-2 rounded-lg text-[13px] font-medium transition-colors duration-150 ${
                            location.pathname === '/profile'
                              ? 'bg-[#18201D] text-[#3ECF8E]'
                              : 'text-[#8E9994] hover:bg-[#18201D] hover:text-[#EDEDED]'
                          }`}
                        >
                          <AnimatedIcon icon={User} effect="pop" size={14} strokeWidth={1.65} />
                          <span>Profile &amp; Vault</span>
                        </Link>

                        <Link
                          role="menuitem"
                          to="/history"
                          className={`group flex items-center gap-2.5 px-3 py-2 rounded-lg text-[13px] font-medium transition-colors duration-150 ${
                            location.pathname === '/history'
                              ? 'bg-[#18201D] text-[#3ECF8E]'
                              : 'text-[#8E9994] hover:bg-[#18201D] hover:text-[#EDEDED]'
                          }`}
                        >
                          <AnimatedIcon icon={History} effect="pop" size={14} strokeWidth={1.65} />
                          <span>Run History</span>
                        </Link>

                        <div className="border-t border-white/[0.08] mt-1 pt-1">
                          <button
                            type="button"
                            role="menuitem"
                            onClick={requestSignOut}
                            className="group w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-[13px] font-medium text-[#F43F5E] hover:bg-[#F43F5E]/10 cursor-pointer transition-colors duration-150"
                          >
                            <AnimatedIcon icon={LogOut} effect="logout" size={14} strokeWidth={1.65} />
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
                <GridButton as={Link} to="/login" variant="secondary" size="sm" className="h-9 px-3.5">
                  Sign In
                </GridButton>
                <GridButton as={Link} to="/register" variant="glass" size="sm" className="h-9 px-4">
                  Get Started
                </GridButton>
              </div>
            )}

            <GridButton
              variant="icon"
              size="md"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation menu"
              leftIcon={Menu}
              leftIconEffect="pop"
              className="lg:hidden"
            />
          </div>
        </div>
      </header>

      {mobileDrawer}

      <SignOutDialog
        isOpen={signOutOpen}
        onClose={() => setSignOutOpen(false)}
        onConfirm={confirmSignOut}
        isLoading={signingOut}
      />
    </>
  );
}
