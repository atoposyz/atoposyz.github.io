<script lang="ts" setup>
import { useAppStore } from 'valaxy'
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'

const appStore = useAppStore()
const canvasRef = ref<HTMLCanvasElement | null>(null)

interface Star {
  x: number
  y: number
  vx: number
  vy: number
  radius: number
  baseAlpha: number
  phase: number
  speed: number
  colorIndex: number
}

const DARK_SPECTRUM = [
  '102, 204, 255', // O/B Tianyi Cyan
  '56, 189, 248',  // B Stellar Blue
  '224, 242, 254', // A White-Blue
  '196, 181, 253', // Nebula Violet
  '251, 191, 36',  // G/K Amber Starlight
]

const LIGHT_SPECTRUM = [
  '37, 99, 235',   // Stellar Indigo
  '14, 165, 233',  // Azure
  '99, 102, 241',  // Indigo
  '124, 58, 237',  // Nebula Violet
  '217, 119, 6',   // Amber Ink
]

let rafId = 0
let cleanupListeners: (() => void) | undefined

onMounted(() => {
  const canvas = canvasRef.value
  if (!canvas)
    return

  const ctx = canvas.getContext('2d')
  if (!ctx)
    return

  const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
  const finePointerQuery = window.matchMedia('(hover: hover) and (pointer: fine)')

  let width = 0
  let height = 0
  let dpr = 1
  let stars: Star[] = []
  let pointerX = -9999
  let pointerY = -9999
  let pointerActive = false
  let disposed = false

  function buildStars() {
    const area = width * height
    const isNarrow = width < 768
    const targetCount = Math.max(55, Math.min(isNarrow ? 65 : 115, Math.round(area / 14000)))
    stars = Array.from({ length: targetCount }, (_, i) => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.16,
      vy: (Math.random() - 0.5) * 0.16,
      radius: 1.0 + Math.random() * 1.4,
      baseAlpha: 0.45 + Math.random() * 0.5,
      phase: Math.random() * Math.PI * 2,
      speed: 0.008 + Math.random() * 0.016,
      // Weight toward blue/cyan/white main sequence, with rare amber/violet stars
      colorIndex: i % 11 === 0 ? 4 : i % 5 === 0 ? 3 : i % 3,
    }))
  }

  function resize() {
    if (!canvas || disposed)
      return
    const nextWidth = window.innerWidth
    const nextHeight = window.innerHeight
    const nextDpr = Math.min(window.devicePixelRatio || 1, 2)
    if (nextWidth === width && nextHeight === height && nextDpr === dpr && stars.length > 0)
      return

    width = nextWidth
    height = nextHeight
    dpr = nextDpr
    canvas.width = Math.max(1, Math.floor(width * dpr))
    canvas.height = Math.max(1, Math.floor(height * dpr))
    canvas.style.width = `${width}px`
    canvas.style.height = `${height}px`
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    buildStars()
    // Always draw at least one crisp frame immediately (even if tab is hidden or reduced-motion)
    drawFrame(performance.now(), false)
  }

  function drawFrame(time: number, animate: boolean) {
    if (!ctx || disposed || width <= 0 || height <= 0)
      return

    const isDark = appStore.isDark
    const palette = isDark ? DARK_SPECTRUM : LIGHT_SPECTRUM
    const linkMaxDist = width < 768 ? 130 : 165
    const linkMaxDistSq = linkMaxDist * linkMaxDist
    const pointerRadius = 190
    const pointerRadiusSq = pointerRadius * pointerRadius

    ctx.clearRect(0, 0, width, height)

    // Update & draw stars
    for (let i = 0; i < stars.length; i++) {
      const s = stars[i]
      if (animate) {
        s.x += s.vx
        s.y += s.vy
        if (s.x < -12)
          s.x = width + 12
        else if (s.x > width + 12)
          s.x = -12
        if (s.y < -12)
          s.y = height + 12
        else if (s.y > height + 12)
          s.y = -12
      }

      const twinkle = animate ? 0.72 + 0.28 * Math.sin(time * s.speed * 0.06 + s.phase) : 0.9
      const alpha = s.baseAlpha * twinkle * (isDark ? 0.95 : 0.68)
      const rgb = palette[s.colorIndex]

      if (s.radius > 1.55) {
        ctx.beginPath()
        ctx.arc(s.x, s.y, s.radius * 3.2, 0, Math.PI * 2)
        ctx.fillStyle = `rgba(${rgb}, ${alpha * (isDark ? 0.22 : 0.14)})`
        ctx.fill()
      }

      ctx.beginPath()
      ctx.arc(s.x, s.y, s.radius, 0, Math.PI * 2)
      ctx.fillStyle = `rgba(${rgb}, ${alpha})`
      ctx.fill()
    }

    // Topological constellation links between nearby stars
    ctx.lineWidth = isDark ? 0.85 : 0.8
    for (let i = 0; i < stars.length; i++) {
      const a = stars[i]
      for (let j = i + 1; j < stars.length; j++) {
        const b = stars[j]
        const dx = a.x - b.x
        const dy = a.y - b.y
        const distSq = dx * dx + dy * dy
        if (distSq < linkMaxDistSq) {
          const factor = 1 - Math.sqrt(distSq) / linkMaxDist
          const edgeAlpha = factor * (isDark ? 0.28 : 0.18)
          const edgeColor = isDark ? '102, 204, 255' : '37, 99, 235'
          ctx.beginPath()
          ctx.moveTo(a.x, a.y)
          ctx.lineTo(b.x, b.y)
          ctx.strokeStyle = `rgba(${edgeColor}, ${edgeAlpha})`
          ctx.stroke()
        }
      }
    }

    // Fine-pointer interactive constellation & soft shimmer
    if (pointerActive && finePointerQuery.matches) {
      const grad = ctx.createRadialGradient(pointerX, pointerY, 0, pointerX, pointerY, pointerRadius)
      if (isDark) {
        grad.addColorStop(0, 'rgba(102, 204, 255, 0.1)')
        grad.addColorStop(0.55, 'rgba(129, 140, 248, 0.045)')
        grad.addColorStop(1, 'rgba(102, 204, 255, 0)')
      }
      else {
        grad.addColorStop(0, 'rgba(37, 99, 235, 0.075)')
        grad.addColorStop(0.55, 'rgba(124, 58, 237, 0.035)')
        grad.addColorStop(1, 'rgba(37, 99, 235, 0)')
      }
      ctx.fillStyle = grad
      ctx.beginPath()
      ctx.arc(pointerX, pointerY, pointerRadius, 0, Math.PI * 2)
      ctx.fill()

      ctx.lineWidth = 1
      for (let i = 0; i < stars.length; i++) {
        const s = stars[i]
        const dx = s.x - pointerX
        const dy = s.y - pointerY
        const distSq = dx * dx + dy * dy
        if (distSq < pointerRadiusSq) {
          const factor = 1 - Math.sqrt(distSq) / pointerRadius
          const linkAlpha = factor * (isDark ? 0.48 : 0.32)
          const edgeColor = isDark ? '102, 204, 255' : '37, 99, 235'
          ctx.beginPath()
          ctx.moveTo(pointerX, pointerY)
          ctx.lineTo(s.x, s.y)
          ctx.strokeStyle = `rgba(${edgeColor}, ${linkAlpha})`
          ctx.stroke()
        }
      }
    }
  }

  function loop(time: number) {
    if (disposed || document.hidden || motionQuery.matches) {
      rafId = 0
      return
    }
    drawFrame(time, true)
    rafId = requestAnimationFrame(loop)
  }

  function startLoop() {
    if (disposed)
      return
    if (motionQuery.matches) {
      drawFrame(performance.now(), false)
      return
    }
    if (!rafId && !document.hidden)
      rafId = requestAnimationFrame(loop)
  }

  function stopLoop() {
    if (rafId) {
      cancelAnimationFrame(rafId)
      rafId = 0
    }
  }

  function onPointerMove(e: PointerEvent) {
    if (e.pointerType !== 'mouse')
      return
    pointerX = e.clientX
    pointerY = e.clientY
    pointerActive = true
  }

  function onPointerLeave() {
    pointerActive = false
  }

  function onVisibilityChange() {
    if (document.hidden)
      stopLoop()
    else
      startLoop()
  }

  function onMotionChange() {
    stopLoop()
    startLoop()
  }

  resize()
  startLoop()

  window.addEventListener('resize', resize, { passive: true })
  window.addEventListener('pointermove', onPointerMove, { passive: true })
  document.addEventListener('pointerleave', onPointerLeave, { passive: true })
  document.addEventListener('visibilitychange', onVisibilityChange)
  motionQuery.addEventListener('change', onMotionChange)

  const stopThemeWatch = watch(
    () => appStore.isDark,
    () => {
      drawFrame(performance.now(), false)
    },
  )

  cleanupListeners = () => {
    disposed = true
    stopLoop()
    stopThemeWatch()
    window.removeEventListener('resize', resize)
    window.removeEventListener('pointermove', onPointerMove)
    document.removeEventListener('pointerleave', onPointerLeave)
    document.removeEventListener('visibilitychange', onVisibilityChange)
    motionQuery.removeEventListener('change', onMotionChange)
  }
})

onBeforeUnmount(() => {
  cleanupListeners?.()
  cleanupListeners = undefined
})
</script>

<template>
  <div class="stellar-bg" aria-hidden="true">
    <!-- Layer 1: SSR-safe Atmospheric Nebula / Daylight Star Chart Wash -->
    <div class="stellar-wash" />

    <!-- Layer 2: Static Architectural Celestial Geodesic Chart SVG -->
    <svg
      class="stellar-chart-svg"
      viewBox="0 0 1440 900"
      preserveAspectRatio="xMidYMid slice"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <!-- Outer celestial meridian arcs -->
      <circle cx="1180" cy="140" r="420" stroke="currentColor" stroke-width="0.7" stroke-dasharray="4 8" opacity="0.45" />
      <circle cx="1180" cy="140" r="290" stroke="currentColor" stroke-width="0.6" opacity="0.32" />
      <circle cx="210" cy="760" r="360" stroke="currentColor" stroke-width="0.7" stroke-dasharray="3 9" opacity="0.4" />

      <!-- Tilted manifold orbital ellipses -->
      <ellipse
        cx="720"
        cy="450"
        rx="640"
        ry="210"
        transform="rotate(-16 720 450)"
        stroke="currentColor"
        stroke-width="0.6"
        opacity="0.24"
      />
      <ellipse
        cx="720"
        cy="450"
        rx="580"
        ry="170"
        transform="rotate(14 720 450)"
        stroke="currentColor"
        stroke-width="0.5"
        stroke-dasharray="2 10"
        opacity="0.22"
      />

      <!-- Edge coordinate crosshairs -->
      <g opacity="0.45" stroke="currentColor" stroke-width="0.8">
        <path d="M96 124v16M88 132h16" />
        <path d="M1336 740v16M1328 748h16" />
        <circle cx="96" cy="132" r="5" />
        <circle cx="1336" cy="748" r="5" />
      </g>
    </svg>

    <!-- Layer 3: Interactive Topological Constellation Canvas -->
    <canvas ref="canvasRef" class="stellar-canvas" />
  </div>
</template>

<style scoped>
.stellar-bg {
  position: fixed;
  inset: 0;
  z-index: -1;
  pointer-events: none;
  overflow: hidden;
  background-color: var(--va-c-bg);
}

.stellar-wash {
  position: absolute;
  inset: 0;
  background-image:
    radial-gradient(680px circle at 12% 8%, rgba(56, 189, 248, 0.12), transparent 64%),
    radial-gradient(600px circle at 88% 16%, rgba(129, 140, 248, 0.09), transparent 62%),
    radial-gradient(520px circle at 54% 92%, rgba(245, 158, 11, 0.055), transparent 60%);
}

html.dark .stellar-wash {
  background-image:
    radial-gradient(760px circle at 14% 10%, rgba(102, 204, 255, 0.12), transparent 64%),
    radial-gradient(680px circle at 86% 18%, rgba(129, 140, 248, 0.12), transparent 62%),
    radial-gradient(560px circle at 50% 96%, rgba(251, 191, 36, 0.055), transparent 60%),
    linear-gradient(180deg, #060A16 0%, #090F22 52%, #0B1226 100%);
}

.stellar-chart-svg {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  color: rgba(37, 99, 235, 0.24);
}

html.dark .stellar-chart-svg {
  color: rgba(102, 204, 255, 0.2);
}

.stellar-canvas {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  display: block;
}
</style>
