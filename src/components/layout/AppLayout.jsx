import React from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import SiteNavbar from './SiteNavbar';
import { ActiveJobsBar } from '../../context/JobQueueContext';

export default function AppLayout({ children }) {
  const { pathname } = useLocation();
  const isLatexStudio = pathname.startsWith('/latex');

  return (
    <div className="relative min-h-screen bg-[#0A0D0C] text-[#EDEDED] flex flex-col">
      <div aria-hidden="true" className="obsidian-ambient" />

      <SiteNavbar />

      <main
        className={`relative z-10 flex-1 w-full mx-auto px-4 sm:px-6 ${
          isLatexStudio ? 'max-w-[1560px] py-4 md:py-5' : 'max-w-7xl py-7 md:py-9'
        }`}
      >
        <ActiveJobsBar />
        {children ?? <Outlet />}
      </main>
    </div>
  );
}
