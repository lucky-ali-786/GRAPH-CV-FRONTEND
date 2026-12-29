import React from 'react';
import { Outlet } from 'react-router-dom';
import SiteNavbar from './SiteNavbar';
import { ActiveJobsBar } from '../../context/JobQueueContext';

export default function AppLayout({ children }) {
  return (
    <div className="relative min-h-screen bg-[#0A0D0C] text-[#EDEDED] flex flex-col">
      <div aria-hidden="true" className="obsidian-ambient" />

      <SiteNavbar />

      <main className="relative z-10 flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 py-7 md:py-9">
        <ActiveJobsBar />
        {children ?? <Outlet />}
      </main>
    </div>
  );
}
