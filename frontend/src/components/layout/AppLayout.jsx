import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { Header } from './Header';
import { cn } from '../../utils/cn';

export function AppLayout() {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="min-h-screen bg-[#F8FAFC] dark:bg-navy-900 transition-colors duration-200">
      <Sidebar
        isCollapsed={isCollapsed}
        setIsCollapsed={setIsCollapsed}
        mobileOpen={mobileOpen}
        setMobileOpen={setMobileOpen}
      />
      <Header
        isCollapsed={isCollapsed}
        onOpenMobileMenu={() => setMobileOpen(true)}
      />

      <main
        className={cn(
          'transition-all duration-200 ease-in-out p-4 sm:p-6 lg:p-8 min-h-[calc(100vh-3.5rem)]',
          isCollapsed ? 'lg:ml-16' : 'lg:ml-64'
        )}
      >
        <div className="max-w-[1440px] mx-auto space-y-6">
          <Outlet />
        </div>
      </main>
    </div>
  );
}

export default AppLayout;
