<script lang="ts" setup>
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useRoute } from 'vue-router'

const route = useRoute()
const progress = ref(0)
const visible = ref(false)

let rafId = 0

function updateScrollProgress() {
  rafId = 0
  const doc = document.documentElement
  const scrollTop = window.scrollY || doc.scrollTop || 0
  const scrollRange = doc.scrollHeight - window.innerHeight

  if (scrollRange <= 80 || scrollTop <= 24) {
    visible.value = false
    progress.value = scrollRange > 0 ? Math.min(1, Math.max(0, scrollTop / scrollRange)) : 0
    return
  }

  visible.value = true
  progress.value = Math.min(1, Math.max(0, scrollTop / scrollRange))
}

function onScroll() {
  if (rafId)
    return
  rafId = requestAnimationFrame(updateScrollProgress)
}

onMounted(() => {
  updateScrollProgress()
  window.addEventListener('scroll', onScroll, { passive: true })
  window.addEventListener('resize', onScroll, { passive: true })
})

onBeforeUnmount(() => {
  if (rafId)
    cancelAnimationFrame(rafId)
  window.removeEventListener('scroll', onScroll)
  window.removeEventListener('resize', onScroll)
})

watch(
  () => route.fullPath,
  () => {
    requestAnimationFrame(updateScrollProgress)
  },
)
</script>

<template>
  <ClientOnly>
    <div
      class="stellar-progress-track"
      :class="{ 'is-visible': visible }"
      aria-hidden="true"
    >
      <div
        class="stellar-progress-beam"
        :style="{ transform: `scaleX(${progress})` }"
      />
    </div>
  </ClientOnly>
</template>

<style scoped>
.stellar-progress-track {
  position: fixed;
  inset-block-start: 0;
  inset-inline: 0;
  z-index: 45;
  height: 2.5px;
  pointer-events: none;
  opacity: 0;
  transition: opacity 220ms ease;
}

.stellar-progress-track.is-visible {
  opacity: 1;
}

.stellar-progress-beam {
  width: 100%;
  height: 100%;
  transform-origin: left center;
  background: linear-gradient(90deg, #3B82F6 0%, #66CCFF 38%, #A78BFA 72%, #FBBF24 100%);
  box-shadow: 0 0 10px rgba(102, 204, 255, 0.55);
  will-change: transform;
}

@media (prefers-reduced-motion: reduce) {
  .stellar-progress-track {
    transition: none;
  }
}
</style>
