export const formatCurrency = (amount, currencyCode) => {
  if (amount === undefined || amount === null) return '';
  const num = typeof amount === 'number' ? amount : parseFloat(amount) || 0;
  
  // Use id-ID locale to force dot as thousands separator and no decimals
  const formattedNum = new Intl.NumberFormat('id-ID', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(num);
  
  return `${currencyCode} ${formattedNum}`;
};
