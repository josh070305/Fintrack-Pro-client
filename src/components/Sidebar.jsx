import { Link, useLocation } from 'react-router-dom';
import {
  RiDashboardLine,
  RiExchangeLine,
  RiWalletLine,
  RiFileChartLine,
  RiUserLine,
  RiFlashlightFill,
} from 'react-icons/ri';

const links = [
  { path: '/dashboard', icon: RiDashboardLine, label: 'Dashboard', hint: 'Live portfolio health' },
  { path: '/transactions', icon: RiExchangeLine, label: 'Transactions', hint: 'Cashflow activity' },
  { path: '/budgets', icon: RiWalletLine, label: 'Budgets', hint: 'Monthly guardrails' },
  { path: '/reports', icon: RiFileChartLine, label: 'Reports', hint: 'Insights and exports' },
  { path: '/profile', icon: RiUserLine, label: 'Profile', hint: 'Account preferences' },
];

export const Sidebar = () => {
  const location = useLocation();

  return (
    <aside className="hidden lg:flex lg:w-72 lg:flex-col lg:fixed lg:inset-y-0 lg:left-0">
      <div className="flex h-full flex-col border-r border-slate-200 bg-slate-950 text-slate-100">
        <div className="border-b border-slate-800 px-6 py-6">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-cyan-400/15 text-cyan-300">
              <RiFlashlightFill className="text-2xl" />
            </div>
            <div>
              <p className="text-xs uppercase tracking-[0.28em] text-slate-400">Finance OS</p>
              <h1 className="text-xl font-semibold text-white">FinTrack Pro</h1>
            </div>
          </div>
        </div>

        <div className="px-6 py-5">
          <div className="rounded-3xl border border-slate-800 bg-slate-900/80 p-4">
            <p className="text-sm text-slate-300">Control your money with a cleaner daily snapshot.</p>
            <p className="mt-2 text-xs text-slate-500">Seed demo data from the dashboard whenever you need a full workspace.</p>
          </div>
        </div>

        <nav className="flex-1 space-y-2 px-4">
          {links.map(({ path, icon: Icon, label, hint }) => {
            const active = location.pathname === path;

            return (
              <Link
                key={path}
                to={path}
                className={`group flex items-center gap-4 rounded-2xl px-4 py-3 transition ${
                  active
                    ? 'bg-cyan-400 text-slate-950 shadow-lg shadow-cyan-500/20'
                    : 'text-slate-300 hover:bg-slate-900 hover:text-white'
                }`}
              >
                <Icon className={`text-xl ${active ? 'text-slate-950' : 'text-slate-400 group-hover:text-cyan-300'}`} />
                <div className="min-w-0">
                  <p className="font-medium">{label}</p>
                  <p className={`text-xs ${active ? 'text-slate-800/80' : 'text-slate-500 group-hover:text-slate-400'}`}>{hint}</p>
                </div>
              </Link>
            );
          })}
        </nav>

        <div className="border-t border-slate-800 px-6 py-5 text-xs text-slate-500">
          Built for budgeting, planning, and faster money decisions.
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
