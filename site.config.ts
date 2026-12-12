import { defineSiteConfig } from 'valaxy'

export default defineSiteConfig({
  url: 'https://atoposyz.github.io/',
  lang: 'zh-CN',
  title: '拓扑星序',
  subtitle: '生活本就是奇迹与日常的结合体',
  author: {
    name: 'Atoposyz',
    avatar: '/atoposyz.jpg',
    status: {
      emoji: '✦',
      message: '在主序带上平凡地走下去吧',
    },
    intro: '拓扑 × 主序星 · 二次元、中文VOCALOID.',
  },
  description: 'Atoposyz 的个人博客 — 拓扑星序',
  social: [
    {
      name: 'RSS',
      link: '/atom.xml',
      icon: 'i-ri-rss-line',
      color: '#F59E0B',
    },
    {
      name: 'GitHub',
      link: 'https://github.com/atoposyz',
      icon: 'i-ri-github-line',
      color: '#818CF8',
    },
    {
      name: '哔哩哔哩',
      link: 'https://space.bilibili.com/69838762',
      icon: 'i-ri-bilibili-line',
      color: '#38BDF8',
    },
  ],

  search: {
    enable: true,
  },

  statistics: {
    enable: true,
    readTime: {
      speed: {
        cn: 300,
        en: 200,
      },
    },
  },

  sponsor: {
    enable: false,
    title: '我很可爱，请给我钱！',
    methods: [
      {
        name: '支付宝',
        url: 'https://cdn.yunyoujun.cn/img/donate/alipay-qrcode.jpg',
        color: '#00A3EE',
        icon: 'i-ri-alipay-line',
      },
    ],
  },
  frontmatter: {
    time_warning: false,
  },

  codeHeightLimit: 360,
  orderBy: 'date',
  lastUpdated: false,
})
