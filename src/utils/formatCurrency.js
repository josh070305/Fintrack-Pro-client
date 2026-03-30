export const formatCurrency = (amount, currency) => {
  const savedUser = typeof window !== 'undefined' ? window.localStorage.getItem('user') : null;
  let userCurrency = null;

  if (savedUser) {
    try {
      userCurrency = JSON.parse(savedUser)?.currency || null;
    } catch (error) {
      userCurrency = null;
    }
  }

  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: currency || userCurrency || 'USD',
    maximumFractionDigits: 0,
  }).format(amount);
};
