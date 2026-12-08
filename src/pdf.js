import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';
import { PAGE, layoutInvoice } from './layout.js';

export function pdfFileName(bill) {
  return `Bill-${bill.billNo}-${bill.customer}`.trim().replace(/[^A-Za-z0-9]+/g, '-') + '.pdf';
}

export async function createPdfFile(bill) {
  const doc = await PDFDocument.create();
  doc.setTitle(`Bill ${bill.billNo} - Shivaganga Traders`);
  const fonts = {
    regular: await doc.embedFont(StandardFonts.Helvetica),
    bold: await doc.embedFont(StandardFonts.HelveticaBold),
    title: await doc.embedFont(StandardFonts.TimesRomanBold),
  };
  const black = rgb(0, 0, 0);
  const flip = (y) => PAGE.h - y;

  for (const ops of layoutInvoice(bill)) {
    const page = doc.addPage([PAGE.w, PAGE.h]);
    for (const o of ops) {
      if (o.t === 'line') {
        page.drawLine({ start: { x: o.x1, y: flip(o.y1) }, end: { x: o.x2, y: flip(o.y2) }, thickness: o.w, color: black });
      } else if (o.t === 'rect') {
        page.drawRectangle({
          x: o.x, y: flip(o.y + o.h), width: o.w, height: o.h,
          ...(o.fill ? { color: black } : { borderColor: black, borderWidth: 0.7 }),
        });
      } else {
        page.drawText(o.str, { x: o.x, y: flip(o.y), size: o.size, font: fonts[o.font], color: o.white ? rgb(1, 1, 1) : black });
      }
    }
  }

  const fileName = pdfFileName(bill);
  const bytes = await doc.save();
  return new File([bytes], fileName, { type: 'application/pdf' });
}

export async function downloadPdf(bill) {
  const file = await createPdfFile(bill);
  const url = URL.createObjectURL(file);
  const link = document.createElement('a');
  link.href = url;
  link.download = file.name;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10000);
}
