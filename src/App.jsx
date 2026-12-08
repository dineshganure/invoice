import { useState } from 'react';
import BillingForm from './components/BillingForm.jsx';
import Invoice from './components/Invoice.jsx';
import { emptyBill, money, sampleBill, totals, validate } from './billing.js';
import { createPdfFile, downloadPdf } from './pdf.js';

export default function App() {
  const [bill, setBill] = useState(emptyBill);
  const [checked, setChecked] = useState(false);
  const [status, setStatus] = useState('');
  const errors = checked ? validate(bill) : {};

  const update = (next) => { setStatus(''); setBill(next); };

  // Every output button runs the same checks first.
  const ready = () => {
    setChecked(true);
    const ok = Object.keys(validate(bill)).length === 0;
    setStatus(ok ? '' : 'Please fix the highlighted fields in the form.');
    return ok;
  };

  const generate = () => {
    if (!ready()) return;
    setStatus('Bill is ready to print or download.');
    document.getElementById('invoice').scrollIntoView({ behavior: 'smooth', block: 'start' });
  };
  const print = () => ready() && window.print();
  const download = async () => {
    if (!ready()) return;
    try {
      await downloadPdf(bill);
      setStatus('PDF downloaded.');
    } catch (err) {
      setStatus(`Could not create the PDF: ${err.message}`);
    }
  };
  const share = async () => {
    if (!ready()) return;
    try {
      const file = await createPdfFile(bill);
      const shareData = {
        title: `Bill ${bill.billNo}`,
        text: `Bill ${bill.billNo} for ${bill.customer} - Rs. ${money(totals(bill).grand)}`,
        files: [file],
      };
      const canShareFiles = typeof navigator.share === 'function'
        && (!navigator.canShare || navigator.canShare({ files: [file] }));

      if (canShareFiles) {
        await navigator.share(shareData);
        setStatus('Bill shared.');
        return;
      }

      await downloadPdf(bill);
      const message = `${shareData.text}\n\nPDF downloaded. Please attach the downloaded bill in WhatsApp.`;
      window.open(`https://wa.me/?text=${encodeURIComponent(message)}`, '_blank', 'noopener,noreferrer');
      setStatus('PDF downloaded and WhatsApp opened.');
    } catch (err) {
      if (err.name === 'AbortError') {
        setStatus('Sharing cancelled.');
      } else {
        setStatus(`Could not share the PDF: ${err.message}`);
      }
    }
  };
  const clear = () => {
    if (!window.confirm('Clear all details of this bill?')) return;
    setBill(emptyBill());
    setChecked(false);
    setStatus('');
  };
  const loadSample = () => { setBill(sampleBill()); setChecked(false); setStatus(''); };

  return (
    <>
      <header className="appbar">
        <h1>Shivaganga Traders <small>GST Billing</small></h1>
        <button type="button" className="link" onClick={loadSample}>Load sample bill</button>
      </header>
      <main>
        <section className="form-panel" aria-label="Billing form">
          <BillingForm bill={bill} setBill={update} errors={errors} />
        </section>
        <section className="preview-panel" aria-label="Invoice preview">
          <div className="actions">
            <button type="button" className="primary" onClick={generate}>Generate Bill</button>
            <button type="button" onClick={print}>Print Bill</button>
            <button type="button" onClick={download}>Download PDF</button>
            <button type="button" onClick={share}>Share Bill</button>
            <button type="button" className="danger" onClick={clear}>Clear Form</button>
          </div>
          <p className="status" role="status">{status}</p>
          <Invoice bill={bill} />
        </section>
      </main>
    </>
  );
}
