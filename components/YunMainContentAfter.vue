<script setup lang="ts">
import { useFrontmatter, useFullUrl, useSiteConfig } from 'valaxy'
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'

const siteConfig = useSiteConfig()
const frontmatter = useFrontmatter<{
  sponsor?: boolean
  copyright?: boolean
  aiDisclosure?: {
    enabled?: boolean
    enable?: boolean
    details?: string
  }
}>()
const url = useFullUrl()
const { locale } = useI18n()

const showSponsor = computed(() => {
  if (typeof frontmatter.value.sponsor === 'boolean')
    return frontmatter.value.sponsor

  return siteConfig.value.sponsor.enable
})

const showCopyright = computed(() =>
  Boolean(
    frontmatter.value.copyright
    || (frontmatter.value.copyright !== false && siteConfig.value.license.enabled),
  ),
)

const disclosureTitle = computed(() =>
  locale.value === 'en' ? 'AI Disclosure' : 'AI 生成披露',
)

const disclosureText = computed(() => {
  const disclosure = frontmatter.value.aiDisclosure
  if (disclosure?.enabled !== true && disclosure?.enable !== true)
    return ''

  const details = typeof disclosure.details === 'string' ? disclosure.details.trim() : ''
  if (details)
    return details

  return locale.value === 'en'
    ? 'AI was used during the creation of this post.'
    : '本文创作过程中使用了 AI。'
})
</script>

<template>
  <YunSponsor v-if="showSponsor" m="t-6" />
  <div class="post-disclosures">
    <ValaxyCopyright v-if="showCopyright" :url="url" m="y-4" />
    <aside v-if="disclosureText" class="ai-disclosure" :aria-label="disclosureTitle">
      <p class="ai-disclosure-title">{{ disclosureTitle }}</p>
      <p class="ai-disclosure-details">{{ disclosureText }}</p>
    </aside>
  </div>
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
