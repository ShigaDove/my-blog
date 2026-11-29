---
title: 13 个 CSS 变量，换来了一个深色模式
date: 2026-11-29T09:00:00+08:00
tags: [建站系列, CSS, 设计]
summary: 从"颜色散落一地"到"改一组值全站变深"，顺便踩了 CSS 静默失败的第三种形态。
draft: false
---

我想加深色模式，第一个念头是：**把整个 CSS 复制一份，改颜色。**

复制完之后我放弃了——200 行里散落着十几个颜色值，改到第四行就开始怀疑人生。

## 深色模式不是"再写一套 CSS"

真正的问题是：**颜色写死在每条规则里了。**

```css
body { color: #2b2b2b; }
article { background: #ffffff; border: 1px solid #e6e6e6; }
```

要让这些值能一次性换掉，得先把它们抽出来：

```css
:root {
  --color-bg: #f7f7f5;
  --color-surface: #ffffff;
  --color-text: #2b2b2b;
  --color-border: #e6e6e6;
}

body { background-color: var(--color-bg); color: var(--color-text); }
```

**变量就是 `#define`，但是运行时可覆盖的**——这一点让深色模式成为可能。

## 变量按"用途"挑，不按"数值"挑

我犯过一个错：

```css
h1 { margin: 0 0 var(--radius-sm); }   /* radius-sm 恰好是 8px */
```

值是对的，语义是错的。以后我把圆角统一改成 14px，**标题的下边距会莫名其妙跟着变**。

正确写法是用间距刻度：

```css
h1 { margin: 0 0 var(--space-2); }
```

**两个变量值相同时，也要选语义对的那个。**

## 深色模式四个要点

**① 状态挂在 `<html>` 上**

```js
document.documentElement.dataset.theme = 'dark';
```

CSS 用属性选择器命中：

```css
:root[data-theme='dark'] {
  --color-bg: #14171a;
  /* 13 个颜色令牌全部换一遍 */
}
```

**② 防闪烁**

主题脚本必须放在 `<head>` 里、在 `<body>` 渲染之前执行：

```astro
<script is:inline>
  const saved = localStorage.getItem('theme');
  const system = matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  document.documentElement.dataset.theme = saved || system;
</script>
```

`is:inline` 不能省——否则 Astro 会把它打包成延迟执行的模块，你会看到**先白闪一下再变黑**。

**③ 优先级：用户选过的 > 系统偏好**

**④ `color-scheme` 别漏**

```css
:root { color-scheme: light; }
:root[data-theme='dark'] { color-scheme: dark; }
```

它让**滚动条、输入框、光标**也跟着变深色。不加这一行，深色页面右边会挂一条刺眼的白滚动条。

## 漏一个变量就白一块

我第一次只改了背景和文字，切到深色后看到：卡片是白的、表格是白的、引用块是白的。

**凡是"会随主题变"的颜色，都必须变成令牌。** 最后数出来 13 个：

```css
--color-bg / --color-surface / --color-text / --color-text-muted
--color-border / --color-border-strong / --color-accent
--color-code-bg / --color-inline-code-bg / --color-table-head-bg
--color-quote-bg / --color-quote-border / --color-quote-text
```

## 我踩的三种静默失败

这是这一阶段最大的收获——**CSS 出错从来不告诉你。**

| 形态 | 例子 | 后果 |
|---|---|---|
| 选择器写错 | `*::bedore`（before 拼错） | 整条规则作废 |
| 值写错 | `1var(--radius-sm)` | 那条声明作废 |
| 引用不存在的变量 | `var(--text-2xl)` 而 `:root` 里没定义 | 那条声明作废 |

第三种最阴险：我漏写了一个令牌的定义，结果 `.site-title` 的 `font-size` 整条失效，标题退回了 16px。**页面上看不出报错，只是"字号不对"。**

**唯一可靠的验证方式：看计算后的值。**

```js
getComputedStyle(document.querySelector('.site-title')).fontSize
```

或者在 `F12` 里选中元素，看右侧"样式"面板——**被划掉的规则，就是被丢掉的那条。**

## 排版：一个选择器解决所有间距

正文里段落、列表、代码块、表格之间的间距，以前我得一个个写 `margin`。

现在只用两条：

```css
.post > * { margin-top: 0; margin-bottom: 0; }
.post > * + * { margin-top: var(--space-4); }
```

`* + *` 读作"**前面还有兄弟的元素**"：第一个不加边距，后面每个上方统一留白。

业界给它起了个外号叫 **"lobotomized owl"**（呆头猫头鹰，因为 `* + *` 像一双眼睛 `o + o`）。

## 语义标签不该背视觉的锅

我一开始把卡片样式写在 `article` 上，结果**文章页的三千字正文被包进了一张卡片里**，鼠标移上去整页冒阴影。

拆成两个类就好了：

```astro
<article class="post-card">…</article>   <!-- 首页：卡片 -->
<article class="post">…</article>        <!-- 文章页：无卡片 -->
```

**标签管语义，class 管长相。**

## 结论

13 个变量，换来的是：改一组值，全站变深色。

> **变量不是"少打字"，是把设计决策提到一个可以被替换的层级。**
