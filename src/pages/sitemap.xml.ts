import type { APIRoute } from 'astro';
import { withBase } from '../utils/paths';

// All public HTML routes are static index pages. Omit endpoints and verification files.
const routes = Object.keys(import.meta.glob('./**/index.astro'))
  .map(path => path.slice(2, -'index.astro'.length))
  .sort();

export const GET: APIRoute = ({ site }) => {
  const urls = routes.map(route => {
    const url = new URL(withBase(route), site).href.replaceAll('&', '&amp;');
    return `  <url><loc>${url}</loc></url>`;
  });
  return new Response(`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.join('\n')}
</urlset>
`, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
};
