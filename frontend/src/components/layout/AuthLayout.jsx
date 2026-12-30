import React from 'react';
import { Outlet } from 'react-router-dom';

export function AuthLayout() {
  return (
    <div className="min-h-screen bg-[#0B1528] text-[#0F172A] dark:text-slate-100 flex flex-col font-sans antialiased">
      <Outlet />
    </div>
  );
}

export default AuthLayout;
