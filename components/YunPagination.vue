<script lang="ts" setup>
import { usePagination } from 'valaxy'
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'

const { t } = useI18n()

const props = defineProps<{
  /**
   * Total Posts
   */
  total: number
  /**
   * Page Size
   */
  pageSize: number
}>()

const { curPage, totalPages, showPage, surLen, showPrev, showNext } = usePagination({
  total: props.total,
  pageSize: props.pageSize,
})

function getTo(i: number) {
  if (i <= 1)
    return '/posts/'
  return `/page/${i}`
}

const prevTo = computed(() => getTo(curPage.value - 1))
const nextTo = computed(() => getTo(curPage.value + 1))

defineExpose({
  curPage,
})
</script>

<template>
  <ClientOnly>
    <nav v-if="totalPages > 1" class="pagination" :aria-label="t('pagination.label')">
      <RouterLink v-if="showPrev" class="page-number" :to="prevTo" :aria-label="t('pagination.prev')">
        <div i-ri-arrow-left-s-line />
      </RouterLink>

      <template v-for="i in totalPages" :key="i">
        <RouterLink
          v-if="showPage(i)"
          class="page-number"
          :class="curPage === i && 'active'"
          :aria-current="curPage === i ? 'page' : undefined"
          :to="getTo(i)"
        >
          {{ i }}
        </RouterLink>
        <span v-else-if="i === curPage - surLen" class="space" aria-hidden="true">
          ...
        </span>
        <span v-else-if="i === curPage + surLen" class="space" aria-hidden="true">
          ...
        </span>
      </template>

      <RouterLink v-if="showNext" class="page-number" :to="nextTo" :aria-label="t('pagination.next')">
        <div i-ri-arrow-right-s-line />
      </RouterLink>
    </nav>
  </ClientOnly>
</template>

<style lang="scss" scoped>
.pagination {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  align-items: center;
  gap: 0.25rem;
  width: fit-content;
  max-width: calc(100% - 1rem);
  margin: 1.5rem auto 0;
  padding: 0.3rem;
  border-radius: 999px;
  border: 1px solid var(--yun-surface-line, var(--va-c-divider));
  background: var(--deco-surface-glass, var(--va-c-bg-light));
  backdrop-filter: blur(12px);
  box-shadow: var(--yun-card-shadow);

  .page-number,
  .space {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-width: 2.2rem;
    min-height: 2.2rem;
    padding-inline: 0.55rem;
    border-radius: 999px;
    font-size: 0.875rem;
    font-weight: 500;
  }

  .page-number {
    color: var(--va-c-text);
    text-decoration: none;
    transition: background-color 180ms ease, color 180ms ease, transform 180ms ease;

    &:focus-visible {
      outline: 2px solid var(--yun-focus-color, var(--va-c-primary));
      outline-offset: 1px;
    }

    &:is(:hover, :focus-visible) {
      background-color: rgba(var(--va-c-primary-rgb), 0.12);
      color: var(--va-c-primary);
    }

    &.active {
      color: #fff;
      background: linear-gradient(135deg, var(--va-c-primary), var(--star-nebula, #818CF8));
      box-shadow: 0 3px 12px rgba(var(--va-c-primary-rgb), 0.3);
    }
  }

  .space {
    color: var(--va-c-text-2);
  }
}

@media (prefers-reduced-motion: reduce) {
  .pagination .page-number {
    transition: none;
    transform: none;
  }
}
</style>
