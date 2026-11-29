---
title: 第一次把自己的网站放到公网上
date: 2026-11-27T09:00:00+08:00
tags: [建站系列, Git, 部署, 工程化]
summary: 从"只能自己双击打开"到"能发给任何人一个网址"，中间隔着 Git、GitHub 和四个报错。
draft: false
---

本地能打开，和"已经上线"，是两件事。

我第一次听到这句话时不以为然——文件就在 `D:\my-blog` 里，双击就能看，为什么还需要网址？

直到我想把它发给朋友。我发过去一个 `file:///D:/my-blog/index.html`，对方当然打不开。

## 先分清两个东西

| | 是什么 | 在哪 |
|---|---|---|
| **Git** | 版本控制工具 | 装在你电脑上，不需要网络 |
| **GitHub** | 代码托管网站 | 云端 |

我一开始把这两个当成一个东西。其实 GitHub 只是"把 Git 仓库放到网上"，不用它也能用 Git。

真正让我需要 Git 的，是一件很具体的事：**我改了 200 行 CSS，改崩了，想回到昨天那版。** 手工备份最后会变成 `my-blog-最终版-真的最终版-v3` 这样的地狱。

## 三个区：中间那层不是多余的

```
工作区              暂存区              本地仓库
正在编辑的文件  →   git add   →   git commit 的快照
```

我最初觉得"暂存区"很多余——为什么不直接提交？

后来懂了：**它让你能挑着提交。** 改了三个文件，只想交两个（第三个还没写完），靠的就是这层。

还有一个类比让我彻底理解：**每个 commit 是一个节点，存着完整快照 + 作者 + 时间 + 说明 + 指向父节点的指针。** 所以历史是一条链表，分支只是一个指向某个 commit 的指针。

## 我踩的四个坑

**① 在错目录里执行**

```
fatal: not a git repository (or any of the parent directories): .git
```

翻译：**"我往上找了一圈，没找到 `.git`。"** 我当时站在 `C:\Users\he'ro`，而仓库在 `D:\my-blog`。

教训：**敲命令前先看提示符的路径。** 现在我只用 VS Code 的内置终端（`Ctrl+J` 打开，自动定位到项目目录）。

**② 身份没配**

```
Author identity unknown
fatal: unable to auto-detect email address (got 'he'ro@WIN-LGPSETKEEPD.(none)')
```

Git 猜了个邮箱，因为我的 Windows 用户名里带**单引号**。修法是三条：

```powershell
git config --global user.name "用户名"
git config --global user.email "邮箱"
git config --global init.defaultBranch main
```

**③ `.gitignore` 打不开，说它是二进制文件**

因为那个"文件"其实是个 **9KB 的 Word 文档**——我在资源管理器里右键"新建"选错了模板，然后把名字改成了 `.gitignore`。

证据是文件头的魔数：

```
D0 CF 11 E0 A1 B1 1A E1   ← OLE2 复合文档
```

**扩展名会撒谎，文件头不会。** 这也让我记住：建文本文件只在编辑器里建。

**④ push 上去了，网页却没变**

同一次部署，我改了页脚，`git push` 成功，刷新线上还是旧名字。

原因是 **GitHub Pages 前面有 CDN 缓存**，通常十分钟内更新。**"代码对了但页面没变"，先怀疑缓存，别怀疑自己。**

## 上线只是打开一个开关

仓库 → **Settings → Pages** → Source 选 `Deploy from a branch` → `main` / `/ (root)` → Save。

一两分钟后页面顶部出现：

```
Your site is live at https://shigadove.github.io/my-blog/
```

**这就是我的第一个真实网址。** 而且以后每次 push 到 main，它都会自动重新发布——这是最朴素的一层 CI/CD。

## 一个意外：相对路径救了我

我的站点部署在**子路径** `/my-blog/` 下，不是域名根目录。

如果写的是绝对路径：

```html
<link href="/style.css">   <!-- 会去找 shigadove.github.io/style.css，404 -->
```

但我一直用的是相对路径（`style.css`、`../style.css`），**所以部署到任何位置都自动正确。**

这条不是什么高级技巧，是前面几阶段老老实实用相对路径的回报。

## 结论

上线这件事，技术上只是"打开一个开关"。

但对我的意义不一样：**从"我电脑上的一个文件夹"，变成了"互联网上的一个地址"。** 这中间的所有报错——目录、身份、编码、缓存——都不是知识难点，是**工程细节**。

而工程细节只能靠亲手踩一遍才会。
