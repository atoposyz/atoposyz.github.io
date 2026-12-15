<script setup lang="ts">
import { useCollections } from 'valaxy'
import { useI18n } from 'vue-i18n'

const { t } = useI18n()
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
      <div class="series-spine" aria-hidden="true" />
      <div class="series-card-head">
        <span class="series-icon-wrap" aria-hidden="true">
          <span class="series-icon i-ri-book-open-line" />
        </span>
        <span class="series-count">{{ t('series.count', { n: collection.items?.length ?? 0 }) }}</span>
      </div>

      <div class="series-summary">
        <h2>{{ collection.title || collection.name || collection.key }}</h2>
        <p v-if="collection.description">{{ collection.description }}</p>
      </div>

      <div class="series-card-footer">
        <span class="series-cta">
          {{ t('series.start_reading') }}
          <span class="series-arrow" aria-hidden="true">→</span>
        </span>
      </div>
    </RouterLink>
  </div>
</template>

<style scoped>
.series-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 20rem), 1fr));
  gap: 1.15rem;
}

.series-card {
  position: relative;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  gap: 1rem;
  min-inline-size: 0;
  padding: clamp(1.15rem, 3vw, 1.65rem);
  padding-inline-start: clamp(1.4rem, 3.2vw, 1.85rem);
  border: 1px solid var(--yun-surface-line, var(--va-c-divider));
  border-radius: 1.15rem;
  background:
    radial-gradient(280px circle at 0% 0%, rgba(var(--va-c-primary-rgb), 0.12), transparent 70%),
    var(--deco-surface-glass);
  backdrop-filter: blur(12px);
  box-shadow:
    inset 0 1px 0 var(--deco-rim-light),
    var(--yun-card-shadow);
  color: var(--va-c-text);
  text-decoration: none;
  transition: transform 220ms cubic-bezier(0.22, 1, 0.36, 1), border-color 200ms ease, box-shadow 220ms ease;
}

.series-spine {
  position: absolute;
  inset-block: 1rem;
  inset-inline-start: 0.55rem;
  width: 3px;
  border-radius: 999px;
  background: linear-gradient(180deg, var(--va-c-primary), var(--star-nebula));
  opacity: 0.72;
  transition: opacity 200ms ease;
}

.series-card:hover .series-spine {
  opacity: 1;
}

.series-card:hover,
.series-card:focus-visible {
  transform: translateY(-3px);
  border-color: rgba(var(--va-c-primary-rgb), 0.52);
  box-shadow: var(--yun-card-hover-shadow);
}

.series-card:focus-visible {
  outline: 2px solid var(--va-c-primary);
  outline-offset: 3px;
}

.series-card-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
}

.series-icon-wrap {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 2.6rem;
  height: 2.6rem;
  border-radius: 12px;
  background: rgba(var(--va-c-primary-rgb), 0.13);
  color: var(--va-c-primary);
}

.series-icon {
  inline-size: 1.35rem;
  block-size: 1.35rem;
}

.series-count {
  padding: 0.2rem 0.65rem;
  border-radius: 999px;
  background: rgba(var(--va-c-primary-rgb), 0.1);
  color: var(--va-c-primary);
  font-size: 0.78rem;
  font-weight: 600;
}

.series-summary {
  flex: 1;
}

.series-summary h2 {
  margin: 0;
  font-family: var(--va-font-serif);
  font-size: clamp(1.25rem, 2.8vw, 1.5rem);
  font-weight: 700;
  line-height: 1.4;
}

.series-summary p {
  margin: 0.45rem 0 0;
  color: var(--va-c-text-2);
  font-size: 0.92rem;
  line-height: 1.7;
}

.series-card-footer {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  padding-block-start: 0.85rem;
  border-block-start: 1px solid var(--yun-surface-line, var(--va-c-divider));
  font-size: 0.875rem;
  font-weight: 600;
}

.series-cta {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  color: var(--va-c-primary);
}

.series-arrow {
  transition: transform 200ms ease;
}

.series-card:hover .series-arrow {
  transform: translateX(3px);
}

@media (prefers-reduced-motion: reduce) {
  .series-card,
  .series-arrow {
    transition: none;
    transform: none;
  }
}
</style>
