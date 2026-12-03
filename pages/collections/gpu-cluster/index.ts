import { defineCollection } from 'valaxy'

export default defineCollection({
  key: 'distributed-computing',
  title: '分布计算系统笔记',
  description: '按章节整理的分布计算系统课程笔记，附备考重点。',
  collapse: false,
  items: [
    { title: '目录与概述', link: '/posts/gpu-cluster/server-ops-00-index.md' },
    { title: '第一章 单机管理', link: '/posts/gpu-cluster/server-ops-01-single.md' },
    { title: '第二章 NIS 和 NFS', link: '/posts/gpu-cluster/server-ops-02-nisnfs.md' },
  ],
})
