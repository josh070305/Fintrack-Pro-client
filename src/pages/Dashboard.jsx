import { useMemo } from 'react';
import { useMutation, useQuery, useQueryClient } from 'react-query';
import toast from 'react-hot-toast';
import {
  RiArrowRightDownLine,
  RiArrowRightUpLine,
  RiBankCardLine,
  RiCalendarCheckLine,
  RiDonutChartLine,
  RiRefreshLine,
  RiSparklingLine,
} from 'react-icons/ri';
import { Area, AreaChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import Loader from '../components/Loader';
import { formatCurrency } from '../utils/formatCurrency';
import api from '../api/axios';

const chartColors = ['#0891b2', '#0f766e', '#2563eb', '#ea580c', '#dc2626', '#7c3aed'];

const formatMonth = (value) => {
  const [year, month] = value.split('-');
  return new Date(Number(year), Number(month) - 1).toLocaleString('en-US', { month: 'short' });
};

export default function Dashboard() {
  const queryClient = useQueryClient();

  const { data: stats, isLoading: statsLoading } = useQuery('stats', () =>
    api.get('/transactions/stats').then((res) => res.data)
  );
  const { data: insights, isLoading: insightsLoading } = useQuery('insights', () =>
    api.get('/reports/insights').then((res) => res.data)
  );
  const { data: budgets, isLoading: budgetsLoading } = useQuery('current-budgets', () => {
    const now = new Date();
    return api.get(`/budgets?month=${now.getMonth() + 1}&year=${now.getFullYear()}`).then((res) => res.data);
  });

  const seedMutation = useMutation(() => api.post('/demo/seed'), {
    onSuccess: () => {
      queryClient.invalidateQueries();
      toast.success('Demo workspace loaded with sample finance data.');
    },
    onError: () => {
      toast.error('Could not load demo data. Please try again.');
    },
  });

  const summary = stats?.summary || { totalIncome: 0, totalExpense: 0, netBalance: 0 };
  const trend = stats?.trend || [];
  const categoryData = (stats?.byCategory || []).map((item) => ({ ...item, value: item.amount }));
  const recentTransactions = stats?.recentTransactions || [];
  const activeBudgets = budgets || [];

  const budgetHealth = useMemo(() => {
    const tracked = activeBudgets.length;
    const overBudget = activeBudgets.filter((budget) => budget.percentUsed >= 100).length;
    const closeToLimit = activeBudgets.filter((budget) => budget.percentUsed >= 75 && budget.percentUsed < 100).length;
    return { tracked, overBudget, closeToLimit };
  }, [activeBudgets]);

  if (statsLoading || insightsLoading || budgetsLoading) return <Loader />;

  const metrics = [
    {
      label: 'Income this month',
      value: formatCurrency(summary.totalIncome),
      tone: 'text-emerald-600',
      icon: RiArrowRightUpLine,
      note: 'Steady inflows keep your plan funded.',
    },
    {
      label: 'Expenses this month',
      value: formatCurrency(summary.totalExpense),
      tone: 'text-rose-600',
      icon: RiArrowRightDownLine,
      note: 'Track spend before it leaks into next month.',
    },
    {
      label: 'Net balance',
      value: formatCurrency(summary.netBalance),
      tone: summary.netBalance >= 0 ? 'text-slate-950' : 'text-rose-600',
      icon: RiBankCardLine,
      note: 'The amount left after income minus expenses.',
    },
    {
      label: 'Top spend category',
      value: stats?.topCategory?.category || 'No expense data',
      tone: 'text-cyan-700',
      icon: RiDonutChartLine,
      note: stats?.topCategory?.amount ? formatCurrency(stats.topCategory.amount) : 'Seed demo data to populate this.',
    },
  ];

  return (
    <div className="space-y-6">
      <section className="grid gap-6 xl:grid-cols-[1.5fr_1fr]">
        <div className="overflow-hidden rounded-[28px] bg-slate-950 p-8 text-white shadow-2xl shadow-slate-300/30">
          <p className="text-sm uppercase tracking-[0.26em] text-cyan-300">Today&apos;s pulse</p>
          <h3 className="mt-3 max-w-xl text-4xl font-semibold leading-tight">
            Keep cashflow visible, budgets healthy, and month-end surprises low.
          </h3>
          <p className="mt-4 max-w-2xl text-sm text-slate-300">
            FinTrack now gives you a working finance workspace with seeded demo data, stronger summaries, and a cleaner alignment across the app.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <button
              onClick={() => seedMutation.mutate()}
              disabled={seedMutation.isLoading}
              className="inline-flex items-center gap-2 rounded-2xl bg-cyan-400 px-5 py-3 font-medium text-slate-950 transition hover:bg-cyan-300 disabled:opacity-60"
            >
              <RiRefreshLine className="text-lg" />
              {seedMutation.isLoading ? 'Loading demo data...' : 'Load demo workspace'}
            </button>
            <div className="rounded-2xl border border-slate-800 px-5 py-3 text-sm text-slate-300">
              {budgetHealth.tracked} active budgets this month
            </div>
          </div>
        </div>

        <div className="grid gap-4">
          <div className="rounded-[28px] border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="rounded-2xl bg-amber-100 p-3 text-amber-600">
                <RiSparklingLine className="text-xl" />
              </div>
              <div>
                <p className="text-sm text-slate-500">Projected monthly spend</p>
                <p className="text-2xl font-semibold text-slate-950">{formatCurrency(insights?.projectedMonthlySpend || 0)}</p>
              </div>
            </div>
            <p className="mt-4 text-sm text-slate-500">{insights?.daysUntilEndOfMonth ?? 0} days left in the month based on your current pace.</p>
          </div>

          <div className="rounded-[28px] border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="rounded-2xl bg-emerald-100 p-3 text-emerald-600">
                <RiCalendarCheckLine className="text-xl" />
              </div>
              <div>
                <p className="text-sm text-slate-500">Month-over-month spending</p>
                <p className="text-2xl font-semibold text-slate-950">
                  {(insights?.percentChangeVsLastMonth || 0) > 0 ? '+' : ''}
                  {(insights?.percentChangeVsLastMonth || 0).toFixed(1)}%
                </p>
              </div>
            </div>
            <p className="mt-4 text-sm text-slate-500">
              Biggest expense: {insights?.biggestTransaction?.description || 'No expense data yet'}.
            </p>
          </div>
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {metrics.map(({ label, value, tone, icon: Icon, note }) => (
          <div key={label} className="rounded-[26px] border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <p className="text-sm text-slate-500">{label}</p>
              <div className="rounded-2xl bg-slate-100 p-3 text-slate-700">
                <Icon className="text-xl" />
              </div>
            </div>
            <p className={`mt-5 text-3xl font-semibold ${tone}`}>{value}</p>
            <p className="mt-2 text-sm text-slate-500">{note}</p>
          </div>
        ))}
      </section>

      <section className="grid gap-6 xl:grid-cols-[1.6fr_1fr]">
        <div className="rounded-[28px] border border-slate-200 bg-white p-6 shadow-sm">
          <div className="mb-6">
            <h3 className="text-xl font-semibold text-slate-950">Income vs expense trend</h3>
            <p className="text-sm text-slate-500">Last six months of movement across your account.</p>
          </div>
          <ResponsiveContainer width="100%" height={320}>
            <AreaChart data={trend}>
              <defs>
                <linearGradient id="incomeFill" x1="0" x2="0" y1="0" y2="1">
                  <stop offset="5%" stopColor="#10b981" stopOpacity={0.28} />
                  <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="expenseFill" x1="0" x2="0" y1="0" y2="1">
                  <stop offset="5%" stopColor="#f43f5e" stopOpacity={0.24} />
                  <stop offset="95%" stopColor="#f43f5e" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid vertical={false} stroke="#e2e8f0" />
              <XAxis dataKey="month" tickFormatter={formatMonth} stroke="#64748b" />
              <YAxis stroke="#64748b" />
              <Tooltip formatter={(value) => formatCurrency(value)} labelFormatter={formatMonth} />
              <Area type="monotone" dataKey="income" stroke="#10b981" fill="url(#incomeFill)" strokeWidth={3} />
              <Area type="monotone" dataKey="expense" stroke="#f43f5e" fill="url(#expenseFill)" strokeWidth={3} />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className="rounded-[28px] border border-slate-200 bg-white p-6 shadow-sm">
          <h3 className="text-xl font-semibold text-slate-950">Expense mix</h3>
          <p className="text-sm text-slate-500">Where this month&apos;s money is going.</p>
          {categoryData.length ? (
            <>
              <ResponsiveContainer width="100%" height={250}>
                <PieChart>
                  <Pie data={categoryData} dataKey="value" nameKey="category" innerRadius={58} outerRadius={86}>
                    {categoryData.map((entry, index) => (
                      <Cell key={entry.category} fill={chartColors[index % chartColors.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value) => formatCurrency(value)} />
                </PieChart>
              </ResponsiveContainer>
              <div className="space-y-3">
                {categoryData.slice(0, 4).map((item, index) => (
                  <div key={item.category} className="flex items-center justify-between rounded-2xl bg-slate-50 px-4 py-3">
                    <div className="flex items-center gap-3">
                      <span className="h-3 w-3 rounded-full" style={{ backgroundColor: chartColors[index % chartColors.length] }} />
                      <span className="text-sm font-medium text-slate-700">{item.category}</span>
                    </div>
                    <span className="text-sm font-semibold text-slate-900">{formatCurrency(item.amount)}</span>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <div className="mt-8 rounded-2xl bg-slate-50 p-6 text-sm text-slate-500">
              No expense data yet. Use the demo workspace button to populate the dashboard instantly.
            </div>
          )}
        </div>
      </section>

      <section className="grid gap-6 xl:grid-cols-[1.3fr_1fr]">
        <div className="rounded-[28px] border border-slate-200 bg-white p-6 shadow-sm">
          <div className="mb-5">
            <h3 className="text-xl font-semibold text-slate-950">Recent transactions</h3>
            <p className="text-sm text-slate-500">The latest activity across your account.</p>
          </div>
          <div className="space-y-3">
            {recentTransactions.length ? (
              recentTransactions.map((transaction) => (
                <div key={transaction._id} className="flex flex-col gap-3 rounded-2xl border border-slate-100 px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="font-medium text-slate-900">{transaction.description}</p>
                    <p className="mt-1 text-sm text-slate-500">
                      {transaction.category} - {new Date(transaction.date).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className={`text-lg font-semibold ${transaction.type === 'income' ? 'text-emerald-600' : 'text-rose-600'}`}>
                      {transaction.type === 'income' ? '+' : '-'}
                      {formatCurrency(transaction.amount)}
                    </p>
                    <p className="text-xs uppercase tracking-[0.22em] text-slate-400">{transaction.type}</p>
                  </div>
                </div>
              ))
            ) : (
              <div className="rounded-2xl bg-slate-50 p-6 text-sm text-slate-500">
                Your feed is empty right now. Add a transaction or load demo data to fill it.
              </div>
            )}
          </div>
        </div>

        <div className="rounded-[28px] border border-slate-200 bg-white p-6 shadow-sm">
          <h3 className="text-xl font-semibold text-slate-950">Budget health</h3>
          <p className="text-sm text-slate-500">A quick read on this month&apos;s category controls.</p>
          <div className="mt-5 grid gap-4 sm:grid-cols-3 xl:grid-cols-1">
            <div className="rounded-2xl bg-slate-50 p-5">
              <p className="text-sm text-slate-500">Tracked budgets</p>
              <p className="mt-2 text-3xl font-semibold text-slate-950">{budgetHealth.tracked}</p>
            </div>
            <div className="rounded-2xl bg-amber-50 p-5">
              <p className="text-sm text-amber-700">Near the limit</p>
              <p className="mt-2 text-3xl font-semibold text-amber-900">{budgetHealth.closeToLimit}</p>
            </div>
            <div className="rounded-2xl bg-rose-50 p-5">
              <p className="text-sm text-rose-700">Over budget</p>
              <p className="mt-2 text-3xl font-semibold text-rose-900">{budgetHealth.overBudget}</p>
            </div>
          </div>
          <div className="mt-5 space-y-3">
            {activeBudgets.slice(0, 4).map((budget) => (
              <div key={budget._id} className="rounded-2xl border border-slate-100 p-4">
                <div className="mb-2 flex items-center justify-between text-sm">
                  <span className="font-medium text-slate-800">{budget.category}</span>
                  <span className="text-slate-500">{budget.percentUsed.toFixed(0)}%</span>
                </div>
                <div className="h-2 rounded-full bg-slate-100">
                  <div
                    className={`h-2 rounded-full ${
                      budget.percentUsed >= 100 ? 'bg-rose-500' : budget.percentUsed >= 75 ? 'bg-amber-500' : 'bg-emerald-500'
                    }`}
                    style={{ width: `${Math.min(budget.percentUsed, 100)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
