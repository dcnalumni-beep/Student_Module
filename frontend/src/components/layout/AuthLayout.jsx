import React from 'react';
import { Outlet } from 'react-router-dom';

export function AuthLayout() {
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col justify-between relative overflow-x-hidden selection:bg-blue-600 selection:text-white">
      <Outlet />
    </div>
  );
}

export default AuthLayout;
