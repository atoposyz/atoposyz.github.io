<script lang="ts" setup>
import { useThemeConfig } from 'valaxy-theme-yun/client'
import { onMounted, ref } from 'vue'
import { useI18n } from 'vue-i18n'

interface SayEntry {
  content: string
  author?: string
  from?: string
}

const { t } = useI18n()
const themeConfig = useThemeConfig()

const quotes = ref<SayEntry[]>([])
const currentIndex = ref(-1)
const sayContent = ref('')
const sayAuthor = ref('')
const sayFrom = ref('')
const spinning = ref(false)
const loading = ref(false)

function applyQuote(entry: SayEntry) {
  sayContent.value = entry.content
  sayAuthor.value = entry.author || ''
  sayFrom.value = entry.from || ''
}

function pickRandomQuote() {
  if (!quotes.value.length)
    return
  if (quotes.value.length === 1) {
    currentIndex.value = 0
    applyQuote(quotes.value[0])
    return
  }

  let next = Math.floor(Math.random() * quotes.value.length)
  if (next === currentIndex.value)
    next = (next + 1) % quotes.value.length
  currentIndex.value = next
  applyQuote(quotes.value[next])
}

async function fetchApiToSay() {
  const isHitokoto = Boolean(themeConfig.value.say?.hitokoto?.enable)
  const api = isHitokoto ? themeConfig.value.say?.hitokoto?.api : themeConfig.value.say?.api
  if (!api || loading.value)
    return

  loading.value = true
  try {
    const res = await fetch(api)
    if (!res.ok)
      throw new Error(`${api}, HTTP error, status = ${res.status}`)

    const data = await res.json()
    if (isHitokoto) {
      applyQuote({
        content: data.hitokoto || '',
        author: data.from_who || '',
        from: data.from || '',
      })
    }
    else if (Array.isArray(data)) {
      quotes.value = data
        .map((item): SayEntry | null => {
          if (typeof item === 'string')
            return { content: item }
          if (item && typeof item.content === 'string')
            return { content: item.content, author: item.author, from: item.from }
          return null
        })
        .filter((item): item is SayEntry => item !== null && Boolean(item.content))
      pickRandomQuote()
    }
  }
  catch (err) {
    console.error(err instanceof Error ? err.message : err)
  }
  finally {
    loading.value = false
  }
}

function handleNextQuote() {
  spinning.value = true
  setTimeout(() => {
    spinning.value = false
  }, 420)

  if (themeConfig.value.say?.hitokoto?.enable || !quotes.value.length) {
    void fetchApiToSay()
    return
  }
  pickRandomQuote()
}

onMounted(() => {
  void fetchApiToSay()
})
</script>

<template>
  <div class="say-wrap">
    <div class="say">
      <div class="say-body">
        <span class="say-star" aria-hidden="true">✦</span>
        <Transition name="say-fade" mode="out-in">
          <div :key="sayContent || 'empty'" class="say-copy">
            <span v-if="sayContent" class="say-content">{{ sayContent }}</span>
            <span v-if="sayAuthor || sayFrom" class="say-meta">
              <span v-if="sayAuthor" class="say-author">{{ sayAuthor }}</span>
              <span v-if="sayAuthor && sayFrom" class="say-sep" aria-hidden="true">·</span>
              <span v-if="sayFrom" class="say-from">{{ sayFrom }}</span>
            </span>
          </div>
        </Transition>
      </div>

      <button
        type="button"
        class="say-refresh"
        :class="{ 'is-spinning': spinning }"
        :aria-label="t('say.next')"
        :title="t('say.next')"
        :disabled="loading"
        @click="handleNextQuote"
      >
        <span class="i-ri-refresh-line" aria-hidden="true" />
      </button>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.say-wrap {
  width: 100%;
  padding: 0 1.25rem;
  margin-top: 0.5rem;
}

.say {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  max-width: 53.5rem;
  margin: 0 auto;
  padding: 0.85rem 1.1rem;
  border-radius: 16px;
  border: 1px solid var(--yun-surface-line, var(--yun-say-border-color));
  background: var(--deco-surface-glass);
  backdrop-filter: blur(12px);
  box-shadow:
    inset 0 1px 0 var(--deco-rim-light),
    var(--yun-card-shadow);
  font-family: var(--va-font-serif);
}

.say-body {
  display: flex;
  align-items: center;
  justify-content: center;
  flex: 1;
  min-width: 0;
  gap: 0.7rem;
  text-align: center;
}

.say-star {
  flex-shrink: 0;
  color: var(--star-amber);
  font-size: 0.9rem;
  opacity: 0.9;
}

.say-copy {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.3rem;
  min-width: 0;
}

.say-content {
  font-size: 0.96rem;
  font-weight: 500;
  line-height: 1.65;
  color: var(--va-c-text);
}

.say-meta {
  display: inline-flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: 0.35rem;
  padding: 0.1rem 0.65rem;
  border-radius: 999px;
  background: rgba(var(--va-c-primary-rgb), 0.08);
  color: var(--va-c-text-2);
  font-family: var(--va-font-sans);
  font-size: 0.78rem;
  font-weight: 500;
}

.say-sep {
  opacity: 0.55;
}

.say-refresh {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  width: 2rem;
  height: 2rem;
  border-radius: 999px;
  border: 1px solid var(--yun-surface-line);
  background: var(--va-c-bg);
  color: var(--va-c-text-2);
  cursor: pointer;
  transition: color 180ms ease, border-color 180ms ease, background-color 180ms ease, transform 180ms ease;
}

.say-refresh:hover {
  color: var(--va-c-primary);
  border-color: rgba(var(--va-c-primary-rgb), 0.45);
  background: rgba(var(--va-c-primary-rgb), 0.1);
}

.say-refresh:focus-visible {
  outline: 2px solid var(--va-c-primary);
  outline-offset: 2px;
}

.say-refresh.is-spinning > span {
  animation: say-spin 420ms cubic-bezier(0.22, 1, 0.36, 1);
}

@keyframes say-spin {
  from {
    transform: rotate(0deg);
  }

  to {
    transform: rotate(360deg);
  }
}

.say-fade-enter-active,
.say-fade-leave-active {
  transition: opacity 200ms ease, transform 200ms ease;
}

.say-fade-enter-from {
  opacity: 0;
  transform: translateY(4px);
}

.say-fade-leave-to {
  opacity: 0;
  transform: translateY(-4px);
}

@media (max-width: 640px) {
  .say {
    padding: 0.75rem 0.9rem;
  }

  .say-star {
    display: none;
  }

  .say-content {
    font-size: 0.9rem;
  }
}

@media (prefers-reduced-motion: reduce) {
  .say-refresh,
  .say-fade-enter-active,
  .say-fade-leave-active {
    transition: none;
  }

  .say-refresh.is-spinning > span {
    animation: none;
  }
}
</style>
