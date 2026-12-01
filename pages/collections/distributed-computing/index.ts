import { defineCollection } from 'valaxy'

export default defineCollection({
  key: 'distributed-computing',
  title: '分布计算系统笔记',
  description: '按章节整理的分布计算系统课程笔记，附备考重点。',
  collapse: false,
  items: [
    { title: '第一章 绪论', link: '/posts/courses/CourseOfDCS_1' },
    { title: '第二章 进程通信', link: '/posts/courses/CourseOfDCS_2' },
    { title: '第三章 命名和保护', link: '/posts/courses/CourseOfDCS_3' },
    { title: '第四章 同步和互斥', link: '/posts/courses/CourseOfDCS_4' },
    { title: '第五章 死锁', link: '/posts/courses/CourseOfDCS_5' },
    { title: '第六章 容错技术', link: '/posts/courses/CourseOfDCS_6' },
    { title: '第七章 分布式数据管理', link: '/posts/courses/CourseOfDCS_7' },
    { title: '第八章 分布式文件系统', link: '/posts/courses/CourseOfDCS_8' },
    { title: '第九章 分布式调度', link: '/posts/courses/CourseOfDCS_9' },
    { title: '第十章 分布式共享存储器', link: '/posts/courses/CourseOfDCS_10' },
    { title: '备考重点', link: '/posts/courses/CourseOfDCS_highlight' },
  ],
})
