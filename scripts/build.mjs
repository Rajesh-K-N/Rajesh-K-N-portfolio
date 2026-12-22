import { build } from 'esbuild';
import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from 'fs';
mkdirSync('Asset/dist', { recursive: true });
await build({ entryPoints: ['src/app.jsx'], bundle: true, minify: true, sourcemap: true, outfile: 'Asset/dist/app.js', loader: { '.jsx': 'jsx', '.woff2': 'file' }, jsx: 'automatic', target: ['es2020'], define: { 'process.env.NODE_ENV': '"production"' } });
let html = readFileSync('index.html', 'utf8');
html = html
  .replace('./Asset/dist/app.css', './app.css')
  .replace('./Asset/dist/app.js', './app.js')
  .replace('./Asset/img/favicon.svg', '../img/favicon.svg')
  .replace('./Asset/img/rajesh-portrait.png', '../img/rajesh-portrait.png');
writeFileSync('Asset/dist/index.html', html);
console.log('Portfolio built: Asset/dist/index.html + Asset/dist/app.js + Asset/dist/app.css');
