<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useI18n } from 'vue-i18n'

const { t } = useI18n()
const anxiaryContainer = ref<HTMLElement | null>(null)

onMounted(() => {
  const container = anxiaryContainer.value
  if (!container || container.querySelector('script[src*="utteranc.es"]'))
    return

  const isDark = document.documentElement.classList.contains('dark')
  const utterScript = document.createElement('script')
  utterScript.src = 'https://utteranc.es/client.js'
  utterScript.async = true
  utterScript.crossOrigin = 'anonymous'
  utterScript.setAttribute('repo', 'atoposyz/anxiety_diary')
  utterScript.setAttribute('issue-term', 'title')
  utterScript.setAttribute('theme', isDark ? 'github-dark' : 'github-light')

  container.appendChild(utterScript)
})
</script>

<template>
  <YunLayoutWrapper outline-nav>
    <YunLayoutLeft />
    <RouterView v-slot="{ Component }">
      <component :is="Component">
        <template #main-header>
          <YunPageHeader
            title="Anxiary"
            icon="i-ri-chat-3-line"
          />
        </template>
        <template #main-content>
          <section class="anxiary-card">
            <p class="anxiary-intro">
              {{ t('anxiary.intro') }}
            </p>
            <div ref="anxiaryContainer" class="anxiary" />
          </section>
        </template>
      </component>
    </RouterView>
    <YunLayoutRight :floating-trigger="false" />
  </YunLayoutWrapper>
</template>

<style scoped>
.anxiary-card {
  max-width: 48rem;
  margin: 0 auto;
  padding: 1.5rem;
  border-radius: 16px;
  border: 1px solid var(--yun-surface-line, var(--va-c-divider));
  background: var(--deco-surface-glass);
  backdrop-filter: blur(12px);
  box-shadow:
    inset 0 1px 0 var(--deco-rim-light),
    var(--yun-card-shadow);
}

.anxiary-intro {
  margin: 0 0 1.25rem;
  padding: 0.875rem 1rem;
  border-left: 3px solid var(--va-c-primary);
  border-radius: 0 10px 10px 0;
  background: linear-gradient(90deg, rgba(var(--va-c-primary-rgb), 0.1), rgba(var(--va-c-primary-rgb), 0.02));
  color: var(--va-c-text-2);
  line-height: 1.75;
}

.anxiary {
  width: 100%;
  min-height: 120px;
}
</style>
