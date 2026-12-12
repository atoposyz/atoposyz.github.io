<route lang="yaml">
meta:
  layout: home
</route>

<script setup lang="ts">
import { useCategories, useCollections, usePostList, useTags } from 'valaxy'
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'

const { t } = useI18n()
const allPosts = usePostList()
const { collections } = useCollections()
const categories = useCategories()
const tags = useTags()

const visiblePosts = computed(() =>
  allPosts.value.filter(post => (import.meta.env.DEV ? true : !post.hide && !post.draft)),
)

const recentPosts = computed(() => visiblePosts.value.slice(0, 6))

const stats = computed(() => [
  { key: 'posts', label: t('home.stats.posts'), count: visiblePosts.value.length, to: '/posts/', icon: 'i-ri-article-line' },
  { key: 'collections', label: t('home.stats.collections'), count: collections.value.length, to: '/collections/', icon: 'i-ri-book-open-line' },
  { key: 'categories', label: t('home.stats.categories'), count: Array.from(categories.value.children).length, to: '/categories/', icon: 'i-ri-folder-line' },
  { key: 'tags', label: t('home.stats.tags'), count: tags.value.size, to: '/tags/', icon: 'i-ri-price-tag-3-line' },
])

interface QuickLink {
  key: string
  title: string
  desc: string
  to: string
  icon: string
  accent: string
  external?: boolean
}

const quickLinks = computed<QuickLink[]>(() => [
  {
    key: 'posts',
    title: t('home.quick.posts_title'),
    desc: t('home.quick.posts_desc'),
    to: '/posts/',
    icon: 'i-ri-article-line',
    accent: '#38BDF8',
  },
  {
    key: 'collections',
    title: t('home.quick.collections_title'),
    desc: t('home.quick.collections_desc'),
    to: '/collections/',
    icon: 'i-ri-book-open-line',
    accent: '#818CF8',
  },
  {
    key: 'projects',
    title: t('home.quick.projects_title'),
    desc: t('home.quick.projects_desc'),
    to: '/projects/',
    icon: 'i-ri-planet-line',
    accent: '#A78BFA',
  },
  {
    key: 'moments',
    title: t('home.quick.moments_title'),
    desc: t('home.quick.moments_desc'),
    to: '/moments/',
    icon: 'i-ri-chat-3-line',
    accent: '#66CCFF',
  },
  {
    key: 'archives',
    title: t('home.quick.archives_title'),
    desc: t('home.quick.archives_desc'),
    to: '/archives/',
    icon: 'i-ri-archive-line',
    accent: '#F59E0B',
  },
  {
    key: 'links',
    title: t('home.quick.links_title'),
    desc: t('home.quick.links_desc'),
    to: '/links/',
    icon: 'i-ri-links-line',
    accent: '#34D399',
  },
  {
    key: 'about',
    title: t('home.quick.about_title'),
    desc: t('home.quick.about_desc'),
    to: '/about/',
    icon: 'i-ri-user-line',
    accent: '#60A5FA',
  },
  {
    key: 'anime-tier',
    title: t('home.quick.anime_tier_title'),
    desc: t('home.quick.anime_tier_desc'),
    to: 'https://atoposyz.github.io/AnimeTierList/',
    icon: 'i-ri-layout-row-fill',
    accent: '#FBBF24',
    external: true,
  },
])

function formatDate(date: string | number | Date | undefined): string {
  if (!date)
    return ''
  const d = new Date(date)
  if (Number.isNaN(d.getTime()))
    return ''
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

function getCategoryLabel(categories: string | string[] | undefined): string {
  if (!categories)
    return ''
  return typeof categories === 'string' ? categories : categories.join(' / ')
}

function stripHtml(raw: string | undefined): string {
  if (!raw)
    return ''
  return raw.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim()
}
</script>

<template>
  <div class="home-shell">
    <!-- Deep Space Observatory Welcome Card -->
    <section class="welcome-card" :aria-label="t('home.badge')">
      <div class="spectrum-bar" aria-hidden="true" />
      <div class="welcome-badge">
        <span class="i-ri-planet-line" aria-hidden="true" />
        <span>{{ t('home.badge') }}</span>
      </div>
      <h2 class="welcome-title">
        {{ t('home.title') }}
      </h2>
      <p class="welcome-desc">
        {{ t('home.desc') }}
      </p>

      <div class="stats-bar">
        <RouterLink
          v-for="item in stats"
          :key="item.key"
          :to="item.to"
          class="stat-pill"
        >
          <span :class="item.icon" class="stat-icon" aria-hidden="true" />
          <span class="stat-value">{{ item.count }}</span>
          <span class="stat-label">{{ item.label }}</span>
        </RouterLink>
      </div>
    </section>

    <!-- Quick Links Grid -->
    <section class="home-section" :aria-label="t('home.sections.explore')">
      <header class="section-header">
        <h2 class="section-title">
          <span class="i-ri-compass-3-line section-icon" aria-hidden="true" />
          {{ t('home.sections.explore') }}
        </h2>
      </header>

      <div class="quick-grid">
        <template v-for="item in quickLinks" :key="item.key">
          <a
            v-if="item.external"
            :href="item.to"
            target="_blank"
            rel="noopener noreferrer"
            class="quick-card"
            :style="{ '--card-accent': item.accent }"
          >
            <div class="quick-icon-wrap">
              <span :class="item.icon" class="quick-icon" aria-hidden="true" />
            </div>
            <div class="quick-body">
              <div class="quick-title-row">
                <span class="quick-title">{{ item.title }}</span>
                <span class="i-ri-arrow-right-up-line quick-arrow" aria-hidden="true" />
              </div>
              <span class="quick-desc">{{ item.desc }}</span>
            </div>
          </a>

          <RouterLink
            v-else
            :to="item.to"
            class="quick-card"
            :style="{ '--card-accent': item.accent }"
          >
            <div class="quick-icon-wrap">
              <span :class="item.icon" class="quick-icon" aria-hidden="true" />
            </div>
            <div class="quick-body">
              <div class="quick-title-row">
                <span class="quick-title">{{ item.title }}</span>
                <span class="i-ri-arrow-right-line quick-arrow" aria-hidden="true" />
              </div>
              <span class="quick-desc">{{ item.desc }}</span>
            </div>
          </RouterLink>
        </template>
      </div>
    </section>

    <!-- Featured Series -->
    <section v-if="collections.length" class="home-section" :aria-label="t('home.sections.series')">
      <header class="section-header">
        <h2 class="section-title">
          <span class="i-ri-book-open-line section-icon" aria-hidden="true" />
          {{ t('home.sections.series') }}
        </h2>
        <RouterLink to="/collections/" class="section-more">
          {{ t('home.sections.all_series') }}
          <span class="i-ri-arrow-right-line" aria-hidden="true" />
        </RouterLink>
      </header>

      <div class="home-series-grid">
        <RouterLink
          v-for="col in collections"
          :key="col.key"
          :to="`/collections/${col.key}/`"
          class="home-series-card"
        >
          <div class="home-series-top">
            <span class="home-series-badge">
              {{ t('series.count', { n: col.items?.length ?? 0 }) }}
            </span>
            <span class="i-ri-arrow-right-up-line home-series-arrow" aria-hidden="true" />
          </div>
          <h3>{{ col.title || col.name || col.key }}</h3>
          <p v-if="col.description">{{ col.description }}</p>
        </RouterLink>
      </div>
    </section>

    <!-- Recent Posts -->
    <section v-if="recentPosts.length" class="home-section" :aria-label="t('home.sections.recent')">
      <header class="section-header">
        <h2 class="section-title">
          <span class="i-ri-sparkling-2-line section-icon" aria-hidden="true" />
          {{ t('home.sections.recent') }}
        </h2>
        <RouterLink to="/posts/" class="section-more">
          {{ t('home.sections.all_posts') }}
          <span class="i-ri-arrow-right-line" aria-hidden="true" />
        </RouterLink>
      </header>

      <div class="recent-list">
        <RouterLink
          v-for="post in recentPosts"
          :key="post.path"
          :to="post.path || '/'"
          class="recent-card"
        >
          <div class="recent-meta">
            <time v-if="post.date" class="recent-date">{{ formatDate(post.date) }}</time>
            <span v-if="getCategoryLabel(post.categories)" class="recent-cat">
              {{ getCategoryLabel(post.categories) }}
            </span>
          </div>
          <h3 class="recent-title">{{ post.title || t('home.untitled') }}</h3>
          <p v-if="stripHtml(post.excerpt)" class="recent-excerpt">
            {{ stripHtml(post.excerpt) }}
          </p>
        </RouterLink>
      </div>
    </section>
  </div>
</template>

<style scoped>
.home-shell {
  width: 100%;
  max-width: 56rem;
  margin: 0 auto 2.5rem;
  padding: 0 1.25rem;
  display: grid;
  gap: 2.25rem;
}

/* Observatory Welcome Card */
.welcome-card {
  position: relative;
  overflow: hidden;
  padding: clamp(1.6rem, 4vw, 2.35rem);
  border-radius: 22px;
  border: 1px solid var(--yun-surface-line, rgba(59, 130, 246, 0.2));
  background:
    radial-gradient(460px circle at 8% 0%, rgba(var(--va-c-primary-rgb), 0.14), transparent 70%),
    radial-gradient(380px circle at 92% 100%, rgba(129, 140, 248, 0.13), transparent 70%),
    radial-gradient(240px circle at 86% 12%, rgba(var(--star-amber-rgb), 0.08), transparent 65%),
    var(--deco-surface-glass);
  backdrop-filter: blur(14px);
  box-shadow: var(--yun-card-shadow);
  text-align: center;
}

/* H-R Main Sequence Spectrum Accent Line (O-B-A-F-G-K) */
.spectrum-bar {
  position: absolute;
  inset-block-start: 0;
  inset-inline: 0;
  height: 3px;
  background: linear-gradient(
    90deg,
    #3B82F6 0%,
    #66CCFF 28%,
    #C4B5FD 55%,
    #FDE68A 80%,
    #F59E0B 100%
  );
  opacity: 0.85;
}

.welcome-badge {
  display: inline-flex;
  align-items: center;
  gap: 0.45rem;
  padding: 0.3rem 0.9rem;
  border-radius: 999px;
  border: 1px solid rgba(var(--va-c-primary-rgb), 0.22);
  background: rgba(var(--va-c-primary-rgb), 0.1);
  color: var(--va-c-primary);
  font-family: var(--va-font-mono);
  font-size: 0.78rem;
  font-weight: 600;
  letter-spacing: 0.06em;
}

.welcome-title {
  margin: 0.95rem 0 0.65rem;
  font-family: var(--va-font-serif);
  font-size: clamp(1.38rem, 3.2vw, 1.88rem);
  font-weight: 700;
  line-height: 1.38;
  background: var(--yun-home-hero-name-background);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
}

.welcome-desc {
  max-width: 40rem;
  margin: 0 auto;
  color: var(--va-c-text-2);
  font-size: 0.94rem;
  line-height: 1.78;
}

.stats-bar {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 0.65rem;
  max-width: 34rem;
  margin: 1.45rem auto 0;
}

.stat-pill {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.18rem;
  padding: 0.7rem 0.5rem;
  border-radius: 14px;
  border: 1px solid var(--yun-surface-line, var(--va-c-divider));
  background: var(--va-c-bg);
  color: var(--va-c-text);
  text-decoration: none;
  transition: transform 200ms ease, border-color 200ms ease, box-shadow 200ms ease;
}

.stat-pill:hover {
  transform: translateY(-2px);
  border-color: rgba(var(--va-c-primary-rgb), 0.5);
  box-shadow: 0 6px 18px rgba(var(--va-c-primary-rgb), 0.16);
}

.stat-icon {
  color: var(--va-c-primary);
  font-size: 1.05rem;
}

.stat-value {
  font-family: var(--va-font-mono);
  font-variant-numeric: tabular-nums;
  font-size: 1.15rem;
  font-weight: 700;
  line-height: 1.2;
}

.stat-label {
  font-size: 0.76rem;
  color: var(--va-c-text-2);
}

/* Section Headers */
.home-section {
  display: grid;
  gap: 1rem;
}

.section-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
}

.section-title {
  display: inline-flex;
  align-items: center;
  gap: 0.45rem;
  margin: 0;
  font-family: var(--va-font-serif);
  font-size: 1.25rem;
  font-weight: 700;
  color: var(--va-c-text);
}

.section-icon {
  color: var(--va-c-primary);
}

.section-more {
  display: inline-flex;
  align-items: center;
  gap: 0.25rem;
  font-size: 0.875rem;
  font-weight: 600;
  color: var(--va-c-primary);
  text-decoration: none;
}

.section-more:hover {
  opacity: 0.8;
}

/* Quick Links Grid */
.quick-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.9rem;
}

.quick-card {
  display: flex;
  align-items: center;
  gap: 0.9rem;
  padding: 1rem 1.1rem;
  border-radius: 16px;
  border: 1px solid var(--yun-surface-line, var(--va-c-divider));
  background: var(--deco-surface-glass);
  box-shadow: var(--yun-card-shadow);
  color: inherit;
  text-decoration: none;
  transition: transform 220ms cubic-bezier(0.22, 1, 0.36, 1), border-color 220ms ease, box-shadow 220ms ease, background-color 220ms ease;
}

.quick-card:hover {
  transform: translateY(-3px);
  border-color: color-mix(in srgb, var(--card-accent) 55%, transparent);
  background: var(--deco-surface-glass-hover);
  box-shadow: 0 10px 26px color-mix(in srgb, var(--card-accent) 18%, transparent);
}

.quick-icon-wrap {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 2.75rem;
  height: 2.75rem;
  border-radius: 13px;
  flex-shrink: 0;
  background: color-mix(in srgb, var(--card-accent) 15%, transparent);
  color: var(--card-accent);
  transition: transform 220ms ease;
}

.quick-card:hover .quick-icon-wrap {
  transform: scale(1.06);
}

.quick-icon {
  font-size: 1.3rem;
}

.quick-body {
  min-width: 0;
  flex: 1;
  display: grid;
  gap: 0.2rem;
}

.quick-title-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
}

.quick-title {
  font-size: 1rem;
  font-weight: 700;
  color: var(--va-c-text);
}

.quick-arrow {
  color: var(--va-c-text-3);
  font-size: 0.95rem;
  transition: transform 200ms ease, color 200ms ease;
}

.quick-card:hover .quick-arrow {
  color: var(--card-accent);
  transform: translateX(2px);
}

.quick-desc {
  font-size: 0.82rem;
  color: var(--va-c-text-2);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

/* Home Series */
.home-series-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 18rem), 1fr));
  gap: 0.9rem;
}

.home-series-card {
  display: grid;
  gap: 0.45rem;
  padding: 1.15rem 1.25rem;
  border-radius: 16px;
  border: 1px solid var(--yun-surface-line, var(--va-c-divider));
  background: linear-gradient(145deg, rgba(var(--va-c-primary-rgb), 0.09), var(--deco-surface-glass) 68%);
  box-shadow: var(--yun-card-shadow);
  color: inherit;
  text-decoration: none;
  transition: transform 220ms ease, border-color 220ms ease, box-shadow 220ms ease;
}

.home-series-card:hover {
  transform: translateY(-2px);
  border-color: rgba(var(--va-c-primary-rgb), 0.5);
  box-shadow: var(--yun-card-hover-shadow);
}

.home-series-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.home-series-badge {
  padding: 0.16rem 0.6rem;
  border-radius: 999px;
  background: rgba(var(--va-c-primary-rgb), 0.13);
  color: var(--va-c-primary);
  font-family: var(--va-font-mono);
  font-size: 0.75rem;
  font-weight: 600;
}

.home-series-arrow {
  color: var(--va-c-text-3);
}

.home-series-card h3 {
  margin: 0.1rem 0 0;
  font-family: var(--va-font-serif);
  font-size: 1.12rem;
  font-weight: 700;
  color: var(--va-c-text);
}

.home-series-card p {
  margin: 0;
  color: var(--va-c-text-2);
  font-size: 0.86rem;
  line-height: 1.6;
}

/* Recent Posts */
.recent-list {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.9rem;
}

.recent-card {
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
  padding: 1.1rem 1.2rem;
  border-radius: 16px;
  border: 1px solid var(--yun-surface-line, var(--va-c-divider));
  background: var(--deco-surface-glass);
  box-shadow: var(--yun-card-shadow);
  color: inherit;
  text-decoration: none;
  transition: transform 220ms ease, border-color 220ms ease, box-shadow 220ms ease;
}

.recent-card:hover {
  transform: translateY(-2px);
  border-color: rgba(var(--va-c-primary-rgb), 0.48);
  box-shadow: var(--yun-card-hover-shadow);
}

.recent-meta {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.76rem;
  color: var(--va-c-text-2);
}

.recent-date {
  font-family: var(--va-font-mono);
  font-variant-numeric: tabular-nums;
}

.recent-cat {
  padding: 0.1rem 0.5rem;
  border-radius: 999px;
  background: rgba(var(--va-c-primary-rgb), 0.11);
  color: var(--va-c-primary);
  font-weight: 500;
}

.recent-title {
  margin: 0;
  font-family: var(--va-font-serif);
  font-size: 1.04rem;
  font-weight: 700;
  line-height: 1.45;
  color: var(--va-c-text);
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.recent-card:hover .recent-title {
  color: var(--va-c-primary);
}

.recent-excerpt {
  margin: 0;
  color: var(--va-c-text-2);
  font-size: 0.84rem;
  line-height: 1.6;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

@media (max-width: 640px) {
  .stats-bar {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .quick-grid,
  .recent-list {
    grid-template-columns: 1fr;
  }
}

@media (prefers-reduced-motion: reduce) {
  .stat-pill,
  .quick-card,
  .quick-icon-wrap,
  .quick-arrow,
  .home-series-card,
  .recent-card {
    transition: none;
    transform: none;
  }
}
</style>
