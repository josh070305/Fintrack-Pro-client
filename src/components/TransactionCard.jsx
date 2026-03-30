import { formatCurrency } from '../utils/formatCurrency';

export const TransactionCard = ({ transaction, onEdit, onDelete }) => {
  return (
    <tr className="border-b hover:bg-gray-50">
      <td className="px-6 py-4 text-sm">{new Date(transaction.date).toLocaleDateString()}</td>
      <td className="px-6 py-4 text-sm">{transaction.description}</td>
      <td className="px-6 py-4 text-sm">
        <span className="px-3 py-1 rounded-full bg-blue-100 text-blue-700 text-xs">{transaction.category}</span>
      </td>
      <td className="px-6 py-4 text-sm">
        <span
          className={`px-3 py-1 rounded-full text-xs font-medium ${
            transaction.type === 'income' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
          }`}
        >
          {transaction.type}
        </span>
      </td>
      <td className={`px-6 py-4 text-sm font-bold ${transaction.type === 'income' ? 'text-green-600' : 'text-red-600'}`}>
        {transaction.type === 'income' ? '+' : '-'}
        {formatCurrency(transaction.amount, 'USD')}
      </td>
      <td className="px-6 py-4 text-sm">
        <button onClick={() => onEdit(transaction)} className="text-brand hover:underline mr-4">
          Edit
        </button>
        <button onClick={() => onDelete(transaction._id)} className="text-red-500 hover:underline">
          Delete
        </button>
      </td>
    </tr>
  );
};
