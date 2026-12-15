<script setup lang="ts">
import { useFrontmatter } from 'valaxy'
import { useYunCollection } from 'valaxy-theme-yun/composables/collection.ts'
import { useYunLocalMenu } from 'valaxy-theme-yun/composables/localMenu.ts'
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'

const { collection, currentIndex } = useYunCollection()
const { menuOpen, toggleMenu } = useYunLocalMenu()
const { t } = useI18n()

const frontmatter = useFrontmatter<{
  aiDisclosure?: {
    enabled?: boolean
    details?: string
  }
}>()

const disclosureText = computed(() => {
  const disclosure = frontmatter.value.aiDisclosure
  if (disclosure?.enabled !== true)
    return ''

  const details = typeof disclosure.details === 'string' ? disclosure.details.trim() : ''
  return details || '本文创作过程中使用了 AI。'
})
</script>

<template>
  <YunLayoutWrapper
    outline-nav
    author-notes
    :local-menu="!!collection"
    :local-menu-open="menuOpen"
    :local-menu-label="t('theme.collectionMenu')"
    local-menu-controls="yun-collection-menu"
    local-menu-kind="collection"
    @toggle-local-menu="toggleMenu"
  >
    <YunLayoutLeft />
    <YunCollectionMobile v-model:open="menuOpen" />

    <RouterView v-slot="{ Component }">
      <component :is="Component">
        <template #main-header-after>
          <YunMainHeaderAfter />
        </template>

        <template #main-content-after>
          <div class="post-disclosures">
            <YunMainContentAfter />
            <aside v-if="disclosureText" class="ai-disclosure" aria-label="AI 生成披露">
              <p class="ai-disclosure-title">AI 生成披露</p>
              <p class="ai-disclosure-details">{{ disclosureText }}</p>
            </aside>
          </div>
        </template>

        <template v-if="collection" #main-nav>
          <YunCollectionPrevNext :collection="collection" :current-index="currentIndex" />
        </template>

        <template #aside-custom>
          <slot name="aside-custom" />
        </template>
      </component>
    </RouterView>

    <YunLayoutRight :floating-trigger="false" />
  </YunLayoutWrapper>
</template>

<style scoped>
.ai-disclosure {
  position: relative;
  margin-block: 1rem;
  padding: 0.9rem 1.15rem;
  border: 1px solid var(--yun-surface-line, var(--va-c-divider));
  border-inline-start: 3px solid var(--va-c-primary);
  border-radius: var(--va-card-border-radius, 0.85rem);
  background-color: var(--deco-surface-glass);
  backdrop-filter: blur(12px);
  box-shadow: inset 0 1px 0 var(--deco-rim-light);
  color: var(--va-c-text-2);
  font-size: 0.9rem;
  line-height: 1.7;
}

.post-disclosures > :deep(.post-copyright:has(+ .ai-disclosure)) {
  margin-block-end: 0;
  border-end-start-radius: 0;
  border-end-end-radius: 0;
}

.post-disclosures > :deep(.post-copyright + .ai-disclosure) {
  margin-block-start: 0;
  border-block-start: 0;
  border-start-start-radius: 0;
  border-start-end-radius: 0;
}

.ai-disclosure-title {
  margin: 0;
  color: var(--va-c-text);
  font-weight: 600;
}

.ai-disclosure-details {
  margin: 0.375rem 0 0;
  overflow-wrap: anywhere;
  white-space: pre-line;
}
</style>
