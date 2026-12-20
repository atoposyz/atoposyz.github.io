---
title:
  zh-CN: 友情链接
  en: Friends
icon: i-ri-links-line
keywords: 链接
nav: false
toc: false
comment: false
description: 朋友们
links: /links.json
random: true
---

<script setup>
import { useI18n } from 'vue-i18n'

const { locale } = useI18n()
</script>

<blockquote v-if="locale === 'en'">
  <p>A bosom friend afar brings a distant land near.</p>
</blockquote>
<blockquote v-else>
  <p>海内存知己，天涯若比邻。</p>
</blockquote>

<YunLinks :links="frontmatter.links" :random="frontmatter.random" />

<!-- <div v-if="locale === 'en'" class="tip custom-block">
  <p class="custom-block-title">Link Exchange</p>
  <p>Feel free to reach out on GitHub or open a PR to update <code>public/links.json</code>:</p>
  <ul>
    <li><strong>Site</strong>: Stellar Manifold (星序流形)</li>
    <li><strong>URL</strong>: <code>https://atoposyz.github.io/</code></li>
    <li><strong>Avatar</strong>: <code>https://atoposyz.github.io/atoposyz.jpg</code></li>
    <li><strong>Desc</strong>: Anchoring daily life in local charts, meeting wonder along the main sequence</li>
  </ul>
</div>
<div v-else class="tip custom-block">
  <p class="custom-block-title">交换友链</p>
  <p>欢迎志同道合的朋友交换友链！可以在 GitHub 上联系我或提交 PR 更新 <code>public/links.json</code>：</p>
  <ul>
    <li><strong>站名</strong>：星序流形</li>
    <li><strong>链接</strong>：<code>https://atoposyz.github.io/</code></li>
    <li><strong>头像</strong>：<code>https://atoposyz.github.io/atoposyz.jpg</code></li>
    <li><strong>简介</strong>：在流形的局部安放日常，于星序的深处遇见奇迹</li>
  </ul>
</div> -->
