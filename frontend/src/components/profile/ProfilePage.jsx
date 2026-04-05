import React from 'react';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import {
  CalendarDaysIcon,
  EnvelopeIcon,
  IdentificationIcon,
  ShieldCheckIcon,
  SparklesIcon,
  UserCircleIcon,
} from '@heroicons/react/24/outline';

const formatDate = (value) => {
  if (!value) return 'Not available';

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 'Not available';

  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
};

const ProfilePage = () => {
  const { user } = useSelector((state) => state.auth);

  const profileStats = [
    {
      label: 'Account Role',
      value: user?.role ? user.role.charAt(0).toUpperCase() + user.role.slice(1) : 'Guest',
      note: 'Current permission level in the system',
    },
    {
      label: 'Member Since',
      value: formatDate(user?.created_at),
      note: 'First recorded account creation date',
    },
    {
      label: 'Account Status',
      value: user ? 'Active' : 'Unavailable',
      note: user ? 'Signed in and ready to work' : 'User information could not be loaded',
    },
  ];

  const quickLinks = [
    { label: 'Open Dashboard', to: '/dashboard' },
    { label: 'Browse Products', to: '/products' },
    { label: 'Review Reports', to: '/reports/inventory' },
  ];

  if (!user) {
    return (
      <div className="space-y-6 animate-fade-in">
        <section className="rounded-[30px] border border-slate-200 bg-white/90 p-8 text-center shadow-[0_24px_80px_-44px_rgba(15,23,42,0.22)]">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-slate-100 text-slate-500">
            <UserCircleIcon className="h-9 w-9" />
          </div>
          <h1 className="mt-4 text-3xl font-bold tracking-tight text-slate-950">Profile unavailable</h1>
          <p className="mt-3 text-sm text-slate-500">We could not load account details for this session.</p>
        </section>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <section className="relative overflow-hidden rounded-[32px] border border-slate-200/70 bg-[radial-gradient(circle_at_top_left,_rgba(125,211,252,0.45),_transparent_28%),linear-gradient(135deg,#ffffff_0%,#f8fbff_52%,#eef6ff_100%)] px-6 py-8 shadow-[0_24px_80px_-44px_rgba(15,23,42,0.28)] sm:px-8">
        <div className="absolute inset-0">
          <div className="absolute -left-8 top-0 h-32 w-32 rounded-full bg-cyan-200/35 blur-3xl" />
          <div className="absolute right-0 top-0 h-36 w-36 rounded-full bg-indigo-200/30 blur-3xl" />
        </div>
        <div className="relative flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="flex items-start gap-4">
            <div className="flex h-20 w-20 items-center justify-center rounded-[26px] bg-gradient-to-br from-sky-500 via-indigo-500 to-teal-500 text-2xl font-bold text-white shadow-[0_24px_40px_-24px_rgba(37,99,235,0.65)]">
              {user.name?.charAt(0)?.toUpperCase() || 'U'}
            </div>
            <div>
              <div className="inline-flex items-center gap-2 rounded-full border border-white/80 bg-white/70 px-3 py-1 text-xs font-semibold uppercase tracking-[0.28em] text-sky-700 shadow-sm">
                <SparklesIcon className="h-3.5 w-3.5" />
                My Profile
              </div>
              <h1 className="mt-4 text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">{user.name || 'User Account'}</h1>
              <p className="mt-2 text-sm leading-6 text-slate-600 sm:text-base">
                Review your account details, access level, and quick entry points into the workspace.
              </p>
            </div>
          </div>
          <div className="rounded-[24px] border border-white/70 bg-white/75 px-5 py-4 shadow-sm backdrop-blur">
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-slate-400">Signed In As</p>
            <p className="mt-2 text-lg font-semibold text-slate-950">{user.email || 'No email available'}</p>
          </div>
        </div>
      </section>

      <section className="grid grid-cols-1 gap-5 md:grid-cols-3">
        {profileStats.map((item) => (
          <div
            key={item.label}
            className="rounded-[26px] border border-white/70 bg-white/90 p-5 shadow-[0_24px_60px_-40px_rgba(15,23,42,0.18)]"
          >
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-slate-400">{item.label}</p>
            <p className="mt-3 text-2xl font-bold tracking-tight text-slate-950">{item.value}</p>
            <p className="mt-2 text-sm text-slate-500">{item.note}</p>
          </div>
        ))}
      </section>

      <section className="grid grid-cols-1 gap-6 xl:grid-cols-[1.15fr_0.85fr]">
        <div className="rounded-[30px] border border-white/70 bg-white/90 p-6 shadow-[0_24px_60px_-40px_rgba(15,23,42,0.18)]">
          <p className="text-xs font-semibold uppercase tracking-[0.28em] text-slate-400">Account Details</p>
          <h2 className="mt-2 text-2xl font-semibold tracking-tight text-slate-950">Profile summary</h2>

          <div className="mt-6 space-y-4">
            <div className="flex items-start gap-4 rounded-[22px] bg-slate-50 p-4">
              <div className="rounded-2xl bg-sky-100 p-3 text-sky-700">
                <IdentificationIcon className="h-6 w-6" />
              </div>
              <div>
                <p className="text-sm font-semibold text-slate-900">Full name</p>
                <p className="mt-1 text-sm text-slate-500">{user.name || 'Not available'}</p>
              </div>
            </div>

            <div className="flex items-start gap-4 rounded-[22px] bg-slate-50 p-4">
              <div className="rounded-2xl bg-indigo-100 p-3 text-indigo-700">
                <EnvelopeIcon className="h-6 w-6" />
              </div>
              <div>
                <p className="text-sm font-semibold text-slate-900">Email address</p>
                <p className="mt-1 text-sm text-slate-500">{user.email || 'Not available'}</p>
              </div>
            </div>

            <div className="flex items-start gap-4 rounded-[22px] bg-slate-50 p-4">
              <div className="rounded-2xl bg-emerald-100 p-3 text-emerald-700">
                <ShieldCheckIcon className="h-6 w-6" />
              </div>
              <div>
                <p className="text-sm font-semibold text-slate-900">Role and access</p>
                <p className="mt-1 text-sm text-slate-500">
                  {user.role ? user.role.charAt(0).toUpperCase() + user.role.slice(1) : 'Guest'} access is currently assigned to this account.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-4 rounded-[22px] bg-slate-50 p-4">
              <div className="rounded-2xl bg-orange-100 p-3 text-orange-700">
                <CalendarDaysIcon className="h-6 w-6" />
              </div>
              <div>
                <p className="text-sm font-semibold text-slate-900">Joined the workspace</p>
                <p className="mt-1 text-sm text-slate-500">{formatDate(user.created_at)}</p>
              </div>
            </div>
          </div>
        </div>

        <div className="rounded-[30px] border border-white/70 bg-white/90 p-6 shadow-[0_24px_60px_-40px_rgba(15,23,42,0.18)]">
          <p className="text-xs font-semibold uppercase tracking-[0.28em] text-slate-400">Quick Links</p>
          <h2 className="mt-2 text-2xl font-semibold tracking-tight text-slate-950">Jump back into work</h2>

          <div className="mt-6 space-y-3">
            {quickLinks.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                className="block rounded-[22px] border border-slate-200 bg-slate-50 px-4 py-4 text-sm font-semibold text-slate-800 transition hover:-translate-y-0.5 hover:border-indigo-200 hover:bg-white hover:shadow-[0_18px_40px_-28px_rgba(15,23,42,0.2)]"
              >
                {link.label}
              </Link>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};

export default ProfilePage;
