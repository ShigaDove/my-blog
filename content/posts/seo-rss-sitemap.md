---
title: 让搜索引擎和阅读器找到我：meta、RSS 与 sitemap
date: 2026-11-29T14:00:00+08:00
tags: [建站系列, SEO, RSS]
summary: 搜索结果下面那段字从哪来？分享出去的卡片为什么有标题？一个博客"被找到"需要什么。
draft: false
---

博客上线之后，我做了件很傻的事：在百度里搜自己的标题，什么也没有。

那时候我才知道，**"有网址"和"能被找到"是两件事。**

## 搜索结果里那段字，是 `<meta name="description">`

搜索结果的每一行大概是：

```
标题（你的 <title>）
那一小段灰字（你的 <meta name="description">）
网址
```

以前我没写过这个标签，搜索引擎就自己从正文里截一段——**截出来的往往是半句话。**

现在它来自 frontmatter：

```astro
<Layout title={post.data.title} description={post.data.summary}>
```

```html
<meta name="description" content="不会前端的人，先花半天搞懂了"输入网址之后发生了什么"…">
```

**注意这里：我在阶段四写的 `summary` 字段，一直躺着没用。到这里它终于派上了用场。**

这就是内容建模的价值——**字段先定义好，用处会在后面某一步出现。**

## `canonical`：告诉它"正版是哪个"

```html
<link rel="canonical" href="https://shigadove.github.io/my-blog/posts/why-i-start-a-blog/">
```

同一个页面可能有好几个网址：

- `/posts/why-i-start-a-blog`
- `/posts/why-i-start-a-blog/`
- `?utm_source=xxx`

搜索引擎会把它们当**重复内容**，平分权重。`canonical` 就是声明"正版是这一个"。

## Open Graph：分享出去的那张卡片

你在微信、Discord、X 里粘贴一个链接，会弹出一张卡片，有标题、摘要、缩略图。**那是它抓 `og:` 系列标签的结果。**

```html
<meta property="og:title" content="我为什么决定从零做一个博客">
<meta property="og:description" content="…">
<meta property="og:url" content="https://…">
<meta property="og:site_name" content="希干希纳的飞鸽">
<meta property="og:type" content="website">
<meta name="twitter:card" content="summary">
```

`og` 是 **Open Graph** 的缩写，Facebook 提出来的，现在所有社交平台都认。

**我目前差一样：`og:image`。** 没有它，分享出去就只有文字，没有缩略图。这需要一张 1200×630 的封面图，属于"加分项"，先记在待办里。

## RSS：一个活了二十多年的协议

我用阅读器订阅了几十个博客。轮到自己做站，才发现——**原来每个人都可以发一个订阅源。**

`rss.xml` 长这样：

```xml
<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0">
  <channel>
    <title>希干希纳的飞鸽</title>
    <link>https://shigadove.github.io/my-blog/</link>
    <item>
      <title>让搜索引擎和阅读器找到我</title>
      <link>https://…/posts/seo-rss-sitemap/</link>
      <pubDate>Sat, 29 Nov 2026 00:00:00 GMT</pubDate>
      <description>…</description>
    </item>
  </channel>
</rss>
```

我没有装官方包，手写了四十行。原因是想看清它到底长什么样。

### 手写 RSS 学到的四件事

**① 文件名就是网址**

```
src/pages/rss.xml.ts   →   /rss.xml
```

和页面同一套文件路由。区别只是：它 `export async function GET()`，返回 `new Response(...)`，不是一个 `.astro` 组件。

**② `Content-Type` 必须写对**

```ts
return new Response(xml, {
  headers: { 'Content-Type': 'application/xml; charset=utf-8' },
});
```

写成 `text/html` 的话，阅读器会懵。

**③ XML 转义比 HTML 更严格**

```ts
const esc = (s) => s
  .replace(/&/g, '&amp;')
  .replace(/</g, '&lt;')
  .replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;');
```

标题里只要有一个 `&` 或引号没转义，**整个 feed 就解析失败**。而你看不出来——只有订阅者那边是空的。

**④ 日期必须是 RFC 822 格式**

```ts
post.data.date.toUTCString()   // "Sat, 29 Nov 2026 00:00:00 GMT"
```

不是 ISO，不是 `2026-11-29`。写错了没人认。

## sitemap 和 robots.txt：给爬虫的说明书

`/sitemap.xml` 是所有页面地址的清单：

```xml
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url><loc>https://…/my-blog/</loc></url>
  <url><loc>https://…/my-blog/posts/css-makes-it-a-blog/</loc></url>
</urlset>
```

`/robots.txt` 告诉爬虫"可以抓什么、地图在哪"：

```
User-agent: *
Allow: /

Sitemap: https://shigadove.github.io/my-blog/sitemap.xml
```

**RSS 和 sitemap 长得像，但服务对象完全不同：**

| | 给谁 | 内容 |
|---|---|---|
| `rss.xml` | **人**（订阅者） | 最新文章 + 摘要 + 时间 |
| `sitemap.xml` | **爬虫** | 全部页面地址 |

## 结论

SEO 听起来玄，其实这一层非常朴素：**把该写的字段写全，让机器能读懂你。**

标题、摘要、正版地址、封面图、站点地图——每一项都是"告诉别人这里有什么"。

真正难的不是这些标签，而是**写出让人愿意点开的标题和摘要**。那件事没有标签能帮你。
