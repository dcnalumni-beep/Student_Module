import React from 'react';
import { Outlet } from 'react-router-dom';

export function AuthLayout() {
  return (
    <div className="min-h-screen bg-[#F8FAFC] dark:bg-navy-950 text-[#0F172A] dark:text-slate-100 flex flex-col justify-between font-sans">
      <Outlet />
    </div>
  );
}

export default AuthLayout;
