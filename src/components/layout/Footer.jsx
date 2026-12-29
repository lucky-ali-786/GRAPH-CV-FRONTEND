import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowUp, ArrowUpRight } from 'lucide-react';
import GraphCVLogo from '../brand/GraphCVLogo';
import TextHoverEffect from '../ui/TextHoverEffect';
import AnimatedIcon from '../ui/AnimatedIcon';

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
    <footer className="relative z-10 border-t border-white/[0.08] bg-[#0A0D0C] overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-14 pb-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10 pb-12">
          <div className="flex flex-col gap-4">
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

          <div className="flex flex-col gap-3">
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

          <div className="flex flex-col gap-3">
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

          <div className="flex flex-col gap-3">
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
      </div>

      <div className="max-w-7xl mx-auto px-2 sm:px-6 -mt-2 sm:-mt-4">
        <TextHoverEffect text="GRAPH CV" />
      </div>

      <div className="border-t border-white/[0.06]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-[#5C6963]">
          <span>© 2026 Graph CV. Built for modern job seekers.</span>
          <div className="flex items-center gap-5">
            <Link to="/contact" className="hover:text-[#EDEDED] transition-colors duration-150">
              Contact
            </Link>
            <button
              type="button"
              onClick={scrollToTop}
              className="group inline-flex items-center gap-1.5 hover:text-[#EDEDED] transition-colors duration-150 cursor-pointer"
            >
              <span>Back to top</span>
              <AnimatedIcon icon={ArrowUp} effect="nudge-up" size={12} strokeWidth={1.65} />
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
