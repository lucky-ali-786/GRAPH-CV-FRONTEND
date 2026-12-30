import React from 'react';
import { Outlet } from 'react-router-dom';
import SiteNavbar from './SiteNavbar';
import { ActiveJobsBar } from '../../context/JobQueueContext';
import { GridContainer } from '../ui/GridLayout';

export default function AppLayout({ children }) {
  return (
    <div className="relative min-h-screen bg-[#0A0D0C] text-[#EDEDED] flex flex-col overflow-x-clip">
      <div aria-hidden="true" className="obsidian-ambient" />

      <SiteNavbar />

      <main className="relative z-10 flex-1 flex flex-col">
        <GridContainer className="flex-1 flex flex-col">
          <ActiveJobsBar />
          {children ?? <Outlet />}
        </GridContainer>
      </main>
    </div>
  );
}
