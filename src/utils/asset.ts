/** Resolve a path inside public/ against Vite's base, so it works on any GitHub Pages URL. */
export function asset(path: string) {
  const base = import.meta.env.BASE_URL || './';
  return base.endsWith('/') ? base + path.replace(/^\//, '') : `${base}/${path.replace(/^\//, '')}`;
}
