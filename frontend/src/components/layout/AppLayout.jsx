import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { Header } from './Header';
import { cn } from '../../utils/cn';

export function AppLayout() {
  const [isCollapsed, setIsCollapsed] = useState(false);

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-navy-900 transition-colors duration-200">
      <Sidebar isCollapsed={isCollapsed} setIsCollapsed={setIsCollapsed} />
      <Header isCollapsed={isCollapsed} />

      <main
        className={cn(
          'transition-all duration-300 ease-in-out p-6 sm:p-8 min-h-[calc(100vh-4rem)]',
          isCollapsed ? 'ml-20' : 'ml-64'
        )}
      >
        <div className="max-w-7xl mx-auto space-y-8 animate-fade-in">
          <Outlet />
        </div>
      </main>
    </div>
  );
}

export default AppLayout;

