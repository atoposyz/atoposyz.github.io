<script setup lang="ts">
import { onMounted, ref } from 'vue'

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
const publishedAt = new Intl.DateTimeFormat('zh-CN', {
  dateStyle: 'long',
  timeStyle: 'short',
  timeZone: 'Asia/Shanghai',
})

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
  <section class="moments" aria-label="说说时间线" :aria-busy="loading">
    <header class="moments-header">
      <p>日常感想与随手拍</p>
      <a :href="adminUrl" class="moments-action">
        <span class="i-ri-edit-line" aria-hidden="true" />
        写说说
      </a>
    </header>

    <ol v-if="moments.length" class="moments-list">
      <li v-for="moment in moments" :key="moment.id" class="moment" :class="{ pinned: moment.pinned }">
        <div class="moment-meta">
          <time :datetime="moment.publishedAt">{{ publishedAt.format(new Date(moment.publishedAt)) }}</time>
          <span v-if="moment.pinned" class="moment-pin">
            <span class="i-ri-pushpin-2-line" aria-hidden="true" />
            置顶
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
            :aria-label="image.alt ? `查看原图：${image.alt}` : `查看第 ${index + 1} 张原图`"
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
      <p>说说暂时加载失败。</p>
      <button type="button" class="moments-action" @click="loadMoments">
        重试
      </button>
    </div>
    <p v-else-if="!loaded" class="moments-status" role="status">
      正在加载说说…
    </p>
    <p v-else-if="!moments.length" class="moments-status" role="status">
      目前还没有说说。
    </p>
    <div v-else-if="nextCursor" class="moments-status">
      <button type="button" class="moments-action" :disabled="loading" @click="loadMoments">
        {{ loading ? '正在加载…' : '加载更多' }}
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
  padding-block-end: 1.25rem;
}

.moments-header p,
.moments-status {
  margin: 0;
  color: var(--va-c-text-2);
}

.moments-action {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  padding: 0.45rem 0.8rem;
  border: 1px solid var(--va-c-divider);
  border-radius: 0.7rem;
  background: var(--va-c-bg);
  color: var(--va-c-text);
  font-size: 0.875rem;
  font-weight: 600;
  text-decoration: none;
}

.moments-action:hover:not(:disabled),
.moments-action:focus-visible {
  border-color: var(--va-c-primary);
}

.moments-action:disabled {
  opacity: 0.65;
}

.moments-list {
  display: grid;
  gap: 1rem;
  margin: 0 0 0 0.35rem;
  padding: 0 0 0 1.1rem;
  border-inline-start: 1px solid var(--va-c-divider);
  list-style: none;
}

.moment {
  position: relative;
  margin: 0;
  padding: clamp(0.85rem, 3vw, 1.35rem);
  border: 1px solid var(--va-c-divider);
  border-radius: 0.875rem;
  background: var(--va-c-bg-alt);
}

.moment::before {
  position: absolute;
  inset-block-start: 1.35rem;
  inset-inline-start: -1.36rem;
  inline-size: 0.45rem;
  block-size: 0.45rem;
  border: 1px solid var(--va-c-primary);
  border-radius: 50%;
  background: var(--va-c-bg);
  content: '';
}

.moment.pinned::before {
  background: var(--va-c-primary);
}

.moment-meta {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.4rem 0.8rem;
  color: var(--va-c-text-2);
  font-size: 0.8125rem;
}

.moment-pin {
  display: inline-flex;
  align-items: center;
  gap: 0.2rem;
  color: var(--va-c-text);
  font-weight: 600;
}

.moment-text {
  margin: 0.6rem 0 0;
  overflow-wrap: anywhere;
  line-height: 1.75;
  white-space: pre-wrap;
}

.moment-images {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 0.5rem;
  margin-block-start: 0.8rem;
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
  border-radius: 0.5rem;
}

.moment-images img {
  display: block;
  inline-size: 100%;
  block-size: auto;
  margin: 0;
  aspect-ratio: 4 / 3;
  object-fit: cover;
}

.moments-status {
  padding-block: 1rem 0.5rem;
  text-align: center;
}

.moments-status p {
  margin: 0 0 0.5rem;
}
</style>
