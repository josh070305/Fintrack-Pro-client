import { useMemo, useState } from 'react';
import { useQuery } from 'react-query';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { FiDownload } from 'react-icons/fi';
import toast from 'react-hot-toast';
import Loader from '../components/Loader';
import { MONTH_NAMES } from '../data/financeConfig';
import { formatCurrency } from '../utils/formatCurrency';
import api from '../api/axios';

export default function Reports() {
  const currentDate = new Date();
  const [month, setMonth] = useState(currentDate.getMonth() + 1);
  const [year, setYear] = useState(currentDate.getFullYear());

  const startDate = `${year}-${String(month).padStart(2, '0')}-01`;
  const endDate = new Date(year, month, 0).toISOString().split('T')[0];

  const { data, isLoading, isError } = useQuery(['report-transactions', month, year], () =>
    api.get('/transactions', { params: { startDate, endDate, limit: 200 } }).then((res) => res.data)
  );

  const reportData = useMemo(() => {
    const transactions = data?.transactions || [];
    const totals = transactions.reduce((acc, item) => {
      if (item.type === 'income') acc.totalIncome += item.amount;
      else acc.totalExpense += item.amount;

      const existing = acc.categoryMap[item.category] || { category: item.category, income: 0, expense: 0 };
      if (item.type === 'income') existing.income += item.amount;
      else existing.expense += item.amount;
      acc.categoryMap[item.category] = existing;
      return acc;
    }, { totalIncome: 0, totalExpense: 0, categoryMap: {} });

    const categoryData = Object.values(totals.categoryMap).sort((a, b) => b.expense - a.expense);
    const totalExpense = totals.totalExpense || 1;
    const topCategories = categoryData.filter((item) => item.expense > 0).slice(0, 5).map((item) => ({
      ...item,
      percentage: (item.expense / totalExpense) * 100,
    }));

    return {
      totalIncome: totals.totalIncome,
      totalExpense: totals.totalExpense,
      netBalance: totals.totalIncome - totals.totalExpense,
      categoryData,
      topCategories,
      transactionCount: transactions.length,
    };
  }, [data]);

  const handleDownloadPDF = async () => {
    try {
      const response = await api.get(`/reports/pdf?month=${month}&year=${year}`, { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `report-${year}-${month}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.parentNode.removeChild(link);
      toast.success('PDF downloaded successfully.');
    } catch (error) {
      toast.error('No PDF available for this period yet.');
    }
  };

  if (isLoading) return <Loader />;
  if (isError) return <div className="rounded-3xl bg-rose-50 p-6 text-rose-600">Could not load report data.</div>;

  return (
    <div className="space-y-6">
      <section className="grid gap-4 md:grid-cols-4">
        <div className="rounded-[28px] border border-slate-200 bg-white p-6 shadow-sm">
          <p className="text-sm text-slate-500">Income</p>
          <p className="mt-2 text-3xl font-semibold text-emerald-600">{formatCurrency(reportData.totalIncome)}</p>
        </div>
        <div className="rounded-[28px] border border-slate-200 bg-white p-6 shadow-sm">
          <p className="text-sm text-slate-500">Expense</p>
          <p className="mt-2 text-3xl font-semibold text-rose-600">{formatCurrency(reportData.totalExpense)}</p>
        </div>
        <div className="rounded-[28px] border border-slate-200 bg-white p-6 shadow-sm">
          <p className="text-sm text-slate-500">Net</p>
          <p className={`mt-2 text-3xl font-semibold ${reportData.netBalance >= 0 ? 'text-slate-950' : 'text-rose-600'}`}>
            {formatCurrency(reportData.netBalance)}
          </p>
        </div>
        <div className="rounded-[28px] border border-slate-200 bg-white p-6 shadow-sm">
          <p className="text-sm text-slate-500">Transactions</p>
          <p className="mt-2 text-3xl font-semibold text-slate-950">{reportData.transactionCount}</p>
        </div>
      </section>

      <section className="rounded-[28px] border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-col gap-4 xl:flex-row xl:items-end xl:justify-between">
          <div>
            <h3 className="text-xl font-semibold text-slate-950">Monthly reporting</h3>
            <p className="text-sm text-slate-500">Choose a period, inspect category performance, and export a PDF.</p>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row">
            <select value={month} onChange={(e) => setMonth(Number(e.target.value))} className="rounded-2xl border border-slate-200 px-4 py-3 outline-none focus:border-cyan-500">
              {MONTH_NAMES.map((label, index) => (
                <option key={label} value={index + 1}>{label}</option>
              ))}
            </select>
            <input type="number" value={year} onChange={(e) => setYear(Number(e.target.value))} className="rounded-2xl border border-slate-200 px-4 py-3 outline-none focus:border-cyan-500" />
            <button onClick={handleDownloadPDF} className="inline-flex items-center justify-center gap-2 rounded-2xl bg-slate-950 px-5 py-3 font-medium text-white transition hover:bg-slate-800">
              <FiDownload />
              Download PDF
            </button>
          </div>
        </div>
      </section>

      <section className="rounded-[28px] border border-slate-200 bg-white p-6 shadow-sm">
        <h3 className="text-xl font-semibold text-slate-950">Income vs expense by category</h3>
        <p className="text-sm text-slate-500">A side-by-side read on how each category performed.</p>
        {reportData.categoryData.length ? (
          <div className="mt-6">
            <ResponsiveContainer width="100%" height={360}>
              <BarChart data={reportData.categoryData}>
                <CartesianGrid vertical={false} stroke="#e2e8f0" />
                <XAxis dataKey="category" stroke="#64748b" angle={-18} textAnchor="end" height={70} />
                <YAxis stroke="#64748b" />
                <Tooltip formatter={(value) => formatCurrency(value)} />
                <Bar dataKey="income" fill="#10b981" radius={[10, 10, 0, 0]} />
                <Bar dataKey="expense" fill="#f43f5e" radius={[10, 10, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <div className="mt-6 rounded-2xl bg-slate-50 p-6 text-sm text-slate-500">
            No transactions in this period yet. Load demo data or add transactions first.
          </div>
        )}
      </section>

      <section className="rounded-[28px] border border-slate-200 bg-white p-6 shadow-sm">
        <h3 className="text-xl font-semibold text-slate-950">Top spending categories</h3>
        <p className="text-sm text-slate-500">The categories taking the largest share of this month&apos;s expenses.</p>
        <div className="mt-6 space-y-4">
          {reportData.topCategories.length ? (
            reportData.topCategories.map((item, index) => (
              <div key={item.category} className="rounded-2xl border border-slate-100 p-4">
                <div className="mb-3 flex items-center justify-between gap-3">
                  <div>
                    <p className="text-sm text-slate-500">#{index + 1}</p>
                    <p className="font-semibold text-slate-950">{item.category}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold text-slate-950">{formatCurrency(item.expense)}</p>
                    <p className="text-sm text-slate-500">{item.percentage.toFixed(1)}% of expense</p>
                  </div>
                </div>
                <div className="h-2 rounded-full bg-slate-100">
                  <div className="h-2 rounded-full bg-cyan-600" style={{ width: `${item.percentage}%` }} />
                </div>
              </div>
            ))
          ) : (
            <div className="rounded-2xl bg-slate-50 p-6 text-sm text-slate-500">
              No category spend to rank for this period.
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
