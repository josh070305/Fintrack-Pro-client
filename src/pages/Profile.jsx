import { useContext, useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import toast from 'react-hot-toast';
import { useMutation } from 'react-query';
import { AuthContext } from '../context/AuthContext';
import { formatCurrency } from '../utils/formatCurrency';

const profileSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  currency: z.string().min(1, 'Currency required'),
  monthlyIncomeGoal: z.number().positive('Income goal must be positive').optional().or(z.literal('')),
  emailNotifications: z.boolean(),
  newPassword: z.string().optional().or(z.literal('')),
});

const currencies = ['USD', 'EUR', 'GBP', 'INR'];

export default function Profile() {
  const { user, updateProfile } = useContext(AuthContext);
  const [isEditing, setIsEditing] = useState(false);

  const { register, handleSubmit, reset, formState: { errors } } = useForm({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      name: '',
      currency: 'USD',
      monthlyIncomeGoal: '',
      emailNotifications: true,
      newPassword: '',
    },
  });

  useEffect(() => {
    reset({
      name: user?.name || '',
      currency: user?.currency || 'USD',
      monthlyIncomeGoal: user?.monthlyIncomeGoal || '',
      emailNotifications: user?.emailNotifications ?? true,
      newPassword: '',
    });
  }, [user, reset]);

  const mutation = useMutation((payload) => updateProfile(payload), {
    onSuccess: () => {
      toast.success('Profile updated successfully.');
      setIsEditing(false);
    },
    onError: () => toast.error('Failed to update profile'),
  });

  if (!user) return <div className="rounded-3xl bg-rose-50 p-6 text-rose-600">Profile data is unavailable.</div>;

  const memberSince = user.createdAt
    ? new Date(user.createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })
    : 'Recently joined';

  return (
    <div className="grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
      <section className="rounded-[28px] border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-col gap-4 border-b border-slate-100 pb-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <div className="flex h-16 w-16 items-center justify-center rounded-[22px] bg-slate-950 text-xl font-semibold text-cyan-300">
              {(user.name || 'U').split(' ').map((part) => part[0]).join('').slice(0, 2).toUpperCase()}
            </div>
            <div>
              <h3 className="text-2xl font-semibold text-slate-950">{user.name}</h3>
              <p className="text-slate-500">{user.email}</p>
              <p className="mt-1 text-sm text-slate-400">Member since {memberSince}</p>
            </div>
          </div>
          <button onClick={() => setIsEditing((value) => !value)} className="rounded-2xl bg-slate-950 px-5 py-3 font-medium text-white transition hover:bg-slate-800">
            {isEditing ? 'Stop editing' : 'Edit profile'}
          </button>
        </div>

        {isEditing ? (
          <form
            onSubmit={handleSubmit((formData) => {
              const payload = {
                name: formData.name,
                currency: formData.currency,
                monthlyIncomeGoal: formData.monthlyIncomeGoal ? Number(formData.monthlyIncomeGoal) : undefined,
                emailNotifications: formData.emailNotifications,
              };

              if (formData.newPassword) payload.password = formData.newPassword;
              mutation.mutate(payload);
            })}
            className="mt-6 space-y-5"
          >
            <label className="block rounded-2xl border border-slate-200 p-4">
              <span className="text-sm font-medium text-slate-700">Full name</span>
              <input type="text" {...register('name')} className="mt-2 w-full rounded-xl border border-slate-200 px-3 py-2 outline-none focus:border-cyan-500" />
              {errors.name && <p className="mt-2 text-sm text-rose-500">{errors.name.message}</p>}
            </label>

            <div className="grid gap-4 sm:grid-cols-2">
              <label className="rounded-2xl border border-slate-200 p-4">
                <span className="text-sm font-medium text-slate-700">Currency</span>
                <select {...register('currency')} className="mt-2 w-full rounded-xl border border-slate-200 px-3 py-2 outline-none focus:border-cyan-500">
                  {currencies.map((currency) => (
                    <option key={currency} value={currency}>{currency}</option>
                  ))}
                </select>
              </label>

              <label className="rounded-2xl border border-slate-200 p-4">
                <span className="text-sm font-medium text-slate-700">Monthly income goal</span>
                <input type="number" step="0.01" {...register('monthlyIncomeGoal', { valueAsNumber: true })} className="mt-2 w-full rounded-xl border border-slate-200 px-3 py-2 outline-none focus:border-cyan-500" />
                {errors.monthlyIncomeGoal && <p className="mt-2 text-sm text-rose-500">{errors.monthlyIncomeGoal.message}</p>}
              </label>
            </div>

            <label className="block rounded-2xl border border-slate-200 p-4">
              <span className="text-sm font-medium text-slate-700">New password</span>
              <input type="password" placeholder="Leave blank to keep the current password" {...register('newPassword')} className="mt-2 w-full rounded-xl border border-slate-200 px-3 py-2 outline-none focus:border-cyan-500" />
            </label>

            <label className="flex items-center gap-3 rounded-2xl border border-slate-200 p-4">
              <input type="checkbox" {...register('emailNotifications')} className="h-4 w-4 rounded" />
              <span className="text-sm text-slate-700">Email me about budget alerts and monthly summaries</span>
            </label>

            <div className="flex justify-end gap-3">
              <button type="button" onClick={() => setIsEditing(false)} className="rounded-2xl border border-slate-200 px-5 py-3 font-medium text-slate-700 transition hover:bg-slate-50">
                Cancel
              </button>
              <button type="submit" disabled={mutation.isLoading} className="rounded-2xl bg-slate-950 px-5 py-3 font-medium text-white transition hover:bg-slate-800 disabled:opacity-60">
                {mutation.isLoading ? 'Saving...' : 'Save changes'}
              </button>
            </div>
          </form>
        ) : (
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            <div className="rounded-2xl bg-slate-50 p-5">
              <p className="text-sm text-slate-500">Preferred currency</p>
              <p className="mt-2 text-xl font-semibold text-slate-950">{user.currency || 'USD'}</p>
            </div>
            <div className="rounded-2xl bg-slate-50 p-5">
              <p className="text-sm text-slate-500">Monthly income goal</p>
              <p className="mt-2 text-xl font-semibold text-slate-950">
                {user.monthlyIncomeGoal ? formatCurrency(user.monthlyIncomeGoal, user.currency) : 'Not set'}
              </p>
            </div>
            <div className="rounded-2xl bg-slate-50 p-5">
              <p className="text-sm text-slate-500">Email notifications</p>
              <p className="mt-2 text-xl font-semibold text-slate-950">{user.emailNotifications ? 'Enabled' : 'Disabled'}</p>
            </div>
            <div className="rounded-2xl bg-slate-50 p-5">
              <p className="text-sm text-slate-500">Account status</p>
              <p className="mt-2 text-xl font-semibold text-emerald-600">Active</p>
            </div>
          </div>
        )}
      </section>

      <section className="space-y-6">
        <div className="rounded-[28px] bg-slate-950 p-6 text-white shadow-xl">
          <p className="text-sm uppercase tracking-[0.24em] text-cyan-300">Account snapshot</p>
          <h3 className="mt-3 text-2xl font-semibold">Your preferences shape every chart, budget, and report.</h3>
          <p className="mt-3 text-sm text-slate-300">
            Choose your default currency, define a monthly target, and keep notifications on when you want budget alerts automatically.
          </p>
        </div>

        <div className="rounded-[28px] border border-slate-200 bg-white p-6 shadow-sm">
          <h4 className="text-lg font-semibold text-slate-950">Quick account facts</h4>
          <div className="mt-5 space-y-4 text-sm">
            <div className="flex items-center justify-between">
              <span className="text-slate-500">Email address</span>
              <span className="font-medium text-slate-900">{user.email}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-500">Member since</span>
              <span className="font-medium text-slate-900">{memberSince}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-500">Default currency</span>
              <span className="font-medium text-slate-900">{user.currency || 'USD'}</span>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
