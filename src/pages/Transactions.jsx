import { useMemo, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from 'react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import toast from 'react-hot-toast';
import { FiEdit2, FiPlus, FiTrash2 } from 'react-icons/fi';
import Loader from '../components/Loader';
import { TRANSACTION_CATEGORIES } from '../data/financeConfig';
import { formatCurrency } from '../utils/formatCurrency';
import api from '../api/axios';

const transactionSchema = z.object({
  type: z.enum(['income', 'expense']),
  amount: z.number().positive('Amount must be positive'),
  description: z.string().min(2, 'Description required'),
  category: z.string().min(1, 'Category required'),
  date: z.string(),
});

function TransactionModal({ isOpen, onClose, onSubmit, initialData = null, isLoading }) {
  const { register, handleSubmit, reset, formState: { errors } } = useForm({
    resolver: zodResolver(transactionSchema),
    values: initialData || {
      type: 'expense',
      amount: undefined,
      description: '',
      category: '',
      date: new Date().toISOString().split('T')[0],
    },
  });

  if (!isOpen) return null;

  const handleFormSubmit = (data) => {
    onSubmit(data);
    reset();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/45 p-4 backdrop-blur-sm">
      <div className="w-full max-w-xl rounded-[28px] bg-white p-6 shadow-2xl">
        <h2 className="text-2xl font-semibold text-slate-950">{initialData ? 'Update transaction' : 'Add transaction'}</h2>
        <p className="mt-1 text-sm text-slate-500">Keep your ledger clean with complete, categorized entries.</p>

        <form onSubmit={handleSubmit(handleFormSubmit)} className="mt-6 space-y-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="rounded-2xl border border-slate-200 p-4">
              <span className="text-sm font-medium text-slate-700">Type</span>
              <select {...register('type')} className="mt-2 w-full rounded-xl border border-slate-200 px-3 py-2 outline-none focus:border-cyan-500">
                <option value="expense">Expense</option>
                <option value="income">Income</option>
              </select>
              {errors.type && <p className="mt-2 text-sm text-rose-500">{errors.type.message}</p>}
            </label>

            <label className="rounded-2xl border border-slate-200 p-4">
              <span className="text-sm font-medium text-slate-700">Amount</span>
              <input
                type="number"
                step="0.01"
                placeholder="0.00"
                {...register('amount', { valueAsNumber: true })}
                className="mt-2 w-full rounded-xl border border-slate-200 px-3 py-2 outline-none focus:border-cyan-500"
              />
              {errors.amount && <p className="mt-2 text-sm text-rose-500">{errors.amount.message}</p>}
            </label>
          </div>

          <label className="block rounded-2xl border border-slate-200 p-4">
            <span className="text-sm font-medium text-slate-700">Description</span>
            <input
              type="text"
              placeholder="Example: Grocery run"
              {...register('description')}
              className="mt-2 w-full rounded-xl border border-slate-200 px-3 py-2 outline-none focus:border-cyan-500"
            />
            {errors.description && <p className="mt-2 text-sm text-rose-500">{errors.description.message}</p>}
          </label>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="rounded-2xl border border-slate-200 p-4">
              <span className="text-sm font-medium text-slate-700">Category</span>
              <select {...register('category')} className="mt-2 w-full rounded-xl border border-slate-200 px-3 py-2 outline-none focus:border-cyan-500">
                <option value="">Select category</option>
                {TRANSACTION_CATEGORIES.map((category) => (
                  <option key={category} value={category}>{category}</option>
                ))}
              </select>
              {errors.category && <p className="mt-2 text-sm text-rose-500">{errors.category.message}</p>}
            </label>

            <label className="rounded-2xl border border-slate-200 p-4">
              <span className="text-sm font-medium text-slate-700">Date</span>
              <input type="date" {...register('date')} className="mt-2 w-full rounded-xl border border-slate-200 px-3 py-2 outline-none focus:border-cyan-500" />
              {errors.date && <p className="mt-2 text-sm text-rose-500">{errors.date.message}</p>}
            </label>
          </div>

          <div className="flex justify-end gap-3">
            <button type="button" onClick={onClose} className="rounded-2xl border border-slate-200 px-5 py-3 font-medium text-slate-700 transition hover:bg-slate-50">
              Cancel
            </button>
            <button type="submit" disabled={isLoading} className="rounded-2xl bg-slate-950 px-5 py-3 font-medium text-white transition hover:bg-slate-800 disabled:opacity-60">
              {isLoading ? 'Saving...' : initialData ? 'Save changes' : 'Create transaction'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function Transactions() {
  const queryClient = useQueryClient();
  const [filters, setFilters] = useState({ type: '', category: '', startDate: '', endDate: '', search: '', page: 1 });
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTransaction, setEditingTransaction] = useState(null);

  const { data, isLoading, isError } = useQuery(['transactions', filters], () =>
    api.get('/transactions', { params: { ...filters, limit: 12 } }).then((res) => res.data)
  );

  const transactions = data?.transactions || [];
  const summary = useMemo(() => transactions.reduce((acc, transaction) => {
    if (transaction.type === 'income') acc.income += transaction.amount;
    else acc.expense += transaction.amount;
    return acc;
  }, { income: 0, expense: 0 }), [transactions]);

  const invalidate = () => {
    queryClient.invalidateQueries('transactions');
    queryClient.invalidateQueries('stats');
    queryClient.invalidateQueries('insights');
  };

  const addMutation = useMutation((payload) => api.post('/transactions', payload), {
    onSuccess: () => {
      invalidate();
      toast.success('Transaction added.');
      setIsModalOpen(false);
    },
    onError: () => toast.error('Failed to add transaction'),
  });

  const updateMutation = useMutation(({ id, payload }) => api.put(`/transactions/${id}`, payload), {
    onSuccess: () => {
      invalidate();
      toast.success('Transaction updated.');
      setIsModalOpen(false);
      setEditingTransaction(null);
    },
    onError: () => toast.error('Failed to update transaction'),
  });

  const deleteMutation = useMutation((id) => api.delete(`/transactions/${id}`), {
    onSuccess: () => {
      invalidate();
      toast.success('Transaction deleted.');
    },
    onError: () => toast.error('Failed to delete transaction'),
  });

  if (isLoading) return <Loader />;
  if (isError) return <div className="rounded-3xl bg-rose-50 p-6 text-rose-600">Could not load transactions.</div>;

  return (
    <div className="space-y-6">
      <section className="grid gap-4 md:grid-cols-3">
        <div className="rounded-[28px] border border-slate-200 bg-white p-6 shadow-sm">
          <p className="text-sm text-slate-500">Visible income</p>
          <p className="mt-2 text-3xl font-semibold text-emerald-600">{formatCurrency(summary.income)}</p>
        </div>
        <div className="rounded-[28px] border border-slate-200 bg-white p-6 shadow-sm">
          <p className="text-sm text-slate-500">Visible expenses</p>
          <p className="mt-2 text-3xl font-semibold text-rose-600">{formatCurrency(summary.expense)}</p>
        </div>
        <div className="rounded-[28px] border border-slate-200 bg-white p-6 shadow-sm">
          <p className="text-sm text-slate-500">Transactions on page</p>
          <p className="mt-2 text-3xl font-semibold text-slate-950">{transactions.length}</p>
        </div>
      </section>

      <section className="rounded-[28px] border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-col gap-4 xl:flex-row xl:items-end xl:justify-between">
          <div>
            <h3 className="text-xl font-semibold text-slate-950">Filter your ledger</h3>
            <p className="text-sm text-slate-500">Search descriptions, narrow by category, and review entries faster.</p>
          </div>
          <button onClick={() => setIsModalOpen(true)} className="inline-flex items-center gap-2 rounded-2xl bg-slate-950 px-5 py-3 font-medium text-white transition hover:bg-slate-800">
            <FiPlus />
            Add transaction
          </button>
        </div>

        <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-5">
          <input
            type="text"
            placeholder="Search description"
            value={filters.search}
            onChange={(e) => setFilters((prev) => ({ ...prev, search: e.target.value, page: 1 }))}
            className="rounded-2xl border border-slate-200 px-4 py-3 outline-none focus:border-cyan-500"
          />
          <select value={filters.type} onChange={(e) => setFilters((prev) => ({ ...prev, type: e.target.value, page: 1 }))} className="rounded-2xl border border-slate-200 px-4 py-3 outline-none focus:border-cyan-500">
            <option value="">All types</option>
            <option value="income">Income</option>
            <option value="expense">Expense</option>
          </select>
          <select value={filters.category} onChange={(e) => setFilters((prev) => ({ ...prev, category: e.target.value, page: 1 }))} className="rounded-2xl border border-slate-200 px-4 py-3 outline-none focus:border-cyan-500">
            <option value="">All categories</option>
            {TRANSACTION_CATEGORIES.map((category) => (
              <option key={category} value={category}>{category}</option>
            ))}
          </select>
          <input type="date" value={filters.startDate} onChange={(e) => setFilters((prev) => ({ ...prev, startDate: e.target.value, page: 1 }))} className="rounded-2xl border border-slate-200 px-4 py-3 outline-none focus:border-cyan-500" />
          <input type="date" value={filters.endDate} onChange={(e) => setFilters((prev) => ({ ...prev, endDate: e.target.value, page: 1 }))} className="rounded-2xl border border-slate-200 px-4 py-3 outline-none focus:border-cyan-500" />
        </div>
      </section>

      <section className="overflow-hidden rounded-[28px] border border-slate-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="min-w-full">
            <thead className="bg-slate-50">
              <tr className="text-left text-sm text-slate-500">
                <th className="px-6 py-4 font-medium">Date</th>
                <th className="px-6 py-4 font-medium">Description</th>
                <th className="px-6 py-4 font-medium">Category</th>
                <th className="px-6 py-4 font-medium">Type</th>
                <th className="px-6 py-4 font-medium">Amount</th>
                <th className="px-6 py-4 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {transactions.length ? (
                transactions.map((transaction) => (
                  <tr key={transaction._id} className="border-t border-slate-100">
                    <td className="px-6 py-4 text-sm text-slate-600">{new Date(transaction.date).toLocaleDateString()}</td>
                    <td className="px-6 py-4"><p className="font-medium text-slate-900">{transaction.description}</p></td>
                    <td className="px-6 py-4">
                      <span className="rounded-full bg-cyan-50 px-3 py-1 text-xs font-medium text-cyan-700">{transaction.category}</span>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`rounded-full px-3 py-1 text-xs font-medium ${transaction.type === 'income' ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'}`}>
                        {transaction.type}
                      </span>
                    </td>
                    <td className={`px-6 py-4 font-semibold ${transaction.type === 'income' ? 'text-emerald-600' : 'text-rose-600'}`}>
                      {transaction.type === 'income' ? '+' : '-'}{formatCurrency(transaction.amount)}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <button
                          onClick={() => {
                            setEditingTransaction({ ...transaction, date: new Date(transaction.date).toISOString().split('T')[0] });
                            setIsModalOpen(true);
                          }}
                          className="rounded-xl bg-slate-100 p-2 text-slate-700 transition hover:bg-slate-200"
                        >
                          <FiEdit2 />
                        </button>
                        <button
                          onClick={() => {
                            if (window.confirm('Delete this transaction?')) deleteMutation.mutate(transaction._id);
                          }}
                          className="rounded-xl bg-rose-50 p-2 text-rose-600 transition hover:bg-rose-100"
                        >
                          <FiTrash2 />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="6" className="px-6 py-12 text-center text-sm text-slate-500">
                    No matching transactions. Try broader filters or load demo data from the dashboard.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {data?.totalPages > 1 && (
        <div className="flex flex-wrap gap-2">
          {Array.from({ length: data.totalPages }, (_, index) => index + 1).map((page) => (
            <button
              key={page}
              onClick={() => setFilters((prev) => ({ ...prev, page }))}
              className={`rounded-2xl px-4 py-2 text-sm font-medium transition ${filters.page === page ? 'bg-slate-950 text-white' : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'}`}
            >
              {page}
            </button>
          ))}
        </div>
      )}

      <TransactionModal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setEditingTransaction(null);
        }}
        onSubmit={(formData) => {
          if (editingTransaction) {
            updateMutation.mutate({ id: editingTransaction._id, payload: formData });
            return;
          }
          addMutation.mutate(formData);
        }}
        initialData={editingTransaction}
        isLoading={addMutation.isLoading || updateMutation.isLoading}
      />
    </div>
  );
}
