import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Base path for GitHub Pages.
// - Default './' (relative) works for BOTH https://USER.github.io/ and
//   https://USER.github.io/REPOSITORY/ because the site has no client-side routes.
// - Set BASE_PATH (e.g. "/cosytales/") to force an absolute base. The GitHub
//   Actions workflow sets it automatically from the repository name.
export default defineConfig({
  base: (globalThis as { process?: { env: Record<string, string | undefined> } }).process?.env.BASE_PATH || './',
  plugins: [react()],
  build: {
    target: 'es2020',
    assetsInlineLimit: 2048,
  },
});
