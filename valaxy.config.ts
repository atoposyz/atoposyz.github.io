import { defineValaxyConfig } from 'valaxy'
import type { UserThemeConfig } from 'valaxy-theme-yun'
import { addonComponents } from 'valaxy-addon-components'
import { addonGirls } from 'valaxy-addon-girls'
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
  'i-ri-shuffle-line',
  'i-ri-refresh-line',
  'i-ri-focus-3-line',
  'i-ri-women-line',
  'i-ri-bubble-chart-line',
  'i-ri-heart-3-line',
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

    bg_image: {
      enable: true,
    },

    fireworks: {
      enable: true,
      colors: ['#66CCFF', '#38BDF8', '#818CF8', '#A78BFA', '#FBBF24'],
    },

    banner: {
      enable: true,
      navStyle: 'glass',
      prologue: 'grouped',
      title: {
        'zh-CN': '星序流形',
        'en': ['Stellar', 'Manifold'],
      },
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
        text: '$locale:nav.posts',
        link: '/posts/',
        icon: 'i-ri-article-line',
      },
      {
        text: '$locale:nav.archives',
        link: '/archives/',
        icon: 'i-ri-archive-line',
      },
      {
        text: '$locale:nav.categories',
        link: '/categories/',
        icon: 'i-ri-folder-line',
      },
      {
        text: '$locale:nav.collections',
        link: '/collections/',
        icon: 'i-ri-book-open-line',
      },
      {
        text: '$locale:nav.projects',
        link: '/projects/',
        icon: 'i-ri-planet-line',
      },
      {
        text: '$locale:nav.moments',
        link: '/moments/',
        icon: 'i-ri-chat-3-line',
      },
      {
        text: '$locale:nav.tags',
        link: '/tags/',
        icon: 'i-ri-price-tag-3-line',
      },
      {
        text: '$locale:nav.about',
        link: '/about/',
        icon: 'i-ri-user-line',
      },
      {
        text: '$locale:nav.links',
        link: '/links/',
        icon: 'i-ri-links-line',
      },
    ],

    pages: [
      {
        name: '$locale:sidebar.friends',
        url: '/links/',
        icon: 'i-ri-links-line',
        color: '#60A5FA',
      },
      {
        name: '$locale:sidebar.girls',
        url: '/girls/',
        icon: 'i-ri-women-line',
        color: '#F472B6',
      },
      {
        name: '$locale:sidebar.projects',
        url: '/projects/',
        icon: 'i-ri-planet-line',
        color: '#A78BFA',
      },
      {
        name: '$locale:sidebar.moments',
        url: '/moments/',
        icon: 'i-ri-chat-3-line',
        color: '#38BDF8',
      },
      {
        name: '$locale:sidebar.collections',
        url: '/collections/',
        icon: 'i-ri-book-open-line',
        color: '#818CF8',
      },
      {
        name: '$locale:sidebar.anime_tier',
        url: 'https://atoposyz.github.io/AnimeTierList/',
        icon: 'i-ri-layout-row-fill',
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
    addonGirls(),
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
