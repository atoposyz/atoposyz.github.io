<script setup lang="ts">
import { resolveCollectionItemHref, useCollection } from 'valaxy'
import { computed } from 'vue'
import { RouterLink } from 'vue-router'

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
  <section v-if="collection" class="series-contents" aria-label="系列阅读目录">
    <div class="series-intro">
      <p v-if="collection.description">{{ collection.description }}</p>
      <div class="series-actions">
        <component v-if="firstItem" :is="firstItem.component" v-bind="firstItem.linkProps" class="series-start">
          从头阅读 <span aria-hidden="true">→</span>
        </component>
        <RouterLink to="/collections/" class="series-all">全部系列</RouterLink>
      </div>
    </div>

    <div v-if="items.length" class="series-reading-list">
      <h2>阅读目录 <span>{{ items.length }} 篇</span></h2>
      <ol class="chapter-list" role="list">
        <li v-for="item in items" :key="item.href">
          <component :is="item.component" v-bind="item.linkProps" class="chapter-link">
            <span>{{ item.title }}</span>
            <span aria-hidden="true">→</span>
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
  padding: clamp(1rem, 3vw, 1.5rem);
  border: 1px solid var(--va-c-divider);
  border-radius: 1rem;
  background: linear-gradient(135deg, color-mix(in srgb, var(--va-c-primary) 11%, var(--va-c-bg-alt)), var(--va-c-bg-alt) 78%);
}

.series-intro p {
  margin: 0 0 0.875rem;
  color: var(--va-c-text-2);
  line-height: 1.65;
}

.series-actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.5rem 0.75rem;
}

.series-start,
.series-all {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  min-block-size: 2.75rem;
  padding: 0.5rem 0.85rem;
  border: 1px solid transparent;
  border-radius: 0.65rem;
  color: var(--va-c-text);
  font-weight: 600;
  text-decoration: none;
}

.series-start {
  border-color: color-mix(in srgb, var(--va-c-primary) 38%, var(--va-c-divider));
  background: color-mix(in srgb, var(--va-c-primary) 20%, var(--va-c-bg-alt));
}

.series-reading-list h2 {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  justify-content: space-between;
  gap: 0.4rem;
  margin: 0 0 0.8rem;
  font-family: var(--va-font-serif);
  font-size: 1.25rem;
  font-weight: 700;
  line-height: 1.4;
}

.series-reading-list h2 span {
  color: var(--va-c-text-2);
  font-family: var(--va-font-sans);
  font-size: 0.875rem;
  font-weight: 500;
}

.chapter-list {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 14rem), 1fr));
  gap: 0.5rem;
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
  gap: 0.625rem;
  min-block-size: 2.85rem;
  padding: 0.55rem 0.75rem;
  border: 1px solid var(--va-c-divider);
  border-radius: 0.65rem;
  background: var(--va-c-bg-alt);
  color: var(--va-c-text);
  text-decoration: none;
  overflow-wrap: anywhere;
}

.series-start:hover,
.series-all:hover,
.chapter-link:hover {
  border-color: var(--va-c-primary);
  background: color-mix(in srgb, var(--va-c-primary) 12%, var(--va-c-bg-alt));
}

.series-contents a:focus-visible {
  outline: 2px solid var(--va-c-primary);
  outline-offset: 3px;
}
</style>
