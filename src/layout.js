// Single source of truth for the A4 invoice. Returns drawing instructions (in points,
// origin top-left) used by both the on-screen/print SVG and the PDF, so they match.
import { Font, FontNames, Encodings } from '@pdf-lib/standard-fonts';
import { BUSINESS } from './business.js';
import { amountOf, isBlank, money, taxNote, totals } from './billing.js';

export const PAGE = { w: 595.28, h: 841.89 };

const METRICS = {
  regular: Font.load(FontNames.Helvetica),
  bold: Font.load(FontNames.HelveticaBold),
  title: Font.load(FontNames.TimesRomanBold),
};

export const clean = (s) => String(s).replace(/\s/g, ' ')
  .replace(/[^\x20-\x7E\xA0-\xFF–—‘’“”]/g, '?');

export function widthOf(str, size, font) {
  let total = 0;
  for (const ch of str) {
    const { name } = Encodings.WinAnsi.encodeUnicodeCodePoint(ch.codePointAt(0));
    total += METRICS[font].getWidthOfGlyph(name) || 250;
  }
  return (total * size) / 1000;
}

function wrap(str, size, max) {
  const lines = [];
  let line = '';
  for (let word of clean(str).trim().split(/ +/)) {
    const joined = line ? `${line} ${word}` : word;
    if (widthOf(joined, size, 'regular') <= max) { line = joined; continue; }
    if (line) lines.push(line);
    while (widthOf(word, size, 'regular') > max) {
      let n = word.length - 1;
      while (widthOf(word.slice(0, n), size, 'regular') > max) n--;
      lines.push(word.slice(0, n));
      word = word.slice(n);
    }
    line = word;
  }
  lines.push(line);
  return lines;
}

const L = 28, R = PAGE.w - 28, TOP = 28, BOTTOM = PAGE.h - 28, MID = PAGE.w / 2;
const X = { sl: L, name: L + 42, qty: R - 230, rate: R - 175, amt: R - 100 };
const HEAD_TOP = 224, HEAD_BOTTOM = 244, SUM_TOP = 660, ROW = 21, LINE = 14;
const SUM_BOTTOM = SUM_TOP + ROW * 4;

const formatDate = (iso) => (iso ? iso.split('-').reverse().join('/') : '');

export function layoutInvoice(bill) {
  const rows = bill.items.filter((i) => !isBlank(i)).map((item, index) => {
    const lines = wrap(item.name, 11, X.qty - X.name - 14);
    return { item, index, lines, height: lines.length * LINE + 8 };
  });
  const pages = [[]];
  let used = 0;
  for (const row of rows) {
    if (used + row.height > SUM_TOP - HEAD_BOTTOM - 4) { pages.push([]); used = 0; }
    pages[pages.length - 1].push(row);
    used += row.height;
  }
  const sums = totals(bill);

  return pages.map((pageRows, p) => {
    const ops = [];
    const line = (x1, y1, x2, y2, w = 0.7) => ops.push({ t: 'line', x1, y1, x2, y2, w });
    const rect = (x, y, w, h, fill = false) => ops.push({ t: 'rect', x, y, w, h, fill });
    const text = (value, x, y, { size = 11, font = 'regular', align = 'left', max, white = false } = {}) => {
      const str = clean(value);
      if (!str) return;
      let s = size;
      let w = widthOf(str, s, font);
      if (max && w > max) { s = (s * max) / w; w = max; }
      const left = align === 'center' ? x - w / 2 : align === 'right' ? x - w : x;
      ops.push({ t: 'text', str, x: left, y, w, size: s, font, white });
    };
    const bold = { font: 'bold' };

    rect(L, TOP, R - L, BOTTOM - TOP);
    text(`GSTIN : ${BUSINESS.gstin}`, L + 8, 45, { ...bold, size: 10.5 });
    text(`CELL : ${BUSINESS.cell}`, R - 8, 45, { ...bold, size: 10.5, align: 'right' });
    rect(MID - 68, 34, 136, 18);
    text('CASH / CREDIT MEMO', MID, 46.5, { ...bold, size: 9.5, align: 'center' });
    text(BUSINESS.name, MID, 96, { font: 'title', size: 38, align: 'center', max: R - L - 30 });
    text(BUSINESS.tagline, MID, 117, { ...bold, size: 10, align: 'center', max: R - L - 20 });
    rect(L, 128, R - L, 22, true);
    text(BUSINESS.address, MID, 142.5, { ...bold, size: 10, align: 'center', white: true });

    text('Bill No.', L + 8, 177);
    text(bill.billNo, L + 52, 177, { ...bold, size: 16, max: 150 });
    text(`Bill Type: ${bill.type}`, MID, 177, { ...bold, align: 'center' });
    text('Date:', R - 128, 177, bold);
    text(formatDate(bill.date), R - 51, 177, { ...bold, align: 'center' });
    line(R - 94, 181, R - 8, 181);
    text('Shri.', L + 8, 208, bold);
    text(bill.customer, L + 46, 208, { ...bold, size: 14, max: R - L - 62 });
    line(L + 40, 212, R - 8, 212);

    line(L, HEAD_TOP, R, HEAD_TOP);
    line(L, HEAD_BOTTOM, R, HEAD_BOTTOM);
    const head = { ...bold, size: 10, align: 'center' };
    text('Sl.No.', (X.sl + X.name) / 2, 237.5, head);
    text('Particulars', (X.name + X.qty) / 2, 237.5, head);
    text('Qty', (X.qty + X.rate) / 2, 237.5, head);
    text('Rate', (X.rate + X.amt) / 2, 237.5, head);
    text('Amount', (X.amt + R) / 2, 237.5, head);

    let y = HEAD_BOTTOM + 4;
    for (const { item, index, lines, height } of pageRows) {
      const base = y + 12;
      text(`${index + 1}.`, (X.sl + X.name) / 2, base, { align: 'center' });
      lines.forEach((l, i) => text(l, X.name + 7, base + i * LINE));
      if (item.qty !== '') {
        text(`${item.qty}${item.unit ? ` ${item.unit}` : ''}`, (X.qty + X.rate) / 2, base, { align: 'center', max: 49 });
        if (item.rate !== '') text(money(Math.round(Number(item.rate) * 100) || 0), X.amt - 7, base, { align: 'right', max: 63 });
      }
      text(money(amountOf(item)), R - 8, base, { align: 'right', max: 88 });
      y += height;
    }

    for (const x of [X.name, X.qty]) line(x, HEAD_TOP, x, SUM_BOTTOM);
    for (const x of [X.rate, X.amt]) line(x, HEAD_TOP, x, SUM_BOTTOM);
    line(L, SUM_TOP, R, SUM_TOP);
    line(L, SUM_BOTTOM, R, SUM_BOTTOM);
    for (let i = 1; i < 4; i++) line(X.rate, SUM_TOP + ROW * i, R, SUM_TOP + ROW * i);

    const last = p === pages.length - 1;
    // Without GST only G.TOTAL is filled; the other boxes stay empty, as on the paper memo.
    const taxed = sums.cgst + sums.sgst > 0;
    const summary = [
      ['TOTAL', taxed ? sums.subtotal : null],
      [taxed ? `CGST ${Number(bill.cgst) || 0}%` : 'CGST%', taxed ? sums.cgst : null],
      [taxed ? `SGST ${Number(bill.sgst) || 0}%` : 'SGST%', taxed ? sums.sgst : null],
      ['G.TOTAL', sums.grand],
    ];
    summary.forEach(([label, value], i) => {
      const base = SUM_TOP + ROW * i + 14.5;
      const style = i === 3 ? bold : {};
      text(label, X.rate + 6, base, { ...style, size: 10.5, max: X.amt - X.rate - 10 });
      if (last && value !== null) text(money(value), R - 8, base, { ...style, align: 'right', max: 88 });
    });
    text(last ? taxNote(bill) : 'Continued on next page', X.qty - 7, SUM_BOTTOM - 7, { size: 9, align: 'right' });

    text('Thank You, Visit Again', L + 12, BOTTOM - 18, { ...bold, size: 12 });
    text('Sign: __________________', R - 12, BOTTOM - 18, { align: 'right' });
    if (pages.length > 1) text(`Page ${p + 1} of ${pages.length}`, MID, BOTTOM - 6, { size: 8, align: 'center' });
    return ops;
  });
}
