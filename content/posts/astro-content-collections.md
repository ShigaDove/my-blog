---
title: 一个模板生成三个页面：我终于懂了什么叫内容集合
date: 2026-11-27T20:00:00+08:00
tags: [建站系列, Astro, 构建]
summary: 从 3 个手写 HTML 到 3 个 md 文件，中间隔着一个 schema、一个 loader 和 getStaticPaths。
draft: false
---

装完 Astro，我打开项目目录，第一反应是**这东西是不是坏了**。

多了 9667 个文件。

## 9667 个文件，我写的只有 11 个

后来统计了一下：

```
node_modules 里的文件数: 9667
我自己写的文件数:         11
```

那一刻我对这个项目彻底陌生了。直到用 C 项目对了一遍：

| Astro 项目 | C 项目 |
|---|---|
| `package.json` | **Makefile**（依赖 + 脚本） |
| `node_modules\` | 下载的第三方库（`.a` `.h`） |
| `package-lock.json` | 库的精确版本记录 |
| `src\` + `content\` | **你的 `.c` 源文件** |
| `.astro\` | `.o` 中间文件 |
| `dist\` | **`.exe`** |

`npm install` ≈ 下载依赖，`npm run build` ≈ `make`，`dist\` ≈ 编译产物。

**真实项目就是 90% 别人写的 + 10% 你写的。** 那 10% 才是你的资产。

判断哪些文件重要，标准只有一条：**能不能重建。**

`node_modules` / `dist` / `.astro` 删了能自动恢复；`content` / `src` / `public` 删了就没了。

## Astro 就是我手工做的那件事

我在上一篇文章里手写过一遍 HTML。Astro 干的活，就是把我手工做的那些步骤自动化：

```
content/posts/*.md  →  npm run build  →  dist/*.html
     （源码）             （编译）          （产物）
```

**构建 = 编译。** 这个类比一建立，后面所有概念都顺了。

## `.astro` 文件是三段

```astro
---
// ① 前置脚本：构建时执行
const siteName = '希干希纳的飞鸽';
---

<!-- ② 模板：就是 HTML -->
<h1>{siteName}</h1>
```

`---` 之间的代码在**构建时**跑一遍，结果被"烙"进 HTML。运行期没有任何 JS 在执行——这就是静态站点生成。

## 一个模板 × N 条数据

三篇文章要三个网址。笨办法是建三个文件，每加一篇再建一个——那不就是我手写 HTML 的痛苦换了个形式吗？

Astro 的做法是**方括号占位符**：

```
src/pages/posts/[id].astro
```

再配一个函数，告诉它"id 可以取哪些值"：

```js
export async function getStaticPaths() {
  const posts = await getCollection('posts');
  return posts.map((post) => ({
    params: { id: post.id },
    props: { post },
  }));
}
```

用 C 的话说：

```c
// 笨办法：三个几乎一样的函数
render_post_1(); render_post_2(); render_post_3();

// 内容集合：一个函数 + 一个循环
for (int i = 0; i < post_count; i++)
    render_post(posts[i]);
```

**模板是函数体，`getStaticPaths()` 是那个 for 循环的数据源。**

构建输出就是证据：一个模板生成了三个 HTML。

## schema：给 frontmatter 加类型检查

```ts
schema: z.object({
  title: z.string(),
  date: z.coerce.date(),
  tags: z.array(z.string()).default([]),
  draft: z.boolean().default(false),
})
```

这就像一个 struct 定义。**字段写错类型，构建直接报错**——这是整个项目里唯一"会骂你"的地方。

比如把 `date: 2026-11-25` 写成 `date: 2026/11/25`，或者把 `draft` 写成字符串，构建会立刻失败并指出是哪一篇的哪个字段。

**这是我最喜欢的一处。** 前面所有环节（HTML、CSS）错了都不吭声，这里终于有人管我了。

## dev 和 build 是两回事（我猜错过一次）

我写了个 `new Date()` 显示生成时间，然后跟人吹："刷新多少次都不会变，因为它在构建时求值。"

对方按了十次 F5，时间每次都变。

**我错了。** `npm run dev` 是**按需渲染**：每次请求都把前置脚本重跑一遍，为了热更新和快速反馈。只有 `npm run build` 出来的 `dist\index.html` 里，时间才是写死的。

| | `npm run dev` | `npm run build` |
|---|---|---|
| 渲染时机 | 每次请求 | 构建时一次 |
| 产物 | 内存里 | `dist\*.html` |
| 类比 | 解释执行 | 编译成 .exe |

这件事教我的不是 Astro，是**别把"我讲的"当成已验证的事实**。

## 部署时踩的两个坑

我的站住在子路径 `shigadove.github.io/my-blog/` 下，所以配置里要写：

```js
export default defineConfig({
  site: 'https://shigadove.github.io',
  base: '/my-blog',
});
```

代码里拼链接用 `import.meta.env.BASE_URL`（构建时注入，类似 `-D` 宏）。

**坑一**：`BASE_URL` 返回 `/my-blog`，**末尾没有斜杠**，直接拼成了 `/my-blogabout`。得手动补。

**坑二**：`base` 在 **dev 模式也生效**。设完之后本地地址变成 `http://localhost:4321/my-blog/`，直接开根路径是 404——我为此困惑了十分钟。

## 结论

从"三个手写 HTML"到"三个 md 文件"，我并没有少写什么，**只是把内容放对了位置**。

> **所有重复劳动，都是数据放错位置的信号。**
