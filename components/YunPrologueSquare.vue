<script setup lang="ts">
import { useThemeConfig } from 'valaxy-theme-yun/client'
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'

const props = withDefaults(defineProps<{
  introComplete?: boolean
}>(), {
  introComplete: true,
})

const { t } = useI18n()
const themeConfig = useThemeConfig()
const grouped = computed(() => themeConfig.value.banner?.prologue === 'grouped')
</script>

<template>
  <div
    flex="~ col"
    class="yun-square-container stellar-prologue items-center justify-center text-center max-w-2xl"
    :class="{ 'is-grouped': grouped }"
  >
    <slot />

    <div
      flex="~ col center"
      class="info-with-avatar relative"
    >
      <!-- Orbital Astrolabe Avatar Frame -->
      <div class="astrolabe-stage relative flex-center">
        <svg
          class="astrolabe-orbits"
          viewBox="0 0 220 220"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="astrolabe-ring-1" x1="20" y1="145" x2="200" y2="75" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stop-color="#38BDF8" stop-opacity="0.2" />
              <stop offset="50%" stop-color="#66CCFF" stop-opacity="0.85" />
              <stop offset="100%" stop-color="#A78BFA" stop-opacity="0.45" />
            </linearGradient>
            <linearGradient id="astrolabe-ring-2" x1="35" y1="60" x2="185" y2="160" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stop-color="#818CF8" stop-opacity="0.18" />
              <stop offset="50%" stop-color="#66CCFF" stop-opacity="0.65" />
              <stop offset="100%" stop-color="#FBBF24" stop-opacity="0.6" />
            </linearGradient>
          </defs>

          <!-- Faint coordinate circle & cardinal ticks -->
          <circle
            cx="110"
            cy="110"
            r="96"
            stroke="currentColor"
            stroke-width="0.7"
            stroke-dasharray="2 7"
            opacity="0.28"
          />
          <g stroke="currentColor" stroke-width="0.9" opacity="0.45">
            <path d="M110 8v7M110 205v7M8 110h7M205 110h7" />
          </g>

          <!-- Primary tilted manifold orbit -->
          <g class="orbit-group orbit-slow">
            <ellipse
              cx="110"
              cy="110"
              rx="92"
              ry="34"
              transform="rotate(-26 110 110)"
              stroke="url(#astrolabe-ring-1)"
              stroke-width="1.35"
            />
            <!-- Glowing Tianyi Cyan orbital node -->
            <circle cx="192" cy="70" r="6" fill="#66CCFF" fill-opacity="0.25" />
            <circle cx="192" cy="70" r="3" fill="#66CCFF" />
          </g>

          <!-- Secondary counter-tilted orbit -->
          <g class="orbit-group orbit-reverse">
            <ellipse
              cx="110"
              cy="110"
              rx="86"
              ry="30"
              transform="rotate(28 110 110)"
              stroke="url(#astrolabe-ring-2)"
              stroke-width="1.15"
              stroke-dasharray="5 4"
            />
            <!-- Glowing Amber companion star node -->
            <circle cx="34" cy="150" r="5.5" fill="#FBBF24" fill-opacity="0.25" />
            <circle cx="34" cy="150" r="2.7" fill="#FBBF24" />
          </g>
        </svg>

        <div
          flex="~ col"
          class="yun-square square-rotate z-1"
        >
          <LineBurstEffects
            v-if="props.introComplete"
            class="size-full"
            :delay="200"
            :duration="500"
          />
          <YunAuthorAvatar />
        </div>
      </div>

      <div class="info">
        <div class="telemetry-pill">
          <span class="telemetry-star" aria-hidden="true">✦</span>
          <span>{{ t('home.telemetry') }}</span>
        </div>

        <YunAuthorName class="mt-2" />
        <YunAuthorIntro />

        <div :class="grouped ? 'prologue-divider stellar-divider' : 'py-4 md:py-5 lg:pt-6 stellar-divider'" :class-active="props.introComplete">
          <span class="stellar-line" :class="{ active: props.introComplete }" aria-hidden="true" />
          <span class="stellar-emblem" aria-hidden="true">✦</span>
          <span class="stellar-line" :class="{ active: props.introComplete }" aria-hidden="true" />
        </div>

        <div
          flex="~ col"
          class="prologue-introduction gap-2 items-center justify-center"
        >
          <YunSiteTitle heading />
          <YunSiteSubtitle />
          <YunSiteDescription />
        </div>

        <div :class="grouped ? 'prologue-divider stellar-divider' : 'py-4 md:py-5 lg:pb-6 stellar-divider'">
          <span class="stellar-line" :class="{ active: props.introComplete }" aria-hidden="true" />
          <span class="stellar-emblem" aria-hidden="true">✦</span>
          <span class="stellar-line" :class="{ active: props.introComplete }" aria-hidden="true" />
        </div>

        <YunSocialLinks class="prologue-social" />

        <YunPrologueNavigation>
          <slot />
        </YunPrologueNavigation>
      </div>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.astrolabe-stage {
  position: relative;
  width: calc(var(--avatar-size) + 64px);
  height: calc(var(--avatar-size) + 64px);
}

.astrolabe-orbits {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  color: var(--va-c-primary);
  pointer-events: none;
}

.orbit-group {
  transform-origin: 110px 110px;
}

.orbit-slow {
  animation: astrolabe-spin 36s linear infinite;
}

.orbit-reverse {
  animation: astrolabe-spin 48s linear infinite reverse;
}

@keyframes astrolabe-spin {
  from {
    transform: rotate(0deg);
  }

  to {
    transform: rotate(360deg);
  }
}

.yun-square {
  --yun-avatar-burst-color: color-mix(in srgb, var(--va-c-primary) 70%, var(--va-c-text));

  position: relative;
  background: var(--va-c-bg-soft);
  border-radius: 50%;
  width: var(--avatar-size);
  height: var(--avatar-size);
  box-shadow:
    0 0 0 2px rgba(var(--va-c-primary-rgb), 0.22),
    0 10px 44px rgba(var(--va-c-primary-rgb), 0.24);
}

.yun-square-container {
  --avatar-size: 104px;

  .info {
    position: relative;
  }
}

.telemetry-pill {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  margin-top: 0.35rem;
  padding: 0.2rem 0.72rem;
  border-radius: 999px;
  border: 1px solid rgba(var(--va-c-primary-rgb), 0.24);
  background: var(--deco-surface-glass);
  backdrop-filter: blur(10px);
  color: var(--va-c-primary);
  font-family: var(--va-font-mono);
  font-size: 0.7rem;
  font-weight: 600;
  letter-spacing: 0.1em;
}

.telemetry-star {
  color: var(--star-amber);
  font-size: 0.78rem;
}

.stellar-divider {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.65rem;
  width: min(var(--yun-prologue-divider-width, 340px), calc(100% - 32px));
  margin: 18px auto;
}

.stellar-line {
  flex: 1;
  height: 1px;
  background: linear-gradient(90deg, transparent, rgba(var(--va-c-primary-rgb), 0.45), transparent);
  transform: scaleX(0);
  transition: transform 900ms cubic-bezier(0.22, 1, 0.36, 1);
}

.stellar-line.active {
  transform: scaleX(1);
}

.stellar-emblem {
  color: var(--va-c-primary);
  font-size: 0.75rem;
  line-height: 1;
  text-shadow: 0 0 10px rgba(var(--va-c-primary-rgb), 0.65);
}

.stellar-prologue :deep(.site-name) {
  font-family: var(--va-font-serif);
  font-size: clamp(1.5rem, 3.2vw, 2.05rem);
  font-weight: 700;
  letter-spacing: 0.08em;
  line-height: 1.5;
  background: var(--yun-home-hero-name-background);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
}

.stellar-prologue :deep(.site-name::before),
.stellar-prologue :deep(.site-name::after) {
  border-color: var(--va-c-primary);
}

.prologue-social {
  max-width: 34rem;
  margin-inline: auto;
}

.yun-square-container.is-grouped {
  .prologue-divider {
    position: relative;
    height: auto;
    mask-image: none;
  }

  .prologue-navigation {
    margin-top: 28px;
  }
}

@media (width <= 639px) {
  .yun-square-container {
    --avatar-size: 84px;
  }

  .astrolabe-stage {
    width: calc(var(--avatar-size) + 46px);
    height: calc(var(--avatar-size) + 46px);
  }

  .yun-square-container.is-grouped {
    .prologue-divider {
      margin: 12px auto;
    }

    .prologue-navigation {
      margin-top: 16px;
    }
  }
}

@media (prefers-reduced-motion: reduce) {
  .orbit-slow,
  .orbit-reverse {
    animation: none;
  }

  .stellar-line {
    transition: none;
    transform: scaleX(1);
  }
}
</style>
