import type { APIContext } from 'astro';
import { getCollection } from 'astro:content';

const esc = (s: string) =>
  s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

export async function GET(context: APIContext) {
  const base = import.meta.env.BASE_URL.replace(/\/?$/, '/');
  const site = (context.site ?? new URL('https://shigadove.github.io')).href.replace(/\/?$/, '/');
  const home = new URL(base, site).href;

  const posts = (await getCollection('posts', ({ data }) => !data.draft)).sort((a, b) => a.data.date.valueOf() - b.data.date.valueOf() || a.id.localeCompare(b.id)
  );

  const items = posts
    .map((post) => {
      const url = new URL(`${base}posts/${post.id}/`, site).href;
      return `    <item>
      <title>${esc(post.data.title)}</title>
      <link>${url}</link>
      <guid>${url}</guid>
      <pubDate>${post.data.date.toUTCString()}</pubDate>
      <description>${esc(post.data.summary ?? '')}</description>
    </item>`;
    })
    .join('\n');

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0">
  <channel>
    <title>希干希纳的飞鸽</title>
    <link>${home}</link>
    <description>记录我学做博客的每一步。</description>
    <language>zh-CN</language>
${items}
  </channel>
</rss>`;

  return new Response(xml, {
    headers: { 'Content-Type': 'application/xml; charset=utf-8' },
  });
}