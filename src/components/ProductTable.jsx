import DecimalInput from './DecimalInput.jsx';
import { amountOf, money } from '../billing.js';

export default function ProductTable({ items, errors, onChange, onRemove, onAdd }) {
  return (
    <>
      <div className="products">
        <div className="row head" aria-hidden="true">
          <span>No.</span><span>Particulars</span><span>Qty</span><span>Unit</span><span>Rate</span><span>Amount</span><span />
        </div>
        {items.map((item, i) => (
          <div key={item.id}>
            <div className="row">
              <span className="sl">{i + 1}</span>
              <input className="name" aria-label={`Product ${i + 1} name`} placeholder="Product name" maxLength={150}
                value={item.name} onChange={(e) => onChange(item.id, 'name', e.target.value)} />
              <DecimalInput aria-label={`Product ${i + 1} quantity`} placeholder="Qty" places={3}
                value={item.qty} onChange={(v) => onChange(item.id, 'qty', v)} />
              <input aria-label={`Product ${i + 1} unit`} placeholder="Unit" maxLength={6}
                value={item.unit} onChange={(e) => onChange(item.id, 'unit', e.target.value)} />
              <DecimalInput aria-label={`Product ${i + 1} rate`} placeholder="Rate"
                value={item.rate} onChange={(v) => onChange(item.id, 'rate', v)} />
              <output>{money(amountOf(item))}</output>
              <button type="button" className="remove" aria-label={`Remove product ${i + 1}`} title="Remove row"
                onClick={() => onRemove(item.id)}>×</button>
            </div>
            {errors[`item-${item.id}`] && <em className="error">{errors[`item-${item.id}`]}</em>}
          </div>
        ))}
      </div>
      {errors.items && <em className="error">{errors.items}</em>}
      <button type="button" onClick={onAdd}>+ Add Product</button>
      <p className="hint">Unit is optional (ft, kg). For a service charge, leave Qty empty and enter the charge as Rate.</p>
    </>
  );
}
