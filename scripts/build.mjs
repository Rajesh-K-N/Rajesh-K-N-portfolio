import { build } from 'esbuild';
import { copyFileSync, mkdirSync, readFileSync, writeFileSync, cpSync, existsSync, readdirSync, statSync } from 'fs';
import { join } from 'path';

mkdirSync('Asset/dist', { recursive: true });
mkdirSync('Asset/dist/img', { recursive: true });
mkdirSync('Asset/dist/fonts', { recursive: true });
mkdirSync('Asset/dist/svg', { recursive: true });

await build({ entryPoints: ['src/app.jsx'], bundle: true, minify: true, sourcemap: true, outfile: 'Asset/dist/app.js', loader: { '.jsx': 'jsx', '.woff2': 'file' }, jsx: 'automatic', target: ['es2020'], define: { 'process.env.NODE_ENV': '"production"' } });

// Copy all static asset directories recursively
function copyDirRecursive(src, dest) {
  if (!existsSync(src)) return;
  mkdirSync(dest, { recursive: true });
  for (const entry of readdirSync(src)) {
    const srcPath = join(src, entry);
    const destPath = join(dest, entry);
    const stats = statSync(srcPath);
    if (stats.isDirectory()) {
      copyDirRecursive(srcPath, destPath);
    } else {
      copyFileSync(srcPath, destPath);
    }
  }
}

// Copy hero image to both locations (for HTML and JS bundle paths)
copyFileSync('Asset/hero-new-final.webp', 'Asset/dist/hero-new-final.webp');
mkdirSync('Asset/dist/Asset', { recursive: true });
copyFileSync('Asset/hero-new-final.webp', 'Asset/dist/Asset/hero-new-final.webp');

// Copy entire Asset directory structure to Asset/dist/Asset/ (for JS bundle paths like ./Asset/img/..., ./Asset/svg/...)
copyDirRecursive('Asset/img', 'Asset/dist/Asset/img');
copyDirRecursive('Asset/svg', 'Asset/dist/Asset/svg');

// Copy fonts directory
copyDirRecursive('Asset/fonts/woff2', 'Asset/dist/fonts/woff2');

// Copy entire img directory (favicon, portrait, projects, breakdown)
copyDirRecursive('Asset/img', 'Asset/dist/img');

// Copy entire svg directory (brand logos)
copyDirRecursive('Asset/svg', 'Asset/dist/svg');

// Copy cv directory (resume PDF)
copyDirRecursive('Asset/cv', 'Asset/dist/Asset/cv');

let html = readFileSync('index.html', 'utf8');
html = html
  .replace('./Asset/dist/app.css', './app.css')
  .replace('./Asset/dist/app.js', './app.js')
  .replace('./Asset/img/favicon.svg', './img/favicon.svg')
  .replace('./Asset/img/rajesh-portrait.png', './img/rajesh-portrait.png')
  .replace('./Asset/hero-new-final.webp', './hero-new-final.webp')
  .replace('./Asset/img/projects/', './img/projects/')
  .replace('./Asset/img/breakdown/', './img/breakdown/')
  .replace('./Asset/svg/brand/', './svg/brand/');
writeFileSync('Asset/dist/index.html', html);
console.log('Portfolio built: Asset/dist/index.html + Asset/dist/app.js + Asset/dist/app.css + static assets');
