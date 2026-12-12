---
title:
  zh-CN: 关于我
  en: About Me
icon: i-ri-user-line
nav: false
comment: false
disallow: true
---

<script setup>
import { useI18n } from 'vue-i18n'

const { locale } = useI18n()
</script>

<div v-if="locale === 'en'">

> Walked quietly through elementary, middle, and high school, and soon graduating from Jilin University.

Even though my younger self loved playing PC games, he never imagined growing up to choose competitive programming (OI) and Computer Science.

Life is a blend of miracle and everyday routine — let's keep walking forward along the main sequence.

## Interests & Focus

- **Computer Science**: Competitive Programming (OI), Computer Architecture, Distributed Systems, GPU Cluster Operations
- **ACG & Music**: Anime, Chinese VOCALOID (Luo Tianyi, etc.)
- **Tools**: [Anime Tier List](https://atoposyz.github.io/AnimeTierList/) · [Systolic Fault Simulator](https://atoposyz.github.io/systolic-fault-sim/)

## More Pages

- Curious about how this site is built? Check out [About Site](/about/site)
- Daily thoughts and snapshots live in [Moments](/moments/)
- Meet fellow travelers over at [Friends](/links/)

</div>
<div v-else>

> 平凡地走完了小学、初中与高中，即将从吉林大学毕业。

小时候的我，即使喜欢玩电脑游戏，也绝不会想到长大后的他选择了信息学竞赛，与计算机专业。

生活本就是奇迹与日常的结合体，暂且让我们继续走下去吧。

## 兴趣与方向

- **计算机**：信息学竞赛（OI）、计算机体系结构、分布式系统、GPU 集群运维
- **二次元**：动画、中文 VOCALOID（洛天依等）
- **小工具**：[动画分组](https://atoposyz.github.io/AnimeTierList/) · [脉动阵列故障模拟](https://atoposyz.github.io/systolic-fault-sim/)

## 更多页面

- 想了解本站的搭建与技术栈？可以看看 [关于站点](/about/site)
- 想看看我的日常动态？欢迎来到 [说说](/moments/)
- 想逛逛我的朋友们？请移步 [友情链接](/links/)

</div>
