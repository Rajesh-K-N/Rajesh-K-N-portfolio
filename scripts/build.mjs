import { build } from 'esbuild';
import { copyFileSync, mkdirSync } from 'fs';
mkdirSync('Asset/dist', { recursive: true });
await build({ entryPoints: ['src/app.jsx'], bundle: true, minify: true, sourcemap: true, outfile: 'Asset/dist/app.js', loader: { '.jsx': 'jsx', '.woff2': 'file' }, jsx: 'automatic', target: ['es2020'], define: { 'process.env.NODE_ENV': '"production"' } });
copyFileSync('index.html', 'Asset/dist/index.html');
console.log('Portfolio built: Asset/dist/index.html + Asset/dist/app.js + Asset/dist/app.css');
