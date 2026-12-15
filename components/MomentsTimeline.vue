<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useI18n } from 'vue-i18n'

const { t, locale } = useI18n()

interface MomentImage {
  id: string
  url: string
  alt: string
  width: number
  height: number
}

interface Moment {
  id: string
  text: string
  images: MomentImage[]
  pinned: boolean
  publishedAt: string
}

interface MomentsPage {
  items: Moment[]
  nextCursor: string | null
}

const backendOrigin = 'https://39-96-117-121.sslip.io'
const adminUrl = new URL('/admin/moments/', backendOrigin).href
const publishedAt = computed(() => new Intl.DateTimeFormat(locale.value === 'en' ? 'en-US' : 'zh-CN', {
  dateStyle: 'long',
  timeStyle: 'short',
  timeZone: 'Asia/Shanghai',
}))

const moments = ref<Moment[]>([])
const nextCursor = ref<string | null>(null)
const loading = ref(false)
const loaded = ref(false)
const failed = ref(false)

async function loadMoments() {
  if (loading.value)
    return

  loading.value = true
  failed.value = false
  const url = new URL('/api/v1/moments', backendOrigin)
  url.searchParams.set('limit', '10')
  if (nextCursor.value)
    url.searchParams.set('cursor', nextCursor.value)

  try {
    const response = await fetch(url, {
      credentials: 'omit',
      signal: AbortSignal.timeout(12_000),
    })
    if (!response.ok)
      throw new Error(`Moments request failed with HTTP ${response.status}`)

    const page: MomentsPage = await response.json()
    const existing = new Set(moments.value.map(moment => moment.id))
    moments.value.push(...page.items.filter(moment => !existing.has(moment.id)))
    nextCursor.value = page.nextCursor
    loaded.value = true
  }
  catch {
    failed.value = true
  }
  finally {
    loading.value = false
  }
}

onMounted(loadMoments)
</script>

<template>
  <section class="moments" :aria-label="t('moments.aria_label')" :aria-busy="loading">
    <header class="moments-header">
      <div class="moments-intro">
        <p class="moments-desc">{{ t('moments.subtitle') }}</p>
        <span v-if="moments.length" class="moments-count">{{ t('moments.loaded_count', { n: moments.length }) }}</span>
      </div>
      <a :href="adminUrl" target="_blank" rel="noopener noreferrer" class="moments-action primary">
        <span class="i-ri-edit-line" aria-hidden="true" />
        {{ t('moments.write') }}
      </a>
    </header>

    <ol v-if="moments.length" class="moments-list">
      <li v-for="moment in moments" :key="moment.id" class="moment" :class="{ pinned: moment.pinned }">
        <div class="moment-meta">
          <time :datetime="moment.publishedAt">
            <span class="i-ri-time-line" aria-hidden="true" />
            {{ publishedAt.format(new Date(moment.publishedAt)) }}
          </time>
          <span v-if="moment.pinned" class="moment-pin">
            <span class="i-ri-pushpin-2-line" aria-hidden="true" />
            {{ t('moments.pinned') }}
          </span>
        </div>
        <p v-if="moment.text" class="moment-text">{{ moment.text }}</p>
        <div
          v-if="moment.images.length"
          class="moment-images"
          :data-image-count="Math.min(3, moment.images.length)"
        >
          <a
            v-for="(image, index) in moment.images"
            :key="image.id"
            :href="image.url"
            :aria-label="image.alt ? t('moments.view_image', { alt: image.alt }) : t('moments.view_image_index', { n: index + 1 })"
            target="_blank"
            rel="noopener noreferrer"
          >
            <img
              :src="image.url"
              :alt="image.alt"
              :width="image.width"
              :height="image.height"
              loading="lazy"
              decoding="async"
            >
          </a>
        </div>
      </li>
    </ol>

    <div v-if="failed" class="moments-status" role="status">
      <p>{{ t('moments.failed') }}</p>
      <button type="button" class="moments-action" @click="loadMoments">
        {{ t('moments.retry') }}
      </button>
    </div>
    <div v-else-if="!loaded" class="moments-skeleton" role="status" :aria-label="t('moments.loading_aria')">
      <div v-for="n in 3" :key="n" class="skeleton-card">
        <div class="skeleton-line short" />
        <div class="skeleton-line long" />
        <div class="skeleton-line medium" />
      </div>
    </div>
    <p v-else-if="!moments.length" class="moments-status" role="status">
      {{ t('moments.empty') }}
    </p>
    <div v-else-if="nextCursor" class="moments-status">
      <button type="button" class="moments-action" :disabled="loading" @click="loadMoments">
        {{ loading ? t('moments.loading') : t('moments.load_more') }}
      </button>
    </div>
  </section>
</template>

<style scoped>
.moments {
  max-inline-size: 46rem;
  margin-inline: auto;
}

.moments-header {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  margin-block-end: 1.25rem;
  padding: 0.9rem 1.1rem;
  border-radius: 1rem;
  border: 1px solid var(--yun-surface-line, var(--va-c-divider));
  background: var(--deco-surface-glass);
  backdrop-filter: blur(12px);
  box-shadow:
    inset 0 1px 0 var(--deco-rim-light),
    var(--yun-card-shadow);
}

.moments-intro {
  display: flex;
  align-items: center;
  gap: 0.65rem;
  flex-wrap: wrap;
}

.moments-desc {
  margin: 0;
  color: var(--va-c-text-2);
  font-size: 0.92rem;
}

.moments-count {
  padding: 0.14rem 0.55rem;
  border-radius: 999px;
  background: rgba(var(--va-c-primary-rgb), 0.11);
  color: var(--va-c-primary);
  font-size: 0.76rem;
  font-weight: 600;
}

.moments-action {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  padding: 0.45rem 0.9rem;
  border: 1px solid var(--yun-surface-line, var(--va-c-divider));
  border-radius: 999px;
  background: var(--va-c-bg);
  color: var(--va-c-text);
  font-size: 0.85rem;
  font-weight: 600;
  text-decoration: none;
  cursor: pointer;
  transition: transform 180ms ease, border-color 180ms ease, box-shadow 180ms ease;
}

.moments-action.primary {
  border-color: transparent;
  background: linear-gradient(135deg, var(--va-c-primary), var(--star-nebula, #818CF8));
  color: #fff;
  box-shadow: 0 4px 14px rgba(var(--va-c-primary-rgb), 0.28);
}

.moments-action.primary:hover {
  transform: translateY(-1px);
  color: #fff;
  box-shadow: 0 6px 20px rgba(var(--va-c-primary-rgb), 0.35);
}

.moments-action:hover:not(:disabled):not(.primary),
.moments-action:focus-visible {
  border-color: var(--va-c-primary);
  color: var(--va-c-primary);
}

.moments-action:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.moments-list {
  position: relative;
  display: grid;
  gap: 1.05rem;
  margin: 0 0 0 0.45rem;
  padding: 0 0 0 1.25rem;
  list-style: none;
}

.moments-list::before {
  content: '';
  position: absolute;
  inset-block: 0.4rem;
  inset-inline-start: 0;
  width: 2px;
  border-radius: 999px;
  background: linear-gradient(
    180deg,
    rgba(var(--va-c-primary-rgb), 0.55) 0%,
    rgba(129, 140, 248, 0.38) 65%,
    rgba(var(--va-c-primary-rgb), 0.08) 100%
  );
}

.moment {
  position: relative;
  margin: 0;
  padding: clamp(0.95rem, 3vw, 1.35rem);
  border: 1px solid var(--yun-surface-line, var(--va-c-divider));
  border-radius: 1rem;
  background: var(--deco-surface-glass);
  backdrop-filter: blur(12px);
  box-shadow:
    inset 0 1px 0 var(--deco-rim-light),
    var(--yun-card-shadow);
  transition: transform 200ms ease, border-color 200ms ease, box-shadow 200ms ease;
}

.moment:hover {
  transform: translateY(-2px);
  border-color: rgba(var(--va-c-primary-rgb), 0.44);
  box-shadow: var(--yun-card-hover-shadow);
}

.moment::before {
  position: absolute;
  inset-block-start: 1.35rem;
  inset-inline-start: -1.62rem;
  inline-size: 0.6rem;
  block-size: 0.6rem;
  border: 2px solid var(--va-c-primary);
  border-radius: 50%;
  background: var(--va-c-bg);
  box-shadow:
    0 0 0 3px rgba(var(--va-c-primary-rgb), 0.16),
    0 0 10px rgba(var(--va-c-primary-rgb), 0.45);
  content: '';
}

.moment.pinned {
  border-color: rgba(var(--star-amber-rgb), 0.38);
  background:
    radial-gradient(280px circle at 100% 0%, rgba(var(--star-amber-rgb), 0.11), transparent 70%),
    var(--deco-surface-glass);
}

.moment.pinned::before {
  border-color: var(--star-amber);
  background: var(--star-amber);
  box-shadow: 0 0 0 3px rgba(var(--star-amber-rgb), 0.2);
}

.moment-meta {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.4rem 0.8rem;
  color: var(--va-c-text-2);
  font-size: 0.8125rem;
}

.moment-meta time {
  display: inline-flex;
  align-items: center;
  gap: 0.3rem;
}

.moment-pin {
  display: inline-flex;
  align-items: center;
  gap: 0.22rem;
  padding: 0.12rem 0.55rem;
  border-radius: 999px;
  background: rgba(var(--star-amber-rgb), 0.14);
  color: var(--star-amber);
  font-size: 0.76rem;
  font-weight: 600;
}

.moment-text {
  margin: 0.65rem 0 0;
  overflow-wrap: anywhere;
  line-height: 1.8;
  white-space: pre-wrap;
}

.moment-images {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 0.55rem;
  margin-block-start: 0.85rem;
}

.moment-images[data-image-count='1'] {
  max-inline-size: 28rem;
  grid-template-columns: minmax(0, 1fr);
}

.moment-images[data-image-count='2'] {
  grid-template-columns: repeat(2, minmax(0, 1fr));
}

.moment-images a {
  display: block;
  overflow: hidden;
  border-radius: 0.65rem;
}

.moment-images img {
  display: block;
  inline-size: 100%;
  block-size: auto;
  margin: 0;
  aspect-ratio: 4 / 3;
  object-fit: cover;
  transition: transform 260ms ease;
}

.moment-images a:hover img {
  transform: scale(1.04);
}

.moments-status {
  margin: 0;
  padding-block: 1.25rem 0.5rem;
  color: var(--va-c-text-2);
  text-align: center;
}

.moments-status p {
  margin: 0 0 0.75rem;
}

.moments-skeleton {
  display: grid;
  gap: 0.9rem;
}

.skeleton-card {
  display: grid;
  gap: 0.65rem;
  padding: 1.15rem;
  border-radius: 1rem;
  border: 1px solid var(--yun-surface-line, var(--va-c-divider));
  background: var(--deco-surface-glass);
}

.skeleton-line {
  height: 0.85rem;
  border-radius: 999px;
  background: linear-gradient(
    90deg,
    rgba(var(--va-c-primary-rgb), 0.08) 25%,
    rgba(var(--va-c-primary-rgb), 0.16) 50%,
    rgba(var(--va-c-primary-rgb), 0.08) 75%
  );
  background-size: 200% 100%;
  animation: shimmer 1.5s infinite linear;
}

.skeleton-line.short {
  width: 35%;
}

.skeleton-line.medium {
  width: 68%;
}

.skeleton-line.long {
  width: 92%;
}

@keyframes shimmer {
  from {
    background-position: 200% 0;
  }
  to {
    background-position: -200% 0;
  }
}

@media (prefers-reduced-motion: reduce) {
  .moments-action,
  .moment,
  .moment-images img {
    transition: none;
    transform: none;
  }

  .skeleton-line {
    animation: none;
  }
}
</style>
