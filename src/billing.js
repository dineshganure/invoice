// Calculations and validation. Money is held in whole paise to avoid rounding drift.
const round = (n) => Math.round(n + 1e-6);
const num = (s) => (s === '' || s === '.' ? 0 : Number(s));

export const money = (paise) => (paise / 100).toFixed(2);

let nextId = 1;
export const newItem = (fields = {}) => ({ id: nextId++, name: '', qty: '1', unit: '', rate: '', ...fields });

export const today = () => {
  const d = new Date();
  const p = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
};

export const emptyBill = () => ({
  billNo: '', date: today(), customer: '', type: 'CASH',
  cgst: '0', sgst: '0', zeroTax: 'included', items: [newItem()],
});

export const sampleBill = () => ({
  ...emptyBill(),
  billNo: '2705', date: '2026-11-20', customer: 'Chief Warden Veterinary College Bidar',
  items: [
    newItem({ name: 'Filter membrane', rate: '1450' }),
    newItem({ name: 'Pre-filter spun', rate: '280' }),
    newItem({ name: 'Flow-450', rate: '350' }),
    newItem({ name: 'Filter pipe', qty: '10', unit: 'ft', rate: '15' }),
    newItem({ name: 'Fitting and service charge', qty: '', rate: '350' }),
  ],
});

// A blank quantity means a flat charge (e.g. service charge): amount = rate.
export const amountOf = (item) => round((item.qty === '' ? 1 : num(item.qty)) * num(item.rate) * 100);

export const isBlank = (item) => !item.name.trim() && item.rate === '';

export function totals(bill) {
  const subtotal = bill.items.reduce((sum, item) => sum + amountOf(item), 0);
  const cgst = round((subtotal * num(bill.cgst)) / 100);
  const sgst = round((subtotal * num(bill.sgst)) / 100);
  return { subtotal, cgst, sgst, grand: subtotal + cgst + sgst };
}

export function taxNote(bill) {
  if (num(bill.cgst) + num(bill.sgst) > 0) return `Total includes GST (CGST ${num(bill.cgst)}% + SGST ${num(bill.sgst)}%)`;
  return bill.zeroTax === 'included' ? '(Incl. of Tax)' : 'GST not applicable. No tax added.';
}

// The built-in PDF fonts only cover English / Western European characters.
const SUPPORTED = /^[\x20-\x7E\xA0-\xFF–—‘’“”]*$/;

export function validate(bill) {
  const errors = {};
  const text = (key, value, label) => {
    if (!value.trim()) errors[key] = `Enter the ${label}.`;
    else if (!SUPPORTED.test(value)) errors[key] = 'Use English letters, numbers and punctuation only.';
  };
  text('billNo', bill.billNo, 'bill number');
  text('customer', bill.customer, 'customer name');
  if (!bill.date) errors.date = 'Choose the bill date.';
  for (const key of ['cgst', 'sgst']) {
    if (num(bill[key]) > 50) errors[key] = 'Enter a percentage from 0 to 50.';
  }
  const filled = bill.items.filter((i) => !isBlank(i));
  if (!filled.length) errors.items = 'Add at least one product with a name and rate.';
  for (const item of filled) {
    const problems = [];
    if (!item.name.trim()) problems.push('enter the product name');
    if (!SUPPORTED.test(item.name + item.unit)) problems.push('use English characters only');
    if (!(num(item.rate) > 0)) problems.push('enter a rate above 0');
    if (item.qty !== '' && !(num(item.qty) > 0)) problems.push('quantity must be above 0, or blank for a flat charge');
    if (num(item.qty) > 100000 || num(item.rate) > 10000000) problems.push('the number is too large');
    if (problems.length) errors[`item-${item.id}`] = `Please ${problems.join('; ')}.`;
  }
  return errors;
}
