// `npm run build` writes dist/shivaganga-billing.html (one file, works offline).
// `npm start` serves the app locally and rebuilds on each page load.
import * as esbuild from 'esbuild';
import { mkdirSync, writeFileSync } from 'node:fs';

const options = {
  entryPoints: ['src/main.jsx'],
  bundle: true,
  jsx: 'automatic',
  outdir: 'dist',
  define: { 'process.env.NODE_ENV': '"production"' },
  minify: true,
};
const page = (css, js) => `<!doctype html>
<html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Shivaganga Traders Billing</title>${css}</head>
<body><div id="root"></div>${js}</body></html>`;

mkdirSync('dist', { recursive: true });
if (process.argv.includes('--serve')) {
  writeFileSync('dist/index.html', page('<link rel="stylesheet" href="main.css">', '<script src="main.js"></script>'));
  const ctx = await esbuild.context(options);
  const { port } = await ctx.serve({ servedir: 'dist' });
  console.log(`Open http://localhost:${port}`);
} else {
  const { outputFiles } = await esbuild.build({ ...options, write: false });
  const text = (ext) => outputFiles.find((f) => f.path.endsWith(ext)).text;
  const html = page(
    `<style>${text('.css')}</style>`,
    `<script>${text('.js').replace(/<\/script/gi, '<\\/script')}</script>`,
  );
  writeFileSync('dist/index.html', html); // web hosting
  writeFileSync('dist/shivaganga-billing.html', html); // offline use
}
