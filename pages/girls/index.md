---
title:
  zh-CN: 我喜欢的女孩子
  en: Favorite Characters
icon: i-ri-women-line
keywords: 喜欢的女孩子, 角色收藏, 二次元
nav: false
toc: false
comment: false
description: 记录那些在星海与日常中闪闪发光的二次元角色们
girls: /girls.json
random: false
---

<script setup>
import { useI18n } from 'vue-i18n'

const { locale } = useI18n()
</script>

<!-- <blockquote v-if="locale === 'en'">
  <p>A constellation of characters who brought warmth, light, and resonance across stories and music.</p>
</blockquote>
<blockquote v-else>
  <p>记录那些在星海与日常中闪闪发光、带来温暖与共鸣的角色们。</p>
</blockquote> -->

<ValaxyGirls
  :girls="frontmatter.girls"
  :random="frontmatter.random"
  layout="grid"
  reason-mode="inline"
  switchable
/>

<!-- <div v-if="locale === 'en'" class="tip custom-block">
  <p class="custom-block-title">How to Maintain This List</p>
  <p>Edit <code>public/girls.json</code> to add or update entries. Only <code>name</code> is required:</p>
  <ul>
    <li><code>name</code>: Character name (required)</li>
    <li><code>avatar</code>: Portrait image URL (optional; falls back to an initial badge)</li>
    <li><code>from</code>: Source work or franchise (optional)</li>
    <li><code>reason</code>: Short note on why you like them (optional)</li>
    <li><code>url</code>: Profile link (optional; defaults to Moegirlpedia when omitted)</li>
  </ul>
</div>
<div v-else class="tip custom-block">
  <p class="custom-block-title">如何维护这份名单</p>
  <p>编辑 <code>public/girls.json</code> 即可添加或更新角色条目，仅 <code>name</code> 为必填字段：</p>
  <ul>
    <li><code>name</code>：角色名称（必填）</li>
    <li><code>avatar</code>：头像图片链接（选填；留空时显示首字占位）</li>
    <li><code>from</code>：出自作品或企划（选填）</li>
    <li><code>reason</code>：喜欢她的理由或短评（选填）</li>
    <li><code>url</code>：角色资料链接（选填；留空时默认跳转萌娘百科）</li>
  </ul>
</div> -->
