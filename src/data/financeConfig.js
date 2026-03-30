export const TRANSACTION_CATEGORIES = [
  'Food & Dining',
  'Shopping',
  'Transportation',
  'Entertainment',
  'Bills & Utilities',
  'Healthcare',
  'Education',
  'Travel',
  'Salary',
  'Freelance',
  'Investment',
  'Gift',
  'Other',
];

export const BUDGET_CATEGORIES = TRANSACTION_CATEGORIES.filter(
  (category) => !['Salary', 'Freelance', 'Investment', 'Gift'].includes(category)
);

export const MONTH_NAMES = Array.from({ length: 12 }, (_, index) =>
  new Date(2024, index).toLocaleString('default', { month: 'long' })
);
