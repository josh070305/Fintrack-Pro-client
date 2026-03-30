import { formatCurrency } from '../utils/formatCurrency';

export const BudgetCard = ({ budget, onDelete }) => {
  const statusColor =
    budget.percentUsed >= 100 ? 'bg-red-500' : budget.percentUsed >= 75 ? 'bg-yellow-500' : 'bg-green-500';

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <div className="flex justify-between items-start mb-4">
        <h3 className="text-lg font-semibold text-slate-900">{budget.category}</h3>
        <button
          onClick={() => onDelete(budget._id)}
          className="text-red-500 hover:text-red-700 text-sm font-medium"
        >
          Delete
        </button>
      </div>
      <div className="mb-4">
        <div className="w-full bg-gray-200 rounded-full h-2">
          <div className={`h-2 rounded-full ${statusColor}`} style={{ width: `${Math.min(budget.percentUsed, 100)}%` }}></div>
        </div>
      </div>
      <div className="space-y-2">
        <div className="flex justify-between text-sm">
          <span className="text-gray-600">Spent</span>
          <span className="font-semibold text-slate-900">{formatCurrency(budget.spent, 'USD')}</span>
        </div>
        <div className="flex justify-between text-sm">
          <span className="text-gray-600">Limit</span>
          <span className="font-semibold text-slate-900">{formatCurrency(budget.limit, 'USD')}</span>
        </div>
        <div className="flex justify-between text-sm">
          <span className="text-gray-600">Remaining</span>
          <span className={`font-semibold ${budget.remaining > 0 ? 'text-green-600' : 'text-red-600'}`}>
            {formatCurrency(budget.remaining, 'USD')}
          </span>
        </div>
        <div className="flex justify-between text-sm pt-2 border-t">
          <span className="text-gray-600">Used</span>
          <span className="font-semibold text-slate-900">{budget.percentUsed.toFixed(1)}%</span>
        </div>
      </div>
    </div>
  );
};
