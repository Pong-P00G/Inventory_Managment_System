import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { logoutUser, reset } from '../../store/slices/authSlice';
import {
  MagnifyingGlassIcon,
  ArrowRightStartOnRectangleIcon,
  UserCircleIcon,
  CalendarDaysIcon
} from '@heroicons/react/24/outline';

const Header = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);
  const [profileDropdown, setProfileDropdown] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  const onLogout = () => {
    dispatch(logoutUser());
    dispatch(reset());
    navigate('/login');
  };

  const handleSearchSubmit = (event) => {
    event.preventDefault();

    const trimmedSearch = searchTerm.trim();
    navigate(trimmedSearch ? `/products?search=${encodeURIComponent(trimmedSearch)}` : '/products');
  };

  return (
    <header className="sticky top-0 z-20 px-6 py-4 backdrop-blur-xl">
      <div className="relative overflow-visible rounded-[28px] border border-slate-200/70 bg-[radial-gradient(circle_at_top_left,_rgba(125,211,252,0.34),_transparent_28%),linear-gradient(135deg,#ffffff_0%,#f8fbff_52%,#eef6ff_100%)] px-5 py-4 shadow-[0_24px_80px_-48px_rgba(15,23,42,0.35)]">
        <div className="absolute inset-0 rounded-[28px]">
          <div className="absolute -left-8 top-0 h-28 w-28 rounded-full bg-cyan-200/35 blur-3xl" />
          <div className="absolute right-0 top-0 h-32 w-32 rounded-full bg-indigo-200/30 blur-3xl" />
        </div>
        <div className="relative flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
          <div className="flex min-w-0 flex-1 flex-col gap-3 lg:flex-row lg:items-center">
            <form onSubmit={handleSearchSubmit} className="relative w-full sm:max-w-lg md:max-w-xl lg:max-w-2xl">
              <div className="absolute inset-y-0 left-0 flex items-center pl-4 pointer-events-none">
                <MagnifyingGlassIcon className="h-5 w-5 text-slate-400" />
              </div>
              <input
                type="text"
                className="block w-full rounded-[22px] border border-white/80 bg-white/80 py-3.5 pl-12 pr-4 text-sm text-slate-700 shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_18px_40px_-30px_rgba(15,23,42,0.35)] transition placeholder:text-slate-400 focus:border-indigo-300 focus:bg-white focus:outline-none focus:ring-4 focus:ring-indigo-100 sm:pr-32"
                placeholder="Search products by name or SKU..."
                value={searchTerm}
                onChange={(event) => setSearchTerm(event.target.value)}
              />
              <button
                type="submit"
                className="mt-2 inline-flex h-11 w-full items-center justify-center rounded-[18px] bg-slate-950 px-4 text-sm font-semibold text-white shadow-lg transition hover:bg-slate-800 sm:absolute sm:inset-y-1.5 sm:right-1.5 sm:mt-0 sm:h-auto sm:w-auto"
              >
                Search
              </button>
            </form>
          </div>
            <div className="min-w-0">
              <div className="mt-3 hidden items-center gap-2 text-sm text-slate-500 sm:flex">
                <CalendarDaysIcon className="h-4 w-4 text-slate-400" />
                {new Date().toLocaleDateString('en-US', {
                  weekday: 'long',
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric',
                })}
              </div>
            </div>
            <div className="relative">
              <button
                onClick={() => setProfileDropdown(!profileDropdown)}
                className="flex items-center gap-3 rounded-[22px] px-4 py-2.5 transition-all duration-300 hover:-translate-y-0.5 group"
                title="User Profile"
              >
                <div
                  className="flex h-11 w-11 items-center justify-center rounded-full text-sm font-bold text-white shadow-lg ring-2 ring-white/70 icon-rotate-on-hover"
                  style={{
                    background: 'linear-gradient(135deg, var(--color-primary), var(--color-secondary))',
                  }}
                >
                  {user ? user.name.charAt(0).toUpperCase() : 'U'}
                </div>
                
              </button>
              {profileDropdown && (
                <div className="absolute right-0 mt-3 w-72 overflow-hidden rounded-[24px] border border-slate-200/70 bg-white/95 shadow-[0_30px_90px_-40px_rgba(15,23,42,0.4)] backdrop-blur animate-fade-scale z-50">
                  <div className="border-b border-slate-200/40 bg-[linear-gradient(135deg,#f8fbff_0%,#eef6ff_55%,#f5f3ff_100%)] p-6">
                    <div className="flex items-center gap-4">
                      <div
                        className="flex h-12 w-12 items-center justify-center rounded-full text-lg font-bold text-white shadow-lg ring-2 ring-white/70"
                        style={{
                          background: 'linear-gradient(135deg, var(--color-primary), var(--color-secondary))',
                        }}
                      >
                        {user ? user.name.charAt(0).toUpperCase() : 'U'}
                      </div>
                      <div className="flex-1">
                        <p className="text-sm font-bold text-slate-900">{user ? user.name : 'User'}</p>
                        <p className="mt-1 text-xs capitalize text-slate-500">{user?.role || 'Guest'}</p>
                        <div className="mt-2 inline-flex items-center gap-2 rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-700 ring-1 ring-emerald-200">
                          <span className="h-2 w-2 rounded-full bg-emerald-500" />
                          Active session
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="py-2">
                <button
                  onClick={() => {
                    navigate('/profile');
                    setProfileDropdown(false);
                  }}
                  className="group flex w-full items-center gap-3 px-4 py-3 text-slate-700 transition-colors duration-200 hover:bg-slate-100/80"
                >
                  <UserCircleIcon className="h-5 w-5 text-slate-500 group-hover:text-slate-700 icon-rotate-on-hover" />
                  <div className="flex-1 text-left">
                    <span className="mr-3 text-sm font-medium">My Profile</span>
                    <span className="text-xs text-slate-500">View your profile</span>
                  </div>
                    </button>
                    <button
                      onClick={() => {
                        onLogout();
                        setProfileDropdown(false);
                      }}
                      className="group flex w-full items-center gap-3 px-4 py-3 text-red-600 transition-colors duration-200 hover:bg-red-50"
                    >
                      <ArrowRightStartOnRectangleIcon className="h-5 w-5 text-red-500 group-hover:text-red-600 icon-rotate-on-hover" />
                      <div className="flex-1 text-left">
                        <span className="mr-3 text-sm font-medium">Logout</span>
                        <span className="text-xs text-red-500">Sign out from account</span>
                      </div>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
    </header>
  );
};

export default Header;
