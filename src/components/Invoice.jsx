import { PAGE, layoutInvoice } from '../layout.js';

const FONTS = {
  regular: { fontFamily: "Helvetica, Arial, 'Liberation Sans', sans-serif" },
  bold: { fontFamily: "Helvetica, Arial, 'Liberation Sans', sans-serif", fontWeight: 700 },
  title: { fontFamily: "'Times New Roman', Times, 'Liberation Serif', serif", fontWeight: 700 },
};

function Shape({ o }) {
  if (o.t === 'line') return <line x1={o.x1} y1={o.y1} x2={o.x2} y2={o.y2} stroke="#000" strokeWidth={o.w} />;
  if (o.t === 'rect') {
    return <rect x={o.x} y={o.y} width={o.w} height={o.h} fill={o.fill ? '#000' : 'none'} stroke="#000" strokeWidth={0.7} />;
  }
  return (
    <text x={o.x} y={o.y} fontSize={o.size} fill={o.white ? '#fff' : '#000'} style={FONTS[o.font]}
      textLength={o.w} lengthAdjust="spacingAndGlyphs" xmlSpace="preserve">{o.str}</text>
  );
}

export default function Invoice({ bill }) {
  return (
    <div id="invoice">
      {layoutInvoice(bill).map((ops, p) => (
        <svg key={p} className="sheet" viewBox={`0 0 ${PAGE.w} ${PAGE.h}`} role="img" aria-label={`Invoice page ${p + 1}`}>
          <rect width={PAGE.w} height={PAGE.h} fill="#fff" />
          {ops.map((o, i) => <Shape key={i} o={o} />)}
        </svg>
      ))}
    </div>
  );
}
