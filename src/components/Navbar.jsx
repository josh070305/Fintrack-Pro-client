import { useLocation } from 'react-router-dom';
import { RiCalendarLine, RiLogoutCircleRLine } from 'react-icons/ri';
import { useAuth } from '../hooks/useAuth';

const pageCopy = {
  '/dashboard': {
    title: 'Financial command center',
    subtitle: 'Track runway, trends, and the next move from one place.',
  },
  '/transactions': {
    title: 'Transaction ledger',
    subtitle: 'Filter cashflow, edit entries, and keep every line item clean.',
  },
  '/budgets': {
    title: 'Budget tracker',
    subtitle: 'See which categories are healthy and which ones need attention.',
  },
  '/reports': {
    title: 'Reporting studio',
    subtitle: 'Review monthly performance and export a polished summary.',
  },
  '/profile': {
    title: 'Profile & preferences',
    subtitle: 'Update account settings, currency, and notification controls.',
  },
};

export const Navbar = () => {
  const location = useLocation();
  const { user, logout } = useAuth();

  const currentPage = pageCopy[location.pathname] || {
    title: 'FinTrack Pro',
    subtitle: 'Your personal finance workspace.',
  };

  const today = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  });

  const initials = (user?.name || 'User')
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/85 backdrop-blur">
      <div className="flex flex-col gap-5 px-5 py-5 sm:px-8 lg:flex-row lg:items-center lg:justify-between lg:px-10">
        <div>
          <p className="text-sm font-medium uppercase tracking-[0.2em] text-cyan-700">Workspace</p>
          <h2 className="mt-1 text-3xl font-semibold tracking-tight text-slate-950">{currentPage.title}</h2>
          <p className="mt-1 text-sm text-slate-500">{currentPage.subtitle}</p>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="flex items-center gap-2 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-600">
            <RiCalendarLine className="text-base text-cyan-700" />
            <span>{today}</span>
          </div>

          <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white px-3 py-2 shadow-sm">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-slate-950 text-sm font-semibold text-cyan-300">
              {initials}
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-slate-900">{user?.name || 'FinTrack user'}</p>
              <p className="truncate text-xs text-slate-500">{user?.email || 'No email loaded'}</p>
            </div>
            <button
              onClick={logout}
              className="inline-flex items-center gap-2 rounded-xl bg-rose-50 px-3 py-2 text-sm font-medium text-rose-600 transition hover:bg-rose-100"
            >
              <RiLogoutCircleRLine className="text-base" />
              Logout
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
