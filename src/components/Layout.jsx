import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useAuth } from '../context/AuthContext';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import GraphCvLogo from './brand/GraphCvLogo';
import { PaperThemeToggle } from './theme/PaperThemeTransition';
import GlassButton from './ui/GlassButton';
import { EASE_SILKY, DURATION } from '../lib/motion';
import {
  AnimatedScanJdIcon,
  AnimatedGraphNodesIcon,
  AnimatedRoastIcon,
  AnimatedLatexIcon,
  AnimatedResumeIcon,
  AnimatedHistoryIcon,
  AnimatedUserIcon,
  AnimatedLogoutIcon,
  AnimatedChevronDownIcon,
  AnimatedMenuIcon,
  AnimatedMailIcon,
} from './icons/AnimatedIcons';

const EASE_OUT = EASE_SILKY;

function NavLinkItem({ to, label, icon: Icon, active }) {
  const [hovered, setHovered] = useState(false);

  return (
    <Link
      to={to}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className={`relative py-4 inline-flex items-center gap-1.5 text-[13.5px] font-medium whitespace-nowrap shrink-0 transition-colors duration-200 ${
        active ? 'text-ink' : 'text-ink-secondary hover:text-ink'
      }`}
    >
      <Icon
        size={14}
        hovered={hovered}
        className={active ? 'text-brand' : 'text-ink-muted'}
      />
      <span>{label}</span>
      {active && (
        <motion.span
          layoutId="activeNavUnderline"
          transition={{ duration: DURATION.surface, ease: EASE_OUT }}
          className="absolute inset-x-0 bottom-0 h-[2px] rounded-full bg-brand"
        />
      )}
    </Link>
  );
}

function MenuActionLink({ to, label, icon: Icon, onClick }) {
  const [hovered, setHovered] = useState(false);

  return (
    <Link
      to={to}
      onClick={onClick}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className="flex items-center gap-2.5 mx-1.5 px-3 py-2 rounded-[10px] text-[13.5px] font-normal text-ink-secondary hover:text-ink hover:bg-black/[0.05] dark:hover:bg-white/[0.07] transition-colors duration-200"
    >
      <Icon size={14} hovered={hovered} className="text-ink-muted shrink-0" />
      <span>{label}</span>
    </Link>
  );
}

export default function Layout({ children }) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isMobileNavOpen, setIsMobileNavOpen] = useState(false);
  const [logoutHovered, setLogoutHovered] = useState(false);
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const historyOptions = [
    { id: 'my-resumes', path: '/my-resumes', label: 'My Resumes', icon: AnimatedResumeIcon },
    { id: 'roaster-history', path: '/roaster-history', label: 'Roast History', icon: AnimatedHistoryIcon },
    { id: 'enhancer-history', path: '/enhancer-history', label: 'Enhancement History', icon: AnimatedHistoryIcon },
    { id: 'ats-match-history', path: '/ats-match-history', label: 'Alignment History', icon: AnimatedHistoryIcon },
  ];

  const handleLogout = () => {
    logout();
    navigate('/');
    setIsMenuOpen(false);
    setIsMobileNavOpen(false);
  };

  const navItems = [
    { path: '/ats-match', label: 'ATS Match', icon: AnimatedScanJdIcon },
    { path: '/enhancer', label: 'Enhancer', icon: AnimatedGraphNodesIcon },
    { path: '/roaster', label: 'Roaster', icon: AnimatedRoastIcon },
    { path: '/resume-builder', label: 'LaTeX Editor', icon: AnimatedLatexIcon },
    { path: '/contact', label: 'Contact', icon: AnimatedMailIcon },
  ];

  const isRouteActive = (path) => location.pathname === path;

  return (
    <div className="relative min-h-screen flex flex-col text-ink overflow-x-clip">
      <div aria-hidden="true" className="ambient-backdrop" />

      <header className="sticky top-0 z-50 border-b border-hairline glass-elevated">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-15 flex items-center justify-between gap-4 sm:gap-6">
          <Link
            to="/"
            className="inline-flex items-center whitespace-nowrap shrink-0 focus-visible:rounded-lg"
          >
            <GraphCvLogo size={26} />
          </Link>

          <nav aria-label="Primary" className="hidden lg:flex items-center gap-6">
            {location.pathname === '/' && (
              <a
                href="#how-it-works"
                className="relative py-4 text-[13.5px] font-medium text-ink-secondary hover:text-ink whitespace-nowrap shrink-0 transition-colors duration-150"
              >
                How it works
              </a>
            )}
            {navItems.map((item) => (
              <NavLinkItem
                key={item.path}
                to={item.path}
                label={item.label}
                icon={item.icon}
                active={isRouteActive(item.path)}
              />
            ))}
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <PaperThemeToggle />

            {user && !user.isPro && (
              <GlassButton
                as={Link}
                to="/upgrade"
                variant="secondary"
                size="xs"
                className="hidden sm:inline-flex"
              >
                <span className="font-mono tabular-nums text-ink-secondary">{user.credits ?? 0} credits</span>
                <span className="text-ink-muted" aria-hidden="true">·</span>
                <span className="text-ink">Upgrade</span>
              </GlassButton>
            )}

            {user && user.isPro && (
              <span className="hidden sm:inline-flex items-center h-8 px-3 rounded-[11px] border border-hairline glass-surface text-xs font-medium text-ink whitespace-nowrap">
                Pro
              </span>
            )}

            {user ? (
              <div className="relative">
                <GlassButton
                  variant="secondary"
                  size="sm"
                  onClick={() => setIsMenuOpen((prev) => !prev)}
                  aria-expanded={isMenuOpen}
                  aria-label="Open account menu"
                  className="!pl-2 !pr-2.5 !h-9"
                  icon={({ hovered }) => (
                    <span className="w-5 h-5 rounded-md glass-input flex items-center justify-center shrink-0">
                      <AnimatedUserIcon size={12} hovered={hovered} className="text-ink-secondary" />
                    </span>
                  )}
                  iconRight={({ hovered }) => (
                    <AnimatedChevronDownIcon
                      size={13}
                      open={isMenuOpen}
                      hovered={hovered}
                      className="text-ink-muted"
                    />
                  )}
                >
                  <span className="hidden sm:inline max-w-[120px] truncate text-[13px]">
                    {user.name}
                  </span>
                </GlassButton>

                <AnimatePresence>
                  {isMenuOpen && (
                    <>
                      <div
                        className="fixed inset-0 z-10"
                        onClick={() => setIsMenuOpen(false)}
                        aria-hidden="true"
                      />
                      <motion.div
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 4 }}
                        transition={{ duration: DURATION.ui, ease: EASE_OUT }}
                        className="absolute right-0 mt-2 w-60 rounded-2xl glass-elevated py-2 z-20"
                      >
                        <div className="px-4 py-2.5 border-b border-hairline mb-1.5 flex flex-col gap-1.5">
                          <span className="text-[13.5px] font-medium text-ink truncate">{user.name}</span>
                          <div className="flex items-center justify-between text-xs">
                            <span className="text-ink-muted">Credits</span>
                            <span className="font-mono tabular-nums font-medium text-ink">
                              {user.isPro ? 'Unlimited' : user.credits ?? 0}
                            </span>
                          </div>
                          {!user.isPro && (
                            <GlassButton
                              as={Link}
                              to="/upgrade"
                              variant="primary"
                              size="xs"
                              fullWidth
                              onClick={() => setIsMenuOpen(false)}
                              className="mt-1"
                            >
                              Upgrade to Pro
                            </GlassButton>
                          )}
                        </div>

                        {historyOptions.map((opt) => (
                          <MenuActionLink
                            key={opt.id}
                            to={opt.path}
                            label={opt.label}
                            icon={opt.icon}
                            onClick={() => setIsMenuOpen(false)}
                          />
                        ))}

                        <div className="h-px bg-hairline my-1.5" />

                        <button
                          type="button"
                          onClick={handleLogout}
                          onMouseEnter={() => setLogoutHovered(true)}
                          onMouseLeave={() => setLogoutHovered(false)}
                          className="w-[calc(100%-12px)] mx-1.5 flex items-center gap-2.5 px-3 py-2 rounded-[10px] text-[13.5px] font-medium text-danger hover:bg-danger-soft transition-colors duration-150 cursor-pointer"
                        >
                          <AnimatedLogoutIcon size={14} hovered={logoutHovered} className="shrink-0" />
                          <span>Sign out</span>
                        </button>
                      </motion.div>
                    </>
                  )}
                </AnimatePresence>
              </div>
            ) : (
              <div className="hidden sm:flex items-center gap-2">
                <GlassButton as={Link} to="/login" variant="ghost" size="sm">
                  Log in
                </GlassButton>
                <GlassButton as={Link} to="/signup" variant="primary" size="sm">
                  Sign up
                </GlassButton>
              </div>
            )}

            <GlassButton
              variant="secondary"
              size="icon-sm"
              onClick={() => setIsMobileNavOpen((prev) => !prev)}
              aria-expanded={isMobileNavOpen}
              aria-label={isMobileNavOpen ? 'Close navigation menu' : 'Open navigation menu'}
              className="lg:hidden"
              icon={({ hovered }) => (
                <AnimatedMenuIcon size={16} isOpen={isMobileNavOpen} hovered={hovered} />
              )}
            />
          </div>
        </div>

        <AnimatePresence>
          {isMobileNavOpen && (
            <motion.div
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: DURATION.ui, ease: EASE_OUT }}
              className="lg:hidden border-t border-hairline px-4 py-3 flex flex-col gap-1"
            >
              {location.pathname === '/' && (
                <a
                  href="#how-it-works"
                  onClick={() => setIsMobileNavOpen(false)}
                  className="px-3 py-2.5 rounded-xl text-sm font-medium text-ink-secondary hover:text-ink hover:bg-black/[0.05] dark:hover:bg-white/[0.07] transition-colors duration-150"
                >
                  How it works
                </a>
              )}
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = isRouteActive(item.path);
                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    onClick={() => setIsMobileNavOpen(false)}
                    className={`flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors duration-150 ${
                      active
                        ? 'glass-input text-ink'
                        : 'text-ink-secondary hover:text-ink hover:bg-black/[0.05] dark:hover:bg-white/[0.07]'
                    }`}
                  >
                    <Icon size={15} className={active ? 'text-brand' : 'text-ink-muted'} />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
              {!user && (
                <div className="grid grid-cols-2 gap-2 pt-3 mt-2 border-t border-hairline">
                  <GlassButton
                    as={Link}
                    to="/login"
                    variant="secondary"
                    size="sm"
                    onClick={() => setIsMobileNavOpen(false)}
                  >
                    Log in
                  </GlassButton>
                  <GlassButton
                    as={Link}
                    to="/signup"
                    variant="primary"
                    size="sm"
                    onClick={() => setIsMobileNavOpen(false)}
                  >
                    Sign up
                  </GlassButton>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      <main className="relative z-10 flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 py-8 md:py-10">
        {children}
      </main>

      <footer className="relative z-10 border-t border-hairline glass-elevated mt-auto">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div className="inline-flex items-center gap-2.5 text-xs text-ink-muted">
            <GraphCvLogo size={22} wordmarkClassName="text-xs" />
          </div>

          <nav aria-label="Footer" className="flex flex-wrap items-center gap-5 text-[13px] font-medium text-ink-secondary">
            <Link to="/" className="hover:text-ink transition-colors duration-150">
              Overview
            </Link>
            <Link to="/ats-match" className="hover:text-ink transition-colors duration-150">
              ATS Match
            </Link>
            <Link to="/enhancer" className="hover:text-ink transition-colors duration-150">
              Enhancer
            </Link>
            <Link to="/roaster" className="hover:text-ink transition-colors duration-150">
              Roaster
            </Link>
            <Link to="/resume-builder" className="hover:text-ink transition-colors duration-150">
              LaTeX Editor
            </Link>
            <Link to="/contact" className="hover:text-ink transition-colors duration-150">
              Contact
            </Link>
          </nav>
        </div>
      </footer>
    </div>
  );
}
