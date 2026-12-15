<script setup lang="ts">
import { resolveCollectionItemHref, useCollection } from 'valaxy'
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { RouterLink } from 'vue-router'

const { t } = useI18n()
const { collection } = useCollection()
const items = computed(() => {
  const current = collection.value
  const key = current?.key
  if (!key)
    return []

  return (current.items ?? []).flatMap((item) => {
    const { href, isExternal } = resolveCollectionItemHref(key, item)
    if (!href)
      return []

    return [{
      href,
      title: item.title || item.key || href,
      component: isExternal ? 'a' : RouterLink,
      linkProps: isExternal ? { href, target: '_blank', rel: 'noopener noreferrer' } : { to: href },
    }]
  })
})
const firstItem = computed(() => items.value[0])
</script>

<template>
  <section v-if="collection" class="series-contents" :aria-label="t('series.aria_label')">
    <div class="series-intro">
      <p v-if="collection.description">{{ collection.description }}</p>
      <div class="series-actions">
        <component v-if="firstItem" :is="firstItem.component" v-bind="firstItem.linkProps" class="series-start">
          {{ t('series.read_from_start') }} <span aria-hidden="true">→</span>
        </component>
        <RouterLink to="/collections/" class="series-all">{{ t('series.all_series') }}</RouterLink>
      </div>
    </div>

    <div v-if="items.length" class="series-reading-list">
      <h2>
        {{ t('series.toc_title') }}
        <span>{{ t('series.total_count', { n: items.length }) }}</span>
      </h2>
      <ol class="chapter-list" role="list">
        <li v-for="(item, index) in items" :key="item.href">
          <component :is="item.component" v-bind="item.linkProps" class="chapter-link">
            <span class="chapter-main">
              <span class="chapter-index">{{ String(index + 1).padStart(2, '0') }}</span>
              <span class="chapter-title">{{ item.title }}</span>
            </span>
            <span class="chapter-arrow" aria-hidden="true">→</span>
          </component>
        </li>
      </ol>
    </div>
  </section>
</template>

<style scoped>
.series-contents {
  display: grid;
  gap: clamp(1.25rem, 3vw, 2rem);
}

.series-intro {
  position: relative;
  overflow: hidden;
  padding: clamp(1.1rem, 3vw, 1.55rem);
  padding-inline-start: clamp(1.35rem, 3.2vw, 1.8rem);
  border: 1px solid var(--yun-surface-line, var(--va-c-divider));
  border-radius: 1.1rem;
  background:
    radial-gradient(320px circle at 0% 0%, rgba(var(--va-c-primary-rgb), 0.13), transparent 72%),
    var(--deco-surface-glass);
  backdrop-filter: blur(12px);
  box-shadow:
    inset 0 1px 0 var(--deco-rim-light),
    var(--yun-card-shadow);
}

.series-intro::before {
  content: '';
  position: absolute;
  inset-block: 0.9rem;
  inset-inline-start: 0.5rem;
  width: 3px;
  border-radius: 999px;
  background: linear-gradient(180deg, var(--va-c-primary), var(--star-nebula));
}

.series-intro p {
  margin: 0 0 1rem;
  color: var(--va-c-text-2);
  line-height: 1.7;
}

.series-actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.6rem 0.75rem;
}

.series-start,
.series-all {
  display: inline-flex;
  align-items: center;
  gap: 0.45rem;
  min-block-size: 2.55rem;
  padding: 0.48rem 1rem;
  border: 1px solid var(--yun-surface-line, var(--va-c-divider));
  border-radius: 999px;
  font-size: 0.9rem;
  font-weight: 600;
  text-decoration: none;
  transition: transform 180ms ease, border-color 180ms ease, box-shadow 180ms ease, background-color 180ms ease;
}

.series-start {
  border-color: transparent;
  background: linear-gradient(135deg, var(--va-c-primary), var(--star-nebula, #818CF8));
  color: #fff;
  box-shadow: 0 4px 14px rgba(var(--va-c-primary-rgb), 0.28);
}

.series-start:hover {
  transform: translateY(-1px);
  color: #fff;
  box-shadow: 0 6px 20px rgba(var(--va-c-primary-rgb), 0.35);
}

.series-all {
  background: var(--va-c-bg);
  color: var(--va-c-text);
}

.series-all:hover {
  border-color: var(--va-c-primary);
  color: var(--va-c-primary);
}

.series-reading-list h2 {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  justify-content: space-between;
  gap: 0.4rem;
  margin: 0 0 0.9rem;
  font-family: var(--va-font-serif);
  font-size: 1.25rem;
  font-weight: 700;
  line-height: 1.4;
}

.series-reading-list h2 span {
  padding: 0.14rem 0.6rem;
  border-radius: 999px;
  background: rgba(var(--va-c-primary-rgb), 0.1);
  color: var(--va-c-primary);
  font-family: var(--va-font-sans);
  font-size: 0.8rem;
  font-weight: 600;
}

.chapter-list {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 16rem), 1fr));
  gap: 0.65rem;
  margin: 0;
  padding: 0;
  list-style: none;
}

.chapter-list li {
  margin: 0;
  padding: 0;
}

.chapter-link {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.65rem;
  min-block-size: 3rem;
  padding: 0.65rem 0.85rem;
  border: 1px solid var(--yun-surface-line, var(--va-c-divider));
  border-radius: 0.85rem;
  background: var(--deco-surface-glass);
  backdrop-filter: blur(10px);
  color: var(--va-c-text);
  text-decoration: none;
  overflow-wrap: anywhere;
  transition: transform 180ms ease, border-color 180ms ease, background-color 180ms ease, box-shadow 180ms ease;
}

.chapter-main {
  display: flex;
  align-items: center;
  gap: 0.6rem;
  min-width: 0;
}

.chapter-index {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 1.8rem;
  height: 1.75rem;
  border-radius: 8px;
  background: rgba(var(--va-c-primary-rgb), 0.12);
  color: var(--va-c-primary);
  font-family: var(--va-font-mono);
  font-variant-numeric: tabular-nums;
  font-size: 0.76rem;
  font-weight: 700;
  flex-shrink: 0;
}

.chapter-title {
  font-size: 0.92rem;
  font-weight: 500;
  line-height: 1.45;
}

.chapter-arrow {
  color: var(--va-c-text-3);
  flex-shrink: 0;
  transition: transform 180ms ease, color 180ms ease;
}

.chapter-link:hover {
  transform: translateY(-2px);
  border-color: rgba(var(--va-c-primary-rgb), 0.5);
  background: var(--deco-surface-glass-hover);
  box-shadow: var(--yun-card-shadow);
}

.chapter-link:hover .chapter-arrow {
  color: var(--va-c-primary);
  transform: translateX(3px);
}

.series-contents a:focus-visible {
  outline: 2px solid var(--va-c-primary);
  outline-offset: 3px;
}

@media (prefers-reduced-motion: reduce) {
  .series-start,
  .series-all,
  .chapter-link,
  .chapter-arrow {
    transition: none;
    transform: none;
  }
}
</style>
