import { defineCollection } from 'valaxy'

export default defineCollection({
  key: 'gpu-cluster',
  title: '服务器运维笔记',
  description: '代管组内服务器集群的相关笔记',
  collapse: false,
  items: [
    { title: '目录与概述', link: '/posts/gpu-cluster/server-ops-00-index' },
    { title: '第一章 单机管理', link: '/posts/gpu-cluster/server-ops-01-single' },
    { title: '第二章 集群用户管理和共享存储', link: '/posts/gpu-cluster/server-ops-02-nisnfs' },
    { title: '第三章 作业调度与资源管理系统', link: '/posts/gpu-cluster/server-ops-03-slurm' },
  ],
})
