<route lang="yaml">
meta:
  layout: default
  title: 文章
  icon: i-ri-article-line
  nav: false
  comment: false
</route>

<script setup lang="ts">
import { usePostList } from 'valaxy'
import { computed, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'

const route = useRoute()
const router = useRouter()
const allPosts = usePostList()

const PAGE_SIZE = 10
const searchQuery = ref('')
const activeCategory = ref<string>('全部')

const visiblePosts = computed(() =>
  allPosts.value.filter(post => (import.meta.env.DEV ? true : !post.hide && !post.draft)),
)

function getPrimaryCategory(categories: string | string[] | undefined): string {
  if (!categories)
    return '未分类'
  if (typeof categories === 'string')
    return categories
  return categories[0] || '未分类'
}

function getCategoryList(categories: string | string[] | undefined): string[] {
  if (!categories)
    return []
  return typeof categories === 'string' ? [categories] : categories
}

function getTagList(tags: string | string[] | undefined): string[] {
  if (!tags)
    return []
  return typeof tags === 'string' ? [tags] : tags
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

function stripHtml(raw: string | undefined): string {
  if (!raw)
    return ''
  return raw.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim()
}

const categoryStats = computed(() => {
  const counts = new Map<string, number>()
  for (const post of visiblePosts.value) {
    const cat = getPrimaryCategory(post.categories)
    counts.set(cat, (counts.get(cat) || 0) + 1)
  }
  const sorted = [...counts.entries()].sort((a, b) => b[1] - a[1])
  return [['全部', visiblePosts.value.length] as const, ...sorted]
})

const filteredPosts = computed(() => {
  const q = searchQuery.value.trim().toLowerCase()
  return visiblePosts.value.filter((post) => {
    if (activeCategory.value !== '全部') {
      if (getPrimaryCategory(post.categories) !== activeCategory.value)
        return false
    }
    if (!q)
      return true
    const title = String(post.title || '').toLowerCase()
    const excerpt = stripHtml(post.excerpt).toLowerCase()
    const tags = getTagList(post.tags).join(' ').toLowerCase()
    const cats = getCategoryList(post.categories).join(' ').toLowerCase()
    return title.includes(q) || excerpt.includes(q) || tags.includes(q) || cats.includes(q)
  })
})

const totalPages = computed(() => Math.max(1, Math.ceil(filteredPosts.value.length / PAGE_SIZE)))

const curPage = computed(() => {
  const raw = Number(route.query.page || 1)
  if (!Number.isFinite(raw) || raw < 1)
    return 1
  return Math.min(Math.floor(raw), totalPages.value)
})

const displayedPosts = computed(() => {
  const start = (curPage.value - 1) * PAGE_SIZE
  return filteredPosts.value.slice(start, start + PAGE_SIZE)
})

function goToPage(page: number) {
  const target = Math.min(Math.max(1, page), totalPages.value)
  router.replace({
    query: {
      ...route.query,
      page: target === 1 ? undefined : String(target),
    },
  })
  if (typeof window !== 'undefined')
    window.scrollTo({ top: 0, behavior: 'smooth' })
}

watch([searchQuery, activeCategory], () => {
  if (route.query.page) {
    router.replace({ query: { ...route.query, page: undefined } })
  }
})
</script>

<template>
  <div class="posts-page">
    <YunPageHeader title="文章" icon="i-ri-article-line" />

    <p class="posts-subtitle">
      共收录 <strong>{{ visiblePosts.length }}</strong> 篇文章，记录技术探索、学习笔记与生活碎片。
    </p>

    <div class="posts-toolbar">
      <label class="posts-search">
        <span class="i-ri-search-line search-icon" aria-hidden="true" />
        <input
          v-model="searchQuery"
          type="search"
          placeholder="筛选标题、分类或标签…"
          aria-label="筛选文章"
        >
      </label>

      <div class="category-pills" role="tablist" aria-label="按分类筛选">
        <button
          v-for="[cat, count] in categoryStats"
          :key="cat"
          type="button"
          role="tab"
          class="category-pill"
          :class="{ active: activeCategory === cat }"
          :aria-selected="activeCategory === cat"
          @click="activeCategory = cat"
        >
          <span>{{ cat }}</span>
          <span class="pill-count">{{ count }}</span>
        </button>
      </div>
    </div>

    <div v-if="displayedPosts.length" class="posts-list">
      <article
        v-for="post in displayedPosts"
        :key="post.path"
        class="post-entry"
      >
        <RouterLink :to="post.path || '/'" class="post-entry-link">
          <div class="post-entry-meta">
            <time v-if="post.date" class="post-entry-date">
              <span class="i-ri-time-line" aria-hidden="true" />
              {{ formatDate(post.date) }}
            </time>
            <span v-if="getCategoryList(post.categories).length" class="post-entry-cat">
              <span class="i-ri-folder-line" aria-hidden="true" />
              {{ getCategoryList(post.categories).join(' / ') }}
            </span>
          </div>

          <h2 class="post-entry-title">
            {{ post.title || '无标题' }}
          </h2>

          <p v-if="stripHtml(post.excerpt)" class="post-entry-excerpt">
            {{ stripHtml(post.excerpt) }}
          </p>

          <div v-if="getTagList(post.tags).length" class="post-entry-tags">
            <span
              v-for="tag in getTagList(post.tags).slice(0, 5)"
              :key="tag"
              class="post-entry-tag"
            >
              # {{ tag }}
            </span>
          </div>
        </RouterLink>
      </article>
    </div>

    <div v-else class="posts-empty">
      <p>没有找到符合条件的文章。</p>
      <button
        type="button"
        class="reset-btn"
        @click="searchQuery = ''; activeCategory = '全部'"
      >
        重置筛选
      </button>
    </div>

    <nav v-if="totalPages > 1" class="posts-pagination" aria-label="文章分页">
      <button
        type="button"
        class="page-btn"
        :disabled="curPage <= 1"
        @click="goToPage(curPage - 1)"
      >
        上一页
      </button>
      <span class="page-indicator">
        第 {{ curPage }} / {{ totalPages }} 页
      </span>
      <button
        type="button"
        class="page-btn"
        :disabled="curPage >= totalPages"
        @click="goToPage(curPage + 1)"
      >
        下一页
      </button>
    </nav>
  </div>
</template>

<style scoped>
.posts-page {
  width: 100%;
  max-width: 52rem;
  margin: 0 auto;
  padding: 0.5rem 1.25rem 2.5rem;
}

.posts-subtitle {
  margin: 0.25rem 0 1.5rem;
  text-align: center;
  color: var(--va-c-text-2);
  font-size: 0.925rem;
}

.posts-subtitle strong {
  color: var(--va-c-primary);
}

.posts-toolbar {
  display: grid;
  gap: 0.9rem;
  margin-bottom: 1.5rem;
  padding: 1rem 1.15rem;
  border-radius: 16px;
  border: 1px solid var(--yun-surface-line, var(--va-c-divider));
  background: var(--deco-surface-glass);
  backdrop-filter: blur(10px);
}

.posts-search {
  display: flex;
  align-items: center;
  gap: 0.55rem;
  padding: 0.55rem 0.85rem;
  border-radius: 11px;
  border: 1px solid var(--yun-surface-line, var(--va-c-divider));
  background: var(--va-c-bg);
  transition: border-color 180ms ease, box-shadow 180ms ease;
}

.posts-search:focus-within {
  border-color: var(--va-c-primary);
  box-shadow: 0 0 0 3px rgba(var(--va-c-primary-rgb), 0.14);
}

.search-icon {
  color: var(--va-c-text-3);
  font-size: 1rem;
  flex-shrink: 0;
}

.posts-search input {
  width: 100%;
  border: 0;
  outline: 0;
  background: transparent;
  color: var(--va-c-text);
  font-size: 0.92rem;
}

.category-pills {
  display: flex;
  flex-wrap: wrap;
  gap: 0.45rem;
}

.category-pill {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  padding: 0.32rem 0.72rem;
  border-radius: 999px;
  border: 1px solid var(--yun-surface-line, var(--va-c-divider));
  background: var(--va-c-bg);
  color: var(--va-c-text-2);
  font-size: 0.82rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 180ms ease;
}

.category-pill:hover {
  border-color: rgba(var(--va-c-primary-rgb), 0.45);
  color: var(--va-c-primary);
}

.category-pill.active {
  border-color: var(--va-c-primary);
  background: linear-gradient(135deg, var(--va-c-primary), #C084FC);
  color: #fff;
}

.pill-count {
  font-size: 0.74rem;
  opacity: 0.82;
}

.posts-list {
  display: grid;
  gap: 0.95rem;
}

.post-entry {
  border-radius: 16px;
  border: 1px solid var(--yun-surface-line, var(--va-c-divider));
  background: var(--deco-surface-glass);
  box-shadow: var(--yun-card-shadow);
  transition: transform 220ms cubic-bezier(0.22, 1, 0.36, 1), border-color 220ms ease, box-shadow 220ms ease;
}

.post-entry:hover {
  transform: translateY(-2px);
  border-color: rgba(var(--va-c-primary-rgb), 0.42);
  box-shadow: var(--yun-card-hover-shadow);
}

.post-entry-link {
  display: block;
  padding: 1.2rem 1.35rem;
  color: inherit;
  text-decoration: none;
}

.post-entry-meta {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.5rem 1rem;
  margin-bottom: 0.45rem;
  color: var(--va-c-text-2);
  font-size: 0.8rem;
}

.post-entry-date,
.post-entry-cat {
  display: inline-flex;
  align-items: center;
  gap: 0.3rem;
}

.post-entry-cat {
  color: var(--va-c-primary);
  font-weight: 500;
}

.post-entry-title {
  margin: 0;
  font-family: var(--va-font-serif);
  font-size: 1.22rem;
  font-weight: 700;
  line-height: 1.45;
  color: var(--va-c-text);
  transition: color 180ms ease;
}

.post-entry:hover .post-entry-title {
  color: var(--va-c-primary);
}

.post-entry-excerpt {
  margin: 0.55rem 0 0;
  color: var(--va-c-text-2);
  font-size: 0.9rem;
  line-height: 1.7;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.post-entry-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 0.4rem;
  margin-top: 0.75rem;
}

.post-entry-tag {
  padding: 0.16rem 0.55rem;
  border-radius: 999px;
  background: rgba(var(--va-c-primary-rgb), 0.08);
  color: var(--va-c-text-2);
  font-size: 0.76rem;
}

.posts-empty {
  padding: 3rem 1rem;
  text-align: center;
  color: var(--va-c-text-2);
}

.reset-btn {
  margin-top: 0.75rem;
  padding: 0.45rem 1rem;
  border-radius: 999px;
  border: 1px solid var(--va-c-primary);
  background: transparent;
  color: var(--va-c-primary);
  font-size: 0.88rem;
  cursor: pointer;
}

.reset-btn:hover {
  background: var(--va-c-primary);
  color: #fff;
}

.posts-pagination {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.9rem;
  margin-top: 1.75rem;
}

.page-btn {
  padding: 0.45rem 1rem;
  border-radius: 999px;
  border: 1px solid var(--yun-surface-line, var(--va-c-divider));
  background: var(--deco-surface-glass);
  color: var(--va-c-text);
  font-size: 0.875rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 180ms ease;
}

.page-btn:hover:not(:disabled) {
  border-color: var(--va-c-primary);
  color: var(--va-c-primary);
}

.page-btn:disabled {
  opacity: 0.42;
  cursor: not-allowed;
}

.page-indicator {
  color: var(--va-c-text-2);
  font-size: 0.86rem;
}
</style>
