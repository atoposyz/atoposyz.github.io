# layouts

You can override valaxy/theme layouts here.

## 文章 AI 生成披露

AI 生成披露已集成至全局 `components/YunMainContentAfter.vue`，在任意文章的 frontmatter 中开启 `aiDisclosure.enabled: true` 即可自动显示，无需再额外指定 `layout: post-ai`（原有 `layout: post-ai` 仍保留用于向后兼容）。披露会显示在正文末尾，与 CC 声明共用一个区域；关闭版权声明时，AI 披露会单独显示。

```yaml
---
title: 示例文章
aiDisclosure:
  enabled: true
  details: |
    本文使用 ChatGPT 协助梳理提纲和润色部分段落。
    正文由作者审阅，引用和事实由作者核对。
---
```

`details` 可填写工具、参与环节和人工审阅情况。留空时显示通用披露。将 `enabled` 设为 `false` 或省略 `aiDisclosure` 即可隐藏披露。
