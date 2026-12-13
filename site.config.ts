import { defineSiteConfig } from 'valaxy'

export default defineSiteConfig({
  url: 'https://atoposyz.github.io/',
  favicon: '/favicon.svg',
  lang: 'zh-CN',
  title: '星序流形',
  subtitle: '$locale:site.subtitle',
  author: {
    name: '拓扑星序',
    avatar: '/atoposyz.jpg',
    status: {
      emoji: '✦',
      message: '$locale:site.author_status',
    },
    intro: '$locale:site.author_intro',
  },
  description: '拓扑星序（Atoposyz）的个人博客「星序流形」，记录计算机体系结构、分布式系统、运维笔记、算法记忆与二次元生活随笔。',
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

  mediumZoom: {
    enable: true,
  },

  seo: {
    ogImage: '/og-image.png',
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
