import { defineValaxyConfig } from 'valaxy'
import type { UserThemeConfig } from 'valaxy-theme-yun'
import { addonComponents } from 'valaxy-addon-components'
import { addonMermaid } from 'valaxy-addon-mermaid'
// import { addonMeting } from 'valaxy-addon-meting'

// add icons what you will need
const safelist = [
  'i-ri-home-line',
  'i-ri-article-line',
  'i-ri-user-line',
  'i-ri-links-line',
  'i-ri-archive-line',
  'i-ri-price-tag-3-line',
  'i-ri-folder-line',
  'i-ri-folder-2-line',
  'i-ri-book-open-line',
  'i-ri-chat-3-line',
  'i-ri-search-line',
  'i-ri-heart-line',
  'i-ri-cloud-line',
  'i-ri-planet-line',
  'i-ri-rocket-2-line',
  'i-ri-cpu-line',
  'i-ri-layout-grid-line',
  'i-ri-layout-row-fill',
  'i-ri-edit-line',
  'i-ri-pushpin-2-line',
  'i-ri-arrow-right-line',
  'i-ri-arrow-right-up-line',
  'i-ri-sparkling-2-line',
  'i-ri-time-line',
  'i-ri-compass-3-line',
  'i-ri-information-line',
  'i-ri-github-line',
  'i-ri-terminal-box-line',
  'i-ri-star-s-line',
]

/**
 * User Config
 */
export default defineValaxyConfig<UserThemeConfig>({
  // site config see site.config.ts

  theme: 'yun',

  themeConfig: {
    colors: {
      primary: '#3B82F6',
    },

    outlineCollapsible: 'auto',

    navbar: {
      glass: 'always',
    },

    banner: {
      enable: true,
      title: '拓扑星序',
      cloud: {
        enable: true,
      },
      grid: {
        enable: true,
        fade: true,
        interactive: true,
      },
    },

    say: {
      enable: true,
      api: '/say.json',
      hitokoto: {
        enable: false,
        api: '',
      },
    },

    nav: [
      {
        text: '文章',
        link: '/posts/',
        icon: 'i-ri-article-line',
      },
      {
        text: '归档',
        link: '/archives/',
        icon: 'i-ri-archive-line',
      },
      {
        text: '分类',
        link: '/categories/',
        icon: 'i-ri-folder-line',
      },
      {
        text: '系列',
        link: '/collections/',
        icon: 'i-ri-book-open-line',
      },
      {
        text: '项目',
        link: '/projects/',
        icon: 'i-ri-planet-line',
      },
      {
        text: '说说',
        link: '/moments/',
        icon: 'i-ri-chat-3-line',
      },
      {
        text: '标签',
        link: '/tags/',
        icon: 'i-ri-price-tag-3-line',
      },
      {
        text: '关于',
        link: '/about/',
        icon: 'i-ri-user-line',
      },
      {
        text: '友链',
        link: '/links/',
        icon: 'i-ri-links-line',
      },
    ],

    pages: [
      {
        name: '我的小伙伴们',
        url: '/links/',
        icon: 'i-ri-links-line',
        color: '#60A5FA',
      },
      {
        name: '观测项目',
        url: '/projects/',
        icon: 'i-ri-planet-line',
        color: '#A78BFA',
      },
      {
        name: '日常说说',
        url: '/moments/',
        icon: 'i-ri-chat-3-line',
        color: '#38BDF8',
      },
      {
        name: '专题系列',
        url: '/collections/',
        icon: 'i-ri-book-open-line',
        color: '#818CF8',
      },
      {
        name: '动画格子',
        url: 'https://atoposyz.github.io/AnimeTierList/grid/',
        icon: 'i-ri-layout-grid-line',
        color: '#FBBF24',
      },
    ],

    footer: {
      since: 2023,
      beian: {
        enable: false,
        icp: '萌ICP备20240313号',
      },
      icon: {
        enable: true,
        name: 'i-ri-sparkling-2-line',
        animated: true,
        color: '#38BDF8',
        url: 'https://github.com/atoposyz',
        title: 'GitHub',
      },
    },
  },
  addons: [
    addonComponents(),
    addonMermaid(),
    // addonMeting({
    //   global: true,
    //   /** @see https://github.com/metowolf/MetingJS */
    //   props: {
    //     id: '9095518079',
    //     server: 'netease',
    //     type: 'playlist',
    //   },
    // })
  ],
  unocss: { safelist },
})
