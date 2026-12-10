// robots.txt: permite indexar todo y, si `site` está configurado, indica dónde está el sitemap.
import type { APIRoute } from 'astro';

export const GET: APIRoute = ({ site }) => {
  const base = import.meta.env.BASE_URL.replace(/\/$/, '');
  const sitemap = site ? `\nSitemap: ${new URL(`${base}/sitemap-index.xml`, site).href}\n` : '\n';
  return new Response(`User-agent: *\nAllow: /\n${sitemap}`, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
};
