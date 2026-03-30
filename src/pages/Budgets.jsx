import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from 'react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import toast from 'react-hot-toast';
import { FiPlus, FiTrash2 } from 'react-icons/fi';
import Loader from '../components/Loader';
import { BUDGET_CATEGORIES, MONTH_NAMES } from '../data/financeConfig';
import { formatCurrency } from '../utils/formatCurrency';
import api from '../api/axios';

const budgetSchema = z.object({
  category: z.string().min(1, 'Category required'),
  limit: z.number().positive('Limit must be positive'),
  month: z.number().min(1).max(12),
  year: z.number().min(2020),
});

function BudgetModal({ isOpen, onClose, onSubmit, isLoading, month, year }) {
  const { register, handleSubmit, reset, formState: { errors } } = useForm({
    resolver: zodResolver(budgetSchema),
    defaultValues: { category: '', limit: undefined, month, year },
  });

  if (!isOpen) return null;

  const submit = (data) => {
    onSubmit(data);
    reset({ category: '', limit: undefined, month, year });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/45 p-4 backdrop-blur-sm">
      <div className="w-full max-w-lg rounded-[28px] bg-white p-6 shadow-2xl">
        <h2 className="text-2xl font-semibold text-slate-950">Create monthly budget</h2>
        <p className="mt-1 text-sm text-slate-500">Set a target limit and compare it against real spending.</p>

        <form onSubmit={handleSubmit(submit)} className="mt-6 space-y-5">
          <label className="block rounded-2xl border border-slate-200 p-4">
            <span className="text-sm font-medium text-slate-700">Category</span>
            <select {...register('category')} className="mt-2 w-full rounded-xl border border-slate-200 px-3 py-2 outline-none focus:border-cyan-500">
              <option value="">Select category</option>
              {BUDGET_CATEGORIES.map((category) => (
                <option key={category} value={category}>{category}</option>
              ))}
            </select>
            {errors.category && <p className="mt-2 text-sm text-rose-500">{errors.category.message}</p>}
          </label>

          <label className="block rounded-2xl border border-slate-200 p-4">
            <span className="text-sm font-medium text-slate-700">Budget limit</span>
            <input type="number" step="0.01" {...register('limit', { valueAsNumber: true })} className="mt-2 w-full rounded-xl border border-slate-200 px-3 py-2 outline-none focus:border-cyan-500" />
            {errors.limit && <p className="mt-2 text-sm text-rose-500">{errors.limit.message}</p>}
          </label>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="rounded-2xl border border-slate-200 p-4">
              <span className="text-sm font-medium text-slate-700">Month</span>
              <select {...register('month', { valueAsNumber: true })} className="mt-2 w-full rounded-xl border border-slate-200 px-3 py-2 outline-none focus:border-cyan-500">
                {MONTH_NAMES.map((label, index) => (
                  <option key={label} value={index + 1}>{label}</option>
                ))}
              </select>
            </label>

            <label className="rounded-2xl border border-slate-200 p-4">
              <span className="text-sm font-medium text-slate-700">Year</span>
              <input type="number" {...register('year', { valueAsNumber: true })} className="mt-2 w-full rounded-xl border border-slate-200 px-3 py-2 outline-none focus:border-cyan-500" />
            </label>
          </div>

          <div className="flex justify-end gap-3">
            <button type="button" onClick={onClose} className="rounded-2xl border border-slate-200 px-5 py-3 font-medium text-slate-700 transition hover:bg-slate-50">
              Cancel
            </button>
            <button type="submit" disabled={isLoading} className="rounded-2xl bg-slate-950 px-5 py-3 font-medium text-white transition hover:bg-slate-800 disabled:opacity-60">
              {isLoading ? 'Saving...' : 'Save budget'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function Budgets() {
  const queryClient = useQueryClient();
  const currentDate = new Date();
  const [month, setMonth] = useState(currentDate.getMonth() + 1);
  const [year, setYear] = useState(currentDate.getFullYear());
  const [isModalOpen, setIsModalOpen] = useState(false);

  const { data: budgets, isLoading, isError } = useQuery(['budgets', month, year], () =>
    api.get(`/budgets?month=${month}&year=${year}`).then((res) => res.data)
  );

  const addMutation = useMutation((payload) => api.post('/budgets', payload), {
    onSuccess: () => {
      queryClient.invalidateQueries('budgets');
      queryClient.invalidateQueries('current-budgets');
      toast.success('Budget saved.');
      setIsModalOpen(false);
    },
    onError: () => toast.error('Could not save budget'),
  });

  const deleteMutation = useMutation((id) => api.delete(`/budgets/${id}`), {
    onSuccess: () => {
      queryClient.invalidateQueries('budgets');
      queryClient.invalidateQueries('current-budgets');
      toast.success('Budget removed.');
    },
    onError: () => toast.error('Could not delete budget'),
  });

  if (isLoading) return <Loader />;
  if (isError) return <div className="rounded-3xl bg-rose-50 p-6 text-rose-600">Could not load budgets.</div>;

  const totalBudgeted = budgets?.reduce((sum, item) => sum + item.limit, 0) || 0;
  const totalSpent = budgets?.reduce((sum, item) => sum + item.spent, 0) || 0;
  const remaining = totalBudgeted - totalSpent;

  return (
    <div className="space-y-6">
      <section className="grid gap-4 md:grid-cols-3">
        <div className="rounded-[28px] border border-slate-200 bg-white p-6 shadow-sm">
          <p className="text-sm text-slate-500">Budgeted this month</p>
          <p className="mt-2 text-3xl font-semibold text-slate-950">{formatCurrency(totalBudgeted)}</p>
        </div>
        <div className="rounded-[28px] border border-slate-200 bg-white p-6 shadow-sm">
          <p className="text-sm text-slate-500">Spent this month</p>
          <p className="mt-2 text-3xl font-semibold text-rose-600">{formatCurrency(totalSpent)}</p>
        </div>
        <div className="rounded-[28px] border border-slate-200 bg-white p-6 shadow-sm">
          <p className="text-sm text-slate-500">Remaining runway</p>
          <p className={`mt-2 text-3xl font-semibold ${remaining >= 0 ? 'text-emerald-600' : 'text-rose-600'}`}>{formatCurrency(remaining)}</p>
        </div>
      </section>

      <section className="rounded-[28px] border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-col gap-4 xl:flex-row xl:items-end xl:justify-between">
          <div>
            <h3 className="text-xl font-semibold text-slate-950">Monthly budget controls</h3>
            <p className="text-sm text-slate-500">Create category limits and watch the spending bar move in real time.</p>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row">
            <select value={month} onChange={(e) => setMonth(Number(e.target.value))} className="rounded-2xl border border-slate-200 px-4 py-3 outline-none focus:border-cyan-500">
              {MONTH_NAMES.map((label, index) => (
                <option key={label} value={index + 1}>{label}</option>
              ))}
            </select>
            <input type="number" value={year} onChange={(e) => setYear(Number(e.target.value))} className="rounded-2xl border border-slate-200 px-4 py-3 outline-none focus:border-cyan-500" />
            <button onClick={() => setIsModalOpen(true)} className="inline-flex items-center justify-center gap-2 rounded-2xl bg-slate-950 px-5 py-3 font-medium text-white transition hover:bg-slate-800">
              <FiPlus />
              Add budget
            </button>
          </div>
        </div>
      </section>

      <section className="grid gap-5 lg:grid-cols-2 xl:grid-cols-3">
        {budgets?.length ? (
          budgets.map((budget) => (
            <article key={budget._id} className="rounded-[28px] border border-slate-200 bg-white p-6 shadow-sm">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="text-lg font-semibold text-slate-950">{budget.category}</h3>
                  <p className="text-sm text-slate-500">Target {formatCurrency(budget.limit)}</p>
                </div>
                <button
                  onClick={() => {
                    if (window.confirm('Delete this budget?')) deleteMutation.mutate(budget._id);
                  }}
                  className="rounded-xl bg-rose-50 p-2 text-rose-600 transition hover:bg-rose-100"
                >
                  <FiTrash2 />
                </button>
              </div>

              <div className="mt-5 h-3 rounded-full bg-slate-100">
                <div
                  className={`h-3 rounded-full ${budget.percentUsed >= 100 ? 'bg-rose-500' : budget.percentUsed >= 75 ? 'bg-amber-500' : 'bg-emerald-500'}`}
                  style={{ width: `${Math.min(budget.percentUsed, 100)}%` }}
                />
              </div>

              <div className="mt-5 grid gap-3 text-sm">
                <div className="flex items-center justify-between">
                  <span className="text-slate-500">Spent</span>
                  <span className="font-medium text-slate-900">{formatCurrency(budget.spent)}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-500">Remaining</span>
                  <span className={`font-medium ${budget.remaining >= 0 ? 'text-emerald-600' : 'text-rose-600'}`}>{formatCurrency(budget.remaining)}</span>
                </div>
                <div className="flex items-center justify-between border-t border-slate-100 pt-3">
                  <span className="text-slate-500">Usage</span>
                  <span className="font-semibold text-slate-950">{budget.percentUsed.toFixed(1)}%</span>
                </div>
              </div>
            </article>
          ))
        ) : (
          <div className="rounded-[28px] border border-dashed border-slate-300 bg-white p-10 text-center text-slate-500 lg:col-span-2 xl:col-span-3">
            No budgets yet for this period. Add one or load demo data from the dashboard.
          </div>
        )}
      </section>

      <BudgetModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSubmit={(payload) => addMutation.mutate(payload)}
        isLoading={addMutation.isLoading}
        month={month}
        year={year}
      />
    </div>
  );
}
