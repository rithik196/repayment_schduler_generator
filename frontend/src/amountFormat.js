export function formatAmountInput(value) {
  const [integer, fraction] = String(value).split('.');
  const grouped = integer.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  return fraction === undefined ? grouped : `${grouped}.${fraction}`;
}

export function parseAmountInput(value) {
  const ungrouped = value.replace(/,/g, '');
  return /^-?\d*\.?\d*$/.test(ungrouped) ? ungrouped : null;
}

export function formatMoney(value) {
  return Number(value).toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });
}
