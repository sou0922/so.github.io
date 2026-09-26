import { useEffect, useState } from 'react';
export type Page = 'home' | 'about' | 'works' | 'research';
function currentPage(): Page {
  const path = location.hash.replace(/^#\/?/, '');
  if (path === 'about') return 'about';
  if (path === 'works' || path === 'experience') return 'works';
  if (path === 'research' || path === 'projects') return 'research';
  return 'home';
}
// Hash routes support reloads and browser history on static GitHub Pages hosts.
export function usePage() {
  const [page, setPage] = useState(currentPage);
  useEffect(() => {
    const change = () => { setPage(currentPage()); window.scrollTo({ top: 0, behavior: 'instant' }); };
    window.addEventListener('hashchange', change);
    return () => window.removeEventListener('hashchange', change);
  }, []);
  return page;
}
