<script setup lang="ts">
import { useCollections } from 'valaxy'

const { collections } = useCollections()
</script>

<template>
  <div class="series-grid">
    <RouterLink
      v-for="collection in collections"
      :key="collection.key"
      :to="`/collections/${collection.key}/`"
      class="series-card"
    >
      <span class="series-icon i-ri-book-open-line" aria-hidden="true" />
      <div class="series-summary">
        <h2>{{ collection.title || collection.name || collection.key }}</h2>
        <p v-if="collection.description">{{ collection.description }}</p>
      </div>
      <div class="series-card-footer">
        <span>{{ collection.items?.length ?? 0 }} 篇</span>
        <span>查看目录 <span aria-hidden="true">→</span></span>
      </div>
    </RouterLink>
  </div>
</template>

<style scoped>
.series-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 20rem), 1fr));
  gap: 1rem;
}

.series-card {
  display: grid;
  gap: 1rem;
  max-inline-size: 34rem;
  min-inline-size: 0;
  padding: clamp(1rem, 3vw, 1.75rem);
  border: 1px solid var(--va-c-divider);
  border-radius: 1.125rem;
  background: linear-gradient(145deg, color-mix(in srgb, var(--va-c-primary) 10%, var(--va-c-bg-alt)), var(--va-c-bg-alt) 72%);
  color: var(--va-c-text);
  text-decoration: none;
  transition: border-color 160ms ease, box-shadow 160ms ease;
}

.series-card:hover,
.series-card:focus-visible {
  border-color: var(--va-c-primary);
  box-shadow: var(--deco-glow-pink);
}

.series-card:focus-visible {
  outline: 2px solid var(--va-c-primary);
  outline-offset: 3px;
}

.series-icon {
  inline-size: 1.6rem;
  block-size: 1.6rem;
}

.series-summary h2 {
  margin: 0;
  font-family: var(--va-font-serif);
  font-size: clamp(1.3rem, 3vw, 1.65rem);
  font-weight: 700;
  line-height: 1.4;
}

.series-summary p {
  margin: 0.375rem 0 0;
  color: var(--va-c-text-2);
  line-height: 1.65;
}

.series-card-footer {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  gap: 0.5rem 1rem;
  align-items: center;
  padding-block-start: 0.85rem;
  border-block-start: 1px solid var(--va-c-divider);
  font-size: 0.875rem;
  font-weight: 600;
}

@media (prefers-reduced-motion: reduce) {
  .series-card {
    transition: none;
  }
}
</style>
