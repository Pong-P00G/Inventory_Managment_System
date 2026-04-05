import React from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import Header from './Header';

const Layout = () => {
  return (
    <div className="flex h-screen overflow-hidden app-shell">
      <Sidebar />
      <div className="relative flex flex-col flex-1 overflow-y-auto overflow-x-hidden">
        <Header />
        <main className="relative w-full flex-grow px-4 pb-8 pt-2 sm:px-6 sm:pb-10 lg:px-8">
          <div className="pointer-events-none absolute inset-0 overflow-hidden">
            <div className="absolute left-0 top-12 h-64 w-64 rounded-full bg-cyan-200/20 blur-3xl" />
            <div className="absolute right-0 top-0 h-72 w-72 rounded-full bg-indigo-200/20 blur-3xl" />
            <div className="absolute bottom-0 left-1/3 h-64 w-64 rounded-full bg-emerald-200/15 blur-3xl" />
          </div>
          <div className="relative mx-auto w-full max-w-[1600px]">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
};

export default Layout;
