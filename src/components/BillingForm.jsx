import Field from './Field.jsx';
import DecimalInput from './DecimalInput.jsx';
import ProductTable from './ProductTable.jsx';
import { money, newItem, totals } from '../billing.js';

export default function BillingForm({ bill, setBill, errors }) {
  const set = (key, value) => setBill((b) => ({ ...b, [key]: value }));
  const setItem = (id, key, value) =>
    setBill((b) => ({ ...b, items: b.items.map((i) => (i.id === id ? { ...i, [key]: value } : i)) }));
  const addItem = () => setBill((b) => ({ ...b, items: [...b.items, newItem()] }));
  const removeItem = (id) =>
    setBill((b) => {
      const items = b.items.filter((i) => i.id !== id);
      return { ...b, items: items.length ? items : [newItem()] };
    });
  const sums = totals(bill);
  const zeroTax = !Number(bill.cgst) && !Number(bill.sgst);

  return (
    <form onSubmit={(e) => e.preventDefault()} noValidate>
      <fieldset>
        <legend>Bill and customer</legend>
        <div className="grid">
          <Field label="Bill number" error={errors.billNo}>
            <input value={bill.billNo} maxLength={20} onChange={(e) => set('billNo', e.target.value)} />
          </Field>
          <Field label="Date" error={errors.date}>
            <input type="date" value={bill.date} onChange={(e) => set('date', e.target.value)} />
          </Field>
          <Field label="Customer name (printed after “Shri.”)" error={errors.customer} wide>
            <input value={bill.customer} maxLength={80} onChange={(e) => set('customer', e.target.value)} />
          </Field>
          <Field label="Billing type">
            <select value={bill.type} onChange={(e) => set('type', e.target.value)}>
              <option>CASH</option>
              <option>CREDIT</option>
            </select>
          </Field>
        </div>
      </fieldset>

      <fieldset>
        <legend>Products</legend>
        <ProductTable items={bill.items} errors={errors} onChange={setItem} onRemove={removeItem} onAdd={addItem} />
      </fieldset>

      <fieldset>
        <legend>GST</legend>
        <div className="grid">
          <Field label="CGST %" error={errors.cgst}>
            <DecimalInput value={bill.cgst} onChange={(v) => set('cgst', v)} />
          </Field>
          <Field label="SGST %" error={errors.sgst}>
            <DecimalInput value={bill.sgst} onChange={(v) => set('sgst', v)} />
          </Field>
          {zeroTax && (
            <Field label="With 0% GST, print on the bill" wide>
              <select value={bill.zeroTax} onChange={(e) => set('zeroTax', e.target.value)}>
                <option value="included">Rates already include tax</option>
                <option value="none">GST not applicable</option>
              </select>
            </Field>
          )}
        </div>
        <dl className="totals">
          <dt>Subtotal</dt><dd>{money(sums.subtotal)}</dd>
          <dt>CGST</dt><dd>{money(sums.cgst)}</dd>
          <dt>SGST</dt><dd>{money(sums.sgst)}</dd>
          <dt className="grand">Grand Total</dt><dd className="grand">₹ {money(sums.grand)}</dd>
        </dl>
      </fieldset>
    </form>
  );
}
