import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';

const VALID_AUTH_DOMAIN_RE = /^[a-z0-9-]+(\.[a-z0-9-]+)+$/i;

function buildCsp(isServe: boolean, rawAuthDomain: string): string {
  const trimmed = rawAuthDomain.trim();
  if (trimmed && !VALID_AUTH_DOMAIN_RE.test(trimmed)) {
    throw new Error(`Invalid VITE_FIREBASE_AUTH_DOMAIN for CSP frame-src: "${trimmed}"`);
  }
  const firebaseFrameOrigin = trimmed ? `https://${trimmed}` : '';
  const frameSources = ['https://accounts.google.com', firebaseFrameOrigin]
    .filter(Boolean)
    .join(' ');

  if (isServe) {
    return [
      "default-src 'self'",
      "script-src 'self' 'unsafe-inline' https://apis.google.com",
      "style-src 'self' 'unsafe-inline'",
      "img-src 'self' data:",
      "font-src 'self'",
      "connect-src 'self' ws: wss: https://firestore.googleapis.com https://identitytoolkit.googleapis.com https://securetoken.googleapis.com https://apis.google.com",
      `frame-src ${frameSources}`,
      "object-src 'none'",
      "base-uri 'self'",
      "form-action 'self'",
    ].join('; ');
  }

  return [
    "default-src 'self'",
    "script-src 'self' https://apis.google.com",
    "style-src 'self'",
    "img-src 'self' data:",
    "font-src 'self'",
    "connect-src 'self' https://firestore.googleapis.com https://identitytoolkit.googleapis.com https://securetoken.googleapis.com https://apis.google.com",
    `frame-src ${frameSources}`,
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
  ].join('; ');
}

function cspPlugin(): Plugin {
  let activeCsp = buildCsp(false, '');
  return {
    name: 'ff12rw-strict-csp',
    configResolved(config) {
      const envDomain =
        (config.env?.VITE_FIREBASE_AUTH_DOMAIN as string | undefined) ??
        process.env.VITE_FIREBASE_AUTH_DOMAIN ??
        '';
      activeCsp = buildCsp(config.command === 'serve', envDomain);
    },
    transformIndexHtml(html) {
      return html.replace('__CSP__', activeCsp);
    },
  };
}

export default defineConfig({
  base: '/FFXII-RW-Guide/',
  plugins: [react(), cspPlugin()],
  build: {
    assetsInlineLimit: 0,
    modulePreload: {
      resolveDependencies: (_filename, deps) =>
        deps.filter(
          (d) =>
            !d.includes('firebase') &&
            !d.includes('espers-data') &&
            !d.includes('synthesis-data') &&
            !d.includes('achievements-data') &&
            !d.includes('encyclopedia-reference'),
        ),
    },
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules/firebase') || id.includes('@firebase/')) return 'firebase';
          if (id.includes('node_modules/react')) return 'vendor';
          if (id.includes('src/data/espersData')) return 'espers-data';
          if (id.includes('src/data/synthesisData')) return 'synthesis-data';
          if (id.includes('src/data/achievementsData')) return 'achievements-data';
          if (id.includes('src/data/encyclopediaData')) return 'encyclopedia-reference';
          return undefined;
        },
      },
    },
  },
});
