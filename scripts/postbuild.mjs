import fs from 'node:fs';
import path from 'node:path';

const distDir = path.resolve(process.cwd(), 'dist');
const indexHtmlPath = path.join(distDir, 'index.html');
const fallbackHtmlPath = path.join(distDir, '404.html');

if (!fs.existsSync(indexHtmlPath)) {
  console.error('[postbuild] dist/index.html not found.');
  process.exit(1);
}

const html = fs.readFileSync(indexHtmlPath, 'utf8');
if (
  html.includes('__CSP__') ||
  html.includes("'unsafe-inline'") ||
  html.includes('*.firebaseapp.com') ||
  !html.includes("default-src 'self'") ||
  !html.includes("style-src 'self'") ||
  !html.includes("font-src 'self'") ||
  !html.includes("base-uri 'self'") ||
  !html.includes("form-action 'self'")
) {
  console.error('[postbuild] Strict CSP invariant failed in dist/index.html.');
  process.exit(1);
}

fs.copyFileSync(indexHtmlPath, fallbackHtmlPath);
console.log('[postbuild] PASS — dist/404.html generated and strict CSP/font invariants verified.');
