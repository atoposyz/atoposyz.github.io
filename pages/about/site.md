---
title:
  zh-CN: 关于站点
  en: About Site
icon: i-ri-information-line
nav: false
comment: false
disallow: true
---

<script setup>
import { useI18n } from 'vue-i18n'

const { locale } = useI18n()
</script>

<div v-if="locale === 'en'">

> Personal blog of **Atoposyz** — **Stellar Manifold (星序流形)**.

## Name & Visual Theme

- **Main Sequence (星序)**: Inspired by the stellar main sequence on the H-R diagram. Dark mode presents a deep-space observatory palette, while light mode evokes a crisp daylight star chart.
- **Manifold (流形)**: Inspired by topology — locally flat like everyday life, yet globally unfolding into a vast cosmos.

## Site Info

- **Powered by**: [Valaxy](https://valaxy.site/) + [valaxy-theme-yun](https://yun.valaxy.site/)
- **Topics**: Computer architecture & distributed systems notes, GPU cluster ops, OI memories, paper readings, and life essays
- **Online since**: July 8, 2023

## Quick Links

- [Home](/)
- <RouterLink to="/posts/">All Posts</RouterLink>
- [Projects](/projects/)
- [About Me](/about/)
- [RSS Feed](/atom.xml)

</div>
<div v-else>

> 本网站为 **拓扑星序（Atoposyz）** 的个人博客 —— **星序流形（Stellar Manifold）**。

## 命名与视觉

- **星序（Main Sequence）**：取自天文学赫罗图的主序星序列，深色模式为深空夜幕观测态，浅色模式为白昼星图，主色融合星辉蓝、星云紫与琥珀星光。
- **流形（Manifold）**：取自拓扑学核心概念——局部如平直空间般日常，整体却可延展为深邃宇宙，恰如「在流形的局部安放日常，于星序的深处遇见奇迹」。

## 站点信息

- **驱动框架**：[Valaxy](https://valaxy.site/) + [valaxy-theme-yun](https://yun.valaxy.site/)
- **内容涵盖**：体系结构与分布式系统笔记、服务器集群运维系列、OI 记忆、论文阅读与生活记录
- **建站时间**：2023 年 7 月 8 日

## 快速导航

- [返回首页](/)
- <RouterLink to="/posts/">全部文章</RouterLink>
- [观测项目](/projects/)
- [关于我](/about/)
- [RSS 订阅](/atom.xml)

</div>
