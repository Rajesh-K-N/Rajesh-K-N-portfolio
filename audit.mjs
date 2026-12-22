import fs from 'fs';
import path from 'path';

const root = process.cwd();

// Check template literal brand icon paths
const brands = JSON.parse(fs.readFileSync('src/data/brands.json', 'utf8'));
console.log('--- brand files ---');
for (const b of brands) {
  const p = path.resolve(root, 'Asset/svg/brand/' + b.file);
  console.log((fs.existsSync(p) ? 'OK  ' : 'MISS'), b.file);
}

// Check projects.json images and renders
const projs = JSON.parse(fs.readFileSync('src/data/projects.json', 'utf8'));
console.log('\n--- project images ---');
for (const p of projs) {
  const ok = p.image ? fs.existsSync(path.resolve(root, p.image.replace('./', ''))) : true;
  console.log((ok ? 'OK  ' : 'MISS'), p.image, '-', p.title);
  if (p.renders) for (const r of p.renders) for (const k in r) {
    const ok2 = fs.existsSync(path.resolve(root, r[k].replace('./', '')));
    if (!ok2) console.log('MISS render:', r[k]);
  }
}

// Check certificates images (in app.jsx, hardcoded)
console.log('\n--- certificate images ---');
const certImgs = [
  './Asset/img/breakdown/ui.svg',
  './Asset/img/projects/jpmorgan.svg',
  './Asset/img/projects/walmart.svg',
  './Asset/img/breakdown/schema.svg',
];
for (const p of certImgs) {
  const ok = fs.existsSync(path.resolve(root, p));
  console.log((ok ? 'OK  ' : 'MISS'), p);
}

// Check software icons in About
console.log('\n--- software icons ---');
for (const p of ['vs', 'ai', 'pr', 'bl', 'ps', 'cc']) {
  const ok = fs.existsSync(path.resolve(root, 'Asset/svg/' + p + '.svg'));
  console.log((ok ? 'OK  ' : 'MISS'), p + '.svg');
}

// Check index.html assets
console.log('\n--- index.html assets ---');
for (const p of [
  './Asset/img/favicon.svg',
  './Asset/img/rajesh-portrait.png',
  './Asset/dist/app.css',
  './Asset/dist/app.js',
]) {
  const ok = fs.existsSync(path.resolve(root, p));
  console.log((ok ? 'OK  ' : 'MISS'), p);
}

// Check hero portrait and CV links
console.log('\n--- CV / portrait ---');
for (const p of ['./Asset/img/rajesh-portrait.png', './Asset/cv/Rajesh_K_N_Resume.pdf']) {
  const ok = fs.existsSync(path.resolve(root, p));
  console.log((ok ? 'OK  ' : 'MISS'), p);
}

console.log('\nDONE');