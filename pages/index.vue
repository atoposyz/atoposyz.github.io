<route lang="yaml">
meta:
  layout: home
</route>

<script setup lang="ts">
import { useCategories, useCollections, usePostList, useTags } from 'valaxy'
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRouter } from 'vue-router'

const { t } = useI18n()
const router = useRouter()
const allPosts = usePostList()
const { collections } = useCollections()
const categories = useCategories()
const tags = useTags()

const visiblePosts = computed(() =>
  allPosts.value.filter(post => (import.meta.env.DEV ? true : !post.hide && !post.draft)),
)

const recentPosts = computed(() => visiblePosts.value.slice(0, 5))

const stats = computed(() => [
  { key: 'posts', label: t('home.stats.posts'), count: visiblePosts.value.length, to: '/posts/', icon: 'i-ri-article-line', accent: '#66CCFF' },
  { key: 'collections', label: t('home.stats.collections'), count: collections.value.length, to: '/collections/', icon: 'i-ri-book-open-line', accent: '#818CF8' },
  { key: 'categories', label: t('home.stats.categories'), count: Array.from(categories.value.children).length, to: '/categories/', icon: 'i-ri-folder-line', accent: '#A78BFA' },
  { key: 'tags', label: t('home.stats.tags'), count: tags.value.size, to: '/tags/', icon: 'i-ri-price-tag-3-line', accent: '#FBBF24' },
])

interface QuickLink {
  key: string
  index: string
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
    index: '01',
    title: t('home.quick.posts_title'),
    desc: t('home.quick.posts_desc'),
    to: '/posts/',
    icon: 'i-ri-article-line',
    accent: '#38BDF8',
  },
  {
    key: 'collections',
    index: '02',
    title: t('home.quick.collections_title'),
    desc: t('home.quick.collections_desc'),
    to: '/collections/',
    icon: 'i-ri-book-open-line',
    accent: '#818CF8',
  },
  {
    key: 'projects',
    index: '03',
    title: t('home.quick.projects_title'),
    desc: t('home.quick.projects_desc'),
    to: '/projects/',
    icon: 'i-ri-planet-line',
    accent: '#A78BFA',
  },
  {
    key: 'moments',
    index: '04',
    title: t('home.quick.moments_title'),
    desc: t('home.quick.moments_desc'),
    to: '/moments/',
    icon: 'i-ri-chat-3-line',
    accent: '#66CCFF',
  },
  {
    key: 'archives',
    index: '05',
    title: t('home.quick.archives_title'),
    desc: t('home.quick.archives_desc'),
    to: '/archives/',
    icon: 'i-ri-archive-line',
    accent: '#F59E0B',
  },
  {
    key: 'links',
    index: '06',
    title: t('home.quick.links_title'),
    desc: t('home.quick.links_desc'),
    to: '/links/',
    icon: 'i-ri-links-line',
    accent: '#34D399',
  },
  {
    key: 'about',
    index: '07',
    title: t('home.quick.about_title'),
    desc: t('home.quick.about_desc'),
    to: '/about/',
    icon: 'i-ri-user-line',
    accent: '#60A5FA',
  },
  {
    key: 'anime-tier',
    index: '08',
    title: t('home.quick.anime_tier_title'),
    desc: t('home.quick.anime_tier_desc'),
    to: 'https://atoposyz.github.io/AnimeTierList/',
    icon: 'i-ri-layout-row-fill',
    accent: '#FBBF24',
    external: true,
  },
])

function warpToRandomPost() {
  const list = visiblePosts.value
  if (!list.length)
    return
  const target = list[Math.floor(Math.random() * list.length)]
  if (target?.path)
    void router.push(target.path)
}

function onCardPointerMove(event: PointerEvent) {
  if (event.pointerType !== 'mouse')
    return
  const el = event.currentTarget as HTMLElement | null
  if (!el)
    return
  const rect = el.getBoundingClientRect()
  el.style.setProperty('--mx', `${event.clientX - rect.left}px`)
  el.style.setProperty('--my', `${event.clientY - rect.top}px`)
}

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
    <!-- Deep Space Observatory Welcome Console -->
    <section
      class="welcome-card sheen-surface"
      :aria-label="t('home.badge')"
      @pointermove="onCardPointerMove"
    >
      <div class="spectrum-bar" aria-hidden="true" />

      <!-- Orbital coordinate watermark -->
      <svg
        class="welcome-watermark"
        viewBox="0 0 220 220"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <circle cx="150" cy="70" r="88" stroke="currentColor" stroke-width="0.9" stroke-dasharray="3 6" />
        <circle cx="150" cy="70" r="56" stroke="currentColor" stroke-width="0.8" />
        <ellipse cx="150" cy="70" rx="105" ry="34" transform="rotate(-24 150 70)" stroke="currentColor" stroke-width="1" />
        <path d="M150 42L152 68L178 70L152 72L150 98L148 72L122 70L148 68Z" fill="currentColor" opacity="0.4" />
      </svg>

      <div class="welcome-top">
        <div class="welcome-badge">
          <span class="i-ri-planet-line" aria-hidden="true" />
          <span>{{ t('home.badge') }}</span>
        </div>

        <button
          v-if="visiblePosts.length"
          type="button"
          class="warp-btn"
          @click="warpToRandomPost"
        >
          <span class="i-ri-shuffle-line" aria-hidden="true" />
          <span>{{ t('home.random_warp') }}</span>
        </button>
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
          :style="{ '--stat-accent': item.accent }"
        >
          <span :class="item.icon" class="stat-icon" aria-hidden="true" />
          <span class="stat-value">{{ item.count }}</span>
          <span class="stat-label">{{ item.label }}</span>
        </RouterLink>
      </div>
    </section>

    <!-- Star Chart Navigation Grid -->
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
            class="quick-card sheen-surface"
            :style="{ '--card-accent': item.accent }"
            @pointermove="onCardPointerMove"
          >
            <div class="quick-icon-wrap">
              <span :class="item.icon" class="quick-icon" aria-hidden="true" />
            </div>
            <div class="quick-body">
              <div class="quick-title-row">
                <span class="quick-title-group">
                  <span class="quick-index">{{ item.index }}</span>
                  <span class="quick-title">{{ item.title }}</span>
                </span>
                <span class="i-ri-arrow-right-up-line quick-arrow" aria-hidden="true" />
              </div>
              <span class="quick-desc">{{ item.desc }}</span>
            </div>
          </a>

          <RouterLink
            v-else
            :to="item.to"
            class="quick-card sheen-surface"
            :style="{ '--card-accent': item.accent }"
            @pointermove="onCardPointerMove"
          >
            <div class="quick-icon-wrap">
              <span :class="item.icon" class="quick-icon" aria-hidden="true" />
            </div>
            <div class="quick-body">
              <div class="quick-title-row">
                <span class="quick-title-group">
                  <span class="quick-index">{{ item.index }}</span>
                  <span class="quick-title">{{ item.title }}</span>
                </span>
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
          class="home-series-card sheen-surface"
          @pointermove="onCardPointerMove"
        >
          <div class="series-spine" aria-hidden="true" />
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

    <!-- Recent Posts (1 Featured + 2x2 Grid) -->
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
          v-for="(post, idx) in recentPosts"
          :key="post.path"
          :to="post.path || '/'"
          class="recent-card sheen-surface"
          :class="{ 'is-featured': idx === 0 }"
          @pointermove="onCardPointerMove"
        >
          <div class="recent-meta">
            <span v-if="idx === 0" class="recent-latest-pill">
              <span aria-hidden="true">✦</span>
              <span>{{ t('home.latest_badge') }}</span>
            </span>
            <time v-if="post.date" class="recent-date">{{ formatDate(post.date) }}</time>
            <span v-if="post.readingTime" class="recent-read">
              {{ t('home.read_min', { n: post.readingTime }) }}
            </span>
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
  margin: 0 auto 2.75rem;
  padding: 0 1.25rem;
  display: grid;
  gap: 2.35rem;
}

/* Pointer-tracking Starlight Sheen */
.sheen-surface {
  position: relative;
  overflow: hidden;
}

.sheen-surface::after {
  content: '';
  position: absolute;
  inset: 0;
  pointer-events: none;
  opacity: 0;
  background: radial-gradient(
    320px circle at var(--mx, 50%) var(--my, 50%),
    rgba(var(--va-c-primary-rgb), 0.12),
    transparent 65%
  );
  transition: opacity 240ms ease;
}

@media (hover: hover) and (pointer: fine) {
  .sheen-surface:hover::after {
    opacity: 1;
  }
}

/* Observatory Welcome Console */
.welcome-card {
  padding: clamp(1.5rem, 4vw, 2.35rem);
  border-radius: 22px;
  border: 1px solid var(--yun-surface-line, rgba(59, 130, 246, 0.2));
  background:
    radial-gradient(460px circle at 8% 0%, rgba(var(--va-c-primary-rgb), 0.14), transparent 70%),
    radial-gradient(380px circle at 92% 100%, rgba(129, 140, 248, 0.13), transparent 70%),
    radial-gradient(240px circle at 86% 12%, rgba(var(--star-amber-rgb), 0.08), transparent 65%),
    var(--deco-surface-glass);
  backdrop-filter: blur(14px);
  transform: translateZ(0);
  box-shadow:
    inset 0 1px 0 var(--deco-rim-light),
    var(--yun-card-shadow);
  text-align: center;
}

.spectrum-bar {
  position: absolute;
  inset-block-start: 0;
  inset-inline: 0;
  height: 3px;
  background: var(--deco-spectrum-gradient);
  opacity: 0.9;
}

.welcome-watermark {
  position: absolute;
  inset-block-start: -18px;
  inset-inline-end: -18px;
  width: 210px;
  height: 210px;
  color: rgba(var(--va-c-primary-rgb), 0.16);
  pointer-events: none;
}

.welcome-top {
  position: relative;
  z-index: 1;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: 0.65rem 0.9rem;
}

.welcome-badge {
  display: inline-flex;
  align-items: center;
  gap: 0.45rem;
  padding: 0.3rem 0.9rem;
  border-radius: 999px;
  border: 1px solid rgba(var(--va-c-primary-rgb), 0.24);
  background: rgba(var(--va-c-primary-rgb), 0.1);
  color: var(--va-c-primary);
  font-family: var(--va-font-mono);
  font-size: 0.76rem;
  font-weight: 600;
  letter-spacing: 0.06em;
}

.warp-btn {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  padding: 0.3rem 0.85rem;
  border-radius: 999px;
  border: 1px solid rgba(var(--star-amber-rgb), 0.32);
  background: rgba(var(--star-amber-rgb), 0.12);
  color: var(--star-amber);
  font-size: 0.78rem;
  font-weight: 600;
  cursor: pointer;
  transition: transform 180ms ease, border-color 180ms ease, box-shadow 180ms ease, background-color 180ms ease;
}

.warp-btn:hover {
  transform: translateY(-1px);
  border-color: rgba(var(--star-amber-rgb), 0.6);
  background: rgba(var(--star-amber-rgb), 0.18);
  box-shadow: var(--deco-glow-amber);
}

.warp-btn:focus-visible {
  outline: 2px solid var(--star-amber);
  outline-offset: 2px;
}

.welcome-title {
  position: relative;
  z-index: 1;
  margin: 0.95rem 0 0.65rem;
  font-family: var(--va-font-serif);
  font-size: clamp(1.38rem, 3.2vw, 1.92rem);
  font-weight: 700;
  line-height: 1.38;
  background: var(--yun-home-hero-name-background);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
}

.welcome-desc {
  position: relative;
  z-index: 1;
  max-width: 40rem;
  margin: 0 auto;
  color: var(--va-c-text-2);
  font-size: 0.94rem;
  line-height: 1.78;
}

.stats-bar {
  position: relative;
  z-index: 1;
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
  padding: 0.72rem 0.5rem;
  border-radius: 14px;
  border: 1px solid var(--yun-surface-line, var(--va-c-divider));
  background: var(--va-c-bg);
  color: var(--va-c-text);
  text-decoration: none;
  transition: transform 200ms ease, border-color 200ms ease, box-shadow 200ms ease;
}

.stat-pill:hover {
  transform: translateY(-2px);
  border-color: color-mix(in srgb, var(--stat-accent) 60%, transparent);
  box-shadow: 0 8px 20px color-mix(in srgb, var(--stat-accent) 22%, transparent);
}

.stat-icon {
  color: var(--stat-accent);
  font-size: 1.08rem;
}

.stat-value {
  font-family: var(--va-font-mono);
  font-variant-numeric: tabular-nums;
  font-size: 1.18rem;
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
  gap: 0.48rem;
  margin: 0;
  font-family: var(--va-font-serif);
  font-size: 1.26rem;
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
  padding: 0.25rem 0.75rem;
  border-radius: 999px;
  border: 1px solid var(--yun-surface-line);
  background: var(--deco-surface-glass);
  font-size: 0.82rem;
  font-weight: 600;
  color: var(--va-c-primary);
  text-decoration: none;
  transition: border-color 180ms ease, background-color 180ms ease, transform 180ms ease;
}

.section-more:hover {
  border-color: rgba(var(--va-c-primary-rgb), 0.45);
  background: var(--deco-surface-glass-hover);
  transform: translateX(2px);
}

/* Quick Links Grid */
.quick-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.9rem;
}

.quick-card {
  display: flex;
  align-items: flex-start;
  gap: 0.95rem;
  padding: 1.05rem 1.15rem;
  border-radius: 17px;
  border: 1px solid var(--yun-surface-line, var(--va-c-divider));
  background: var(--deco-surface-glass);
  backdrop-filter: blur(12px);
  box-shadow:
    inset 0 1px 0 var(--deco-rim-light),
    var(--yun-card-shadow);
  color: inherit;
  text-decoration: none;
  transition: transform 220ms cubic-bezier(0.22, 1, 0.36, 1), border-color 220ms ease, box-shadow 220ms ease, background-color 220ms ease;
}

.quick-card:hover {
  transform: translateY(-3px);
  border-color: color-mix(in srgb, var(--card-accent) 55%, transparent);
  background: var(--deco-surface-glass-hover);
  box-shadow:
    inset 0 1px 0 var(--deco-rim-light),
    0 12px 28px color-mix(in srgb, var(--card-accent) 18%, transparent);
}

.quick-icon-wrap {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 2.8rem;
  height: 2.8rem;
  border-radius: 13px;
  flex-shrink: 0;
  border: 1px solid color-mix(in srgb, var(--card-accent) 26%, transparent);
  background: color-mix(in srgb, var(--card-accent) 14%, transparent);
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
  gap: 0.25rem;
}

.quick-title-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
}

.quick-title-group {
  display: inline-flex;
  align-items: center;
  gap: 0.45rem;
  min-width: 0;
}

.quick-index {
  font-family: var(--va-font-mono);
  font-size: 0.7rem;
  font-weight: 700;
  color: var(--card-accent);
  opacity: 0.88;
}

.quick-title {
  font-size: 1rem;
  font-weight: 700;
  color: var(--va-c-text);
}

.quick-arrow {
  color: var(--va-c-text-3);
  font-size: 0.95rem;
  flex-shrink: 0;
  transition: transform 200ms ease, color 200ms ease;
}

.quick-card:hover .quick-arrow {
  color: var(--card-accent);
  transform: translateX(2px);
}

.quick-desc {
  font-size: 0.83rem;
  line-height: 1.5;
  color: var(--va-c-text-2);
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

/* Home Series */
.home-series-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 18rem), 1fr));
  gap: 0.95rem;
}

.home-series-card {
  display: grid;
  gap: 0.45rem;
  padding: 1.2rem 1.3rem 1.2rem 1.5rem;
  border-radius: 17px;
  border: 1px solid var(--yun-surface-line, var(--va-c-divider));
  background: linear-gradient(145deg, rgba(var(--va-c-primary-rgb), 0.1), var(--deco-surface-glass) 68%);
  backdrop-filter: blur(12px);
  box-shadow:
    inset 0 1px 0 var(--deco-rim-light),
    var(--yun-card-shadow);
  color: inherit;
  text-decoration: none;
  transition: transform 220ms ease, border-color 220ms ease, box-shadow 220ms ease;
}

.series-spine {
  position: absolute;
  inset-block: 0.85rem;
  inset-inline-start: 0.48rem;
  width: 3px;
  border-radius: 999px;
  background: linear-gradient(180deg, var(--va-c-primary), var(--star-nebula));
  opacity: 0.72;
  transition: opacity 220ms ease;
}

.home-series-card:hover {
  transform: translateY(-2px);
  border-color: rgba(var(--va-c-primary-rgb), 0.5);
  box-shadow: var(--yun-card-hover-shadow);
}

.home-series-card:hover .series-spine {
  opacity: 1;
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
  transition: transform 200ms ease, color 200ms ease;
}

.home-series-card:hover .home-series-arrow {
  color: var(--va-c-primary);
  transform: translate(2px, -2px);
}

.home-series-card h3 {
  margin: 0.1rem 0 0;
  font-family: var(--va-font-serif);
  font-size: 1.14rem;
  font-weight: 700;
  color: var(--va-c-text);
}

.home-series-card p {
  margin: 0;
  color: var(--va-c-text-2);
  font-size: 0.86rem;
  line-height: 1.62;
}

/* Recent Posts */
.recent-list {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.95rem;
}

.recent-card {
  display: flex;
  flex-direction: column;
  gap: 0.45rem;
  padding: 1.15rem 1.25rem;
  border-radius: 17px;
  border: 1px solid var(--yun-surface-line, var(--va-c-divider));
  background: var(--deco-surface-glass);
  backdrop-filter: blur(12px);
  box-shadow:
    inset 0 1px 0 var(--deco-rim-light),
    var(--yun-card-shadow);
  color: inherit;
  text-decoration: none;
  transition: transform 220ms ease, border-color 220ms ease, box-shadow 220ms ease, background-color 220ms ease;
}

.recent-card.is-featured {
  grid-column: 1 / -1;
  padding: 1.35rem 1.45rem;
  background:
    radial-gradient(380px circle at 100% 0%, rgba(var(--va-c-primary-rgb), 0.14), transparent 72%),
    radial-gradient(260px circle at 0% 100%, rgba(var(--star-amber-rgb), 0.08), transparent 70%),
    var(--deco-surface-glass);
  border-color: rgba(var(--va-c-primary-rgb), 0.28);
}

.recent-card:hover {
  transform: translateY(-2px);
  border-color: rgba(var(--va-c-primary-rgb), 0.52);
  background: var(--deco-surface-glass-hover);
  box-shadow: var(--yun-card-hover-shadow);
}

.recent-meta {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.45rem 0.6rem;
  font-size: 0.76rem;
  color: var(--va-c-text-2);
}

.recent-latest-pill {
  display: inline-flex;
  align-items: center;
  gap: 0.26rem;
  padding: 0.12rem 0.58rem;
  border-radius: 999px;
  background: rgba(var(--star-amber-rgb), 0.16);
  color: var(--star-amber);
  font-family: var(--va-font-mono);
  font-size: 0.72rem;
  font-weight: 700;
  letter-spacing: 0.04em;
}

.recent-date {
  font-family: var(--va-font-mono);
  font-variant-numeric: tabular-nums;
}

.recent-read {
  font-family: var(--va-font-mono);
  opacity: 0.85;
}

.recent-cat {
  padding: 0.1rem 0.52rem;
  border-radius: 999px;
  background: rgba(var(--va-c-primary-rgb), 0.11);
  color: var(--va-c-primary);
  font-weight: 600;
}

.recent-title {
  margin: 0;
  font-family: var(--va-font-serif);
  font-size: 1.06rem;
  font-weight: 700;
  line-height: 1.45;
  color: var(--va-c-text);
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  transition: color 180ms ease;
}

.recent-card.is-featured .recent-title {
  font-size: clamp(1.18rem, 2.4vw, 1.38rem);
}

.recent-card:hover .recent-title {
  color: var(--va-c-primary);
}

.recent-excerpt {
  margin: 0;
  color: var(--va-c-text-2);
  font-size: 0.85rem;
  line-height: 1.65;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.recent-card.is-featured .recent-excerpt {
  -webkit-line-clamp: 3;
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
  .sheen-surface::after,
  .warp-btn,
  .stat-pill,
  .section-more,
  .quick-card,
  .quick-icon-wrap,
  .quick-arrow,
  .home-series-card,
  .home-series-arrow,
  .recent-card {
    transition: none;
    transform: none;
  }
}
</style>
