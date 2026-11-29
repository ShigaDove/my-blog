import type { APIContext } from 'astro';
import { getCollection } from 'astro:content';

export async function GET(context: APIContext) {
  const base = import.meta.env.BASE_URL.replace(/\/?$/, '/');
  const site = (context.site ?? new URL('https://shigadove.github.io')).href.replace(/\/?$/, '/');

  const posts = await getCollection('posts', ({ data }) => !data.draft);
  const paths = ['', 'about/', ...posts.map((post) => `posts/${post.id}/`)];

  const urls = paths
    .map((p) => `  <url><loc>${new URL(base + p, site).href}</loc></url>`)
    .join('\n');

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>`;

  return new Response(xml, {
    headers: { 'Content-Type': 'application/xml; charset=utf-8' },
  });
}