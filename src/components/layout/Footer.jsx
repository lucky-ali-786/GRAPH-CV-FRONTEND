import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowUp, ArrowUpRight } from 'lucide-react';
import GraphCVLogo from '../brand/GraphCVLogo';
import TextHoverEffect from '../ui/TextHoverEffect';
import AnimatedIcon from '../ui/AnimatedIcon';
import { GridContainer, CornerCrosshairs } from '../ui/GridLayout';
import GridButton from '../ui/GridButton';

const WORKSPACE_LINKS = [
  { label: 'Profile & Vault', to: '/profile' },
  { label: 'ATS Score Evaluator', to: '/evaluate' },
  { label: 'Resume Enhancer', to: '/enhance' },
  { label: 'LaTeX Editor', to: '/latex' },
  { label: 'Resume Roaster', to: '/roast' },
];

const PRODUCT_LINKS = [
  { label: 'Home', to: '/' },
  { label: 'Features', to: '/#features' },
  { label: 'Run History', to: '/history' },
];

export default function Footer() {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="relative z-10 border-t border-white/[0.07] bg-[#0A0D0C] overflow-x-clip">
      <GridContainer className="relative">
        <CornerCrosshairs />

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 divide-y md:divide-y-0 md:divide-x divide-white/[0.07] border-b border-white/[0.07]">
          <div className="px-5 sm:px-6 py-10 flex flex-col gap-4">
            <Link to="/" className="w-fit focus-visible:rounded-lg">
              <GraphCVLogo size="md" />
            </Link>
            <p className="text-[13px] text-[#8E9994] leading-relaxed max-w-[235px]">
              Your one-stop workspace to score, sharpen, and export tailored resumes.
            </p>
            <span className="font-mono text-[11px] text-[#3ECF8E]">
              All tools ready
            </span>
          </div>

          <div className="px-5 sm:px-6 py-10 flex flex-col gap-3">
            <span className="font-mono text-[11px] uppercase tracking-wider text-[#5C6963]">
              Workspace
            </span>
            <ul className="flex flex-col gap-2.5 text-[13px]">
              {WORKSPACE_LINKS.map((item) => (
                <li key={item.to}>
                  <Link
                    to={item.to}
                    className="text-[#8E9994] hover:text-[#EDEDED] transition-colors duration-150"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="px-5 sm:px-6 py-10 flex flex-col gap-3">
            <span className="font-mono text-[11px] uppercase tracking-wider text-[#5C6963]">
              Product
            </span>
            <ul className="flex flex-col gap-2.5 text-[13px]">
              {PRODUCT_LINKS.map((item) => (
                <li key={item.to}>
                  <Link
                    to={item.to}
                    className="text-[#8E9994] hover:text-[#EDEDED] transition-colors duration-150"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="px-5 sm:px-6 py-10 flex flex-col gap-3">
            <span className="font-mono text-[11px] uppercase tracking-wider text-[#5C6963]">
              Connect
            </span>
            <ul className="flex flex-col gap-2.5 text-[13px]">
              <li>
                <Link
                  to="/contact"
                  className="text-[#8E9994] hover:text-[#EDEDED] transition-colors duration-150"
                >
                  Contact Us
                </Link>
              </li>
              <li>
                <a
                  href="https://github.com/lucky-ali-786"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group inline-flex items-center gap-1 text-[#8E9994] hover:text-[#EDEDED] transition-colors duration-150"
                >
                  <span>GitHub</span>
                  <AnimatedIcon icon={ArrowUpRight} effect="external" size={12} strokeWidth={1.65} className="opacity-70" />
                </a>
              </li>
              <li>
                <a
                  href="https://linkedin.com/in/lucky-ali-82b499331"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group inline-flex items-center gap-1 text-[#8E9994] hover:text-[#EDEDED] transition-colors duration-150"
                >
                  <span>LinkedIn</span>
                  <AnimatedIcon icon={ArrowUpRight} effect="external" size={12} strokeWidth={1.65} className="opacity-70" />
                </a>
              </li>
              <li>
                <Link
                  to="/contact?topic=bug"
                  className="text-[#8E9994] hover:text-[#EDEDED] transition-colors duration-150"
                >
                  Report an Issue
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="px-2 sm:px-6 pt-4 pb-2 border-b border-white/[0.07] overflow-hidden">
          <TextHoverEffect text="GRAPH CV" />
        </div>

        <div className="relative px-5 sm:px-6 py-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-[#5C6963]">
          <CornerCrosshairs />
          <span>© 2026 Graph CV. Built for modern job seekers.</span>
          <div className="flex items-center gap-5">
            <Link to="/contact" className="hover:text-[#EDEDED] transition-colors duration-150">
              Contact
            </Link>
            <GridButton
              variant="secondary"
              size="sm"
              onClick={scrollToTop}
              rightIcon={ArrowUp}
              rightIconEffect="nudge-up"
              className="font-mono text-[11px]"
            >
              Back to top
            </GridButton>
          </div>
        </div>
      </GridContainer>
    </footer>
  );
}
