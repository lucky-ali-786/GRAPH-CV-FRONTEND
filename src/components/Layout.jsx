import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useAuth } from '../context/AuthContext';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ShieldCheck, GitCompare, MessageSquare, LayoutDashboard } from 'lucide-react';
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

const CORE_AUDIT_ITEMS = [
  { path: '/evaluate', aliases: ['/ats-match'], label: 'ATS Scorecard', desc: 'Deterministic metrics and role fit', icon: AnimatedScanJdIcon },
  { path: '/enhance', aliases: ['/enhancer'], label: 'JD Tailor & LaTeX', desc: 'Zero-hallucination rewrites and snippets', icon: AnimatedGraphNodesIcon },
  { path: '/audit-proof', aliases: [], label: 'Proof Auditor', desc: 'Live URL and GitHub claim checks', icon: ShieldCheck },
];

const STRATEGY_PREP_ITEMS = [
  { path: '/compare', aliases: [], label: 'Version Compare', desc: 'Side-by-side A/B resume deltas', icon: GitCompare },
  { path: '/interview-brief', aliases: [], label: 'Interview Brief', desc: 'Cross-examination and outreach', icon: MessageSquare },
  { path: '/roast', aliases: ['/roaster'], label: 'Direct Critique', desc: 'Candid phrasing and impact audit', icon: AnimatedRoastIcon },
];

function NavLinkItem({ to, label, icon: Icon, active, animated = true }) {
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
        {...(animated ? { hovered } : {})}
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

function NavGroupDropdown({ label, items, isOpen, onToggle, onClose, pathname }) {
  const groupActive = items.some(
    (item) => pathname === item.path || (item.aliases && item.aliases.includes(pathname))
  );

  return (
    <div className="relative">
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={isOpen}
        className={`relative py-4 inline-flex items-center gap-1 text-[13.5px] font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors duration-200 ${
          groupActive || isOpen ? 'text-ink' : 'text-ink-secondary hover:text-ink'
        }`}
      >
        <span>{label}</span>
        <AnimatedChevronDownIcon
          size={13}
          open={isOpen}
          className={groupActive ? 'text-brand' : 'text-ink-muted'}
        />
        {groupActive && (
          <motion.span
            layoutId="activeNavUnderline"
            transition={{ duration: DURATION.surface, ease: EASE_OUT }}
            className="absolute inset-x-0 bottom-0 h-[2px] rounded-full bg-brand"
          />
        )}
      </button>

      <AnimatePresence>
        {isOpen && (
          <>
            <div className="fixed inset-0 z-10" onClick={onClose} aria-hidden="true" />
            <motion.div
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 4 }}
              transition={{ duration: DURATION.ui, ease: EASE_OUT }}
              className="absolute left-0 top-full mt-1 w-72 rounded-2xl glass-elevated p-2 z-20 flex flex-col gap-0.5"
            >
              {items.map((item) => {
                const Icon = item.icon;
                const active =
                  pathname === item.path || (item.aliases && item.aliases.includes(pathname));
                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    onClick={onClose}
                    className={`flex items-start gap-3 px-3 py-2.5 rounded-xl transition-colors duration-150 ${
                      active
                        ? 'bg-brand-soft border border-brand-border/60'
                        : 'hover:bg-black/[0.05] dark:hover:bg-white/[0.07] border border-transparent'
                    }`}
                  >
                    <span className="w-7 h-7 rounded-lg glass-input flex items-center justify-center shrink-0 mt-0.5">
                      <Icon size={14} className={active ? 'text-brand' : 'text-ink-secondary'} />
                    </span>
                    <div className="min-w-0">
                      <p className="text-[13px] font-medium text-ink">{item.label}</p>
                      <p className="text-[11.5px] text-ink-muted leading-snug mt-0.5">{item.desc}</p>
                    </div>
                  </Link>
                );
              })}
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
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
  const [openGroup, setOpenGroup] = useState(null);
  const [isMobileNavOpen, setIsMobileNavOpen] = useState(false);
  const [logoutHovered, setLogoutHovered] = useState(false);
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const historyOptions = [
    { id: 'dashboard', path: '/history', label: 'Unified History', icon: AnimatedHistoryIcon },
    { id: 'my-resumes', path: '/my-resumes', label: 'My Resumes', icon: AnimatedResumeIcon },
    { id: 'ats-match-history', path: '/ats-match-history', label: 'Alignment History', icon: AnimatedHistoryIcon },
    { id: 'enhancer-history', path: '/enhancer-history', label: 'Enhancement History', icon: AnimatedHistoryIcon },
    { id: 'roaster-history', path: '/roaster-history', label: 'Critique History', icon: AnimatedHistoryIcon },
    { id: 'contact', path: '/contact', label: 'Contact', icon: AnimatedMailIcon },
  ];

  const handleLogout = () => {
    logout();
    navigate('/');
    setIsMenuOpen(false);
    setOpenGroup(null);
    setIsMobileNavOpen(false);
  };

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
            {location.pathname === '/' && !user && (
              <a
                href="#how-it-works"
                className="relative py-4 text-[13.5px] font-medium text-ink-secondary hover:text-ink whitespace-nowrap shrink-0 transition-colors duration-150"
              >
                How it works
              </a>
            )}
            <NavGroupDropdown
              label="Core Audit"
              items={CORE_AUDIT_ITEMS}
              isOpen={openGroup === 'core'}
              onToggle={() => {
                setIsMenuOpen(false);
                setOpenGroup((prev) => (prev === 'core' ? null : 'core'));
              }}
              onClose={() => setOpenGroup(null)}
              pathname={location.pathname}
            />
            <NavGroupDropdown
              label="Strategy & Prep"
              items={STRATEGY_PREP_ITEMS}
              isOpen={openGroup === 'strategy'}
              onToggle={() => {
                setIsMenuOpen(false);
                setOpenGroup((prev) => (prev === 'strategy' ? null : 'strategy'));
              }}
              onClose={() => setOpenGroup(null)}
              pathname={location.pathname}
            />
            <NavLinkItem
              to="/resume-builder"
              label="LaTeX Editor"
              icon={AnimatedLatexIcon}
              active={isRouteActive('/resume-builder')}
            />
            {user && (
              <NavLinkItem
                to="/dashboard"
                label="Dashboard"
                icon={LayoutDashboard}
                animated={false}
                active={isRouteActive('/dashboard') || isRouteActive('/history')}
              />
            )}
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <PaperThemeToggle />

            {user && !user.isPro && (
              <div className="hidden sm:inline-flex">
                <GlassButton
                  as={Link}
                  to="/upgrade"
                  variant="secondary"
                  size="xs"
                >
                  <span className="font-mono tabular-nums text-ink-secondary">{user.credits ?? 0} credits</span>
                  <span className="text-ink-muted" aria-hidden="true">·</span>
                  <span className="text-ink">Upgrade</span>
                </GlassButton>
              </div>
            )}

            {user && user.isPro && (
              <span className="hidden sm:inline-flex items-center h-8 px-3 rounded-[11px] border border-hairline glass-surface font-mono text-xs font-medium text-ink whitespace-nowrap">
                Pro
              </span>
            )}

            {user ? (
              <div className="relative">
                <GlassButton
                  variant="secondary"
                  size="sm"
                  onClick={() => {
                    setOpenGroup(null);
                    setIsMenuOpen((prev) => !prev);
                  }}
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

            <div className="lg:hidden inline-flex">
              <GlassButton
                variant="secondary"
                size="icon-sm"
                onClick={() => setIsMobileNavOpen((prev) => !prev)}
                aria-expanded={isMobileNavOpen}
                aria-label={isMobileNavOpen ? 'Close navigation menu' : 'Open navigation menu'}
                icon={({ hovered }) => (
                  <AnimatedMenuIcon size={16} isOpen={isMobileNavOpen} hovered={hovered} />
                )}
              />
            </div>
          </div>
        </div>

        <AnimatePresence>
          {isMobileNavOpen && (
            <motion.div
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: DURATION.ui, ease: EASE_OUT }}
              className="lg:hidden border-t border-hairline px-4 py-4 flex flex-col gap-4 max-h-[80vh] overflow-y-auto"
            >
              <div className="flex flex-col gap-1">
                <span className="px-3 font-mono text-[10.5px] uppercase tracking-wider text-ink-muted mb-1">
                  Core Audit
                </span>
                {CORE_AUDIT_ITEMS.map((item) => {
                  const Icon = item.icon;
                  const active = isRouteActive(item.path) || item.aliases.includes(location.pathname);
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
              </div>

              <div className="flex flex-col gap-1 pt-3 border-t border-hairline">
                <span className="px-3 font-mono text-[10.5px] uppercase tracking-wider text-ink-muted mb-1">
                  Strategy &amp; Prep
                </span>
                {STRATEGY_PREP_ITEMS.map((item) => {
                  const Icon = item.icon;
                  const active = isRouteActive(item.path) || item.aliases.includes(location.pathname);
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
              </div>

              <div className="flex flex-col gap-1 pt-3 border-t border-hairline">
                <Link
                  to="/resume-builder"
                  onClick={() => setIsMobileNavOpen(false)}
                  className={`flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors duration-150 ${
                    isRouteActive('/resume-builder')
                      ? 'glass-input text-ink'
                      : 'text-ink-secondary hover:text-ink hover:bg-black/[0.05] dark:hover:bg-white/[0.07]'
                  }`}
                >
                  <AnimatedLatexIcon size={15} className={isRouteActive('/resume-builder') ? 'text-brand' : 'text-ink-muted'} />
                  <span>LaTeX Editor</span>
                </Link>
                {user && (
                  <Link
                    to="/dashboard"
                    onClick={() => setIsMobileNavOpen(false)}
                    className={`flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors duration-150 ${
                      isRouteActive('/dashboard') || isRouteActive('/history')
                        ? 'glass-input text-ink'
                        : 'text-ink-secondary hover:text-ink hover:bg-black/[0.05] dark:hover:bg-white/[0.07]'
                    }`}
                  >
                    <LayoutDashboard size={15} className={isRouteActive('/dashboard') || isRouteActive('/history') ? 'text-brand' : 'text-ink-muted'} />
                    <span>Dashboard &amp; History</span>
                  </Link>
                )}
                <Link
                  to="/contact"
                  onClick={() => setIsMobileNavOpen(false)}
                  className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium text-ink-secondary hover:text-ink hover:bg-black/[0.05] dark:hover:bg-white/[0.07] transition-colors duration-150"
                >
                  <AnimatedMailIcon size={15} className="text-ink-muted" />
                  <span>Contact</span>
                </Link>
              </div>

              {!user && (
                <div className="grid grid-cols-2 gap-2 pt-3 border-t border-hairline">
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
            <Link to="/evaluate" className="hover:text-ink transition-colors duration-150">
              ATS Scorecard
            </Link>
            <Link to="/enhance" className="hover:text-ink transition-colors duration-150">
              JD Tailor
            </Link>
            <Link to="/audit-proof" className="hover:text-ink transition-colors duration-150">
              Proof Auditor
            </Link>
            <Link to="/compare" className="hover:text-ink transition-colors duration-150">
              Compare
            </Link>
            <Link to="/interview-brief" className="hover:text-ink transition-colors duration-150">
              Interview Brief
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
