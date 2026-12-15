<script lang="ts" setup>
import YunFooter from 'valaxy-theme-yun/components/YunFooter.vue'
import { useI18n } from 'vue-i18n'

const { t } = useI18n()
</script>

<template>
  <YunFooter>
    <!-- 自定义页脚内容 -->
    <div class="custom-footer-content">
      <div class="footer-spectral-rule" aria-hidden="true" />
      <div class="beian-links">
        <a href="https://icp.gov.moe/?keyword=20240313" target="_blank" rel="noopener noreferrer" class="beian-link">
          <img class="beian-icon" src="https://icp.gov.moe/images/gov.svg" alt="" width="18" height="18" loading="lazy">
          {{ t('footer.moe_icp') }}
        </a>
        <span class="beian-divider" aria-hidden="true">·</span>
        <a href="https://travel.moe/go.html" :title="t('footer.travel_title')" target="_blank" rel="noopener noreferrer" class="beian-link travel-link">
          <img class="beian-icon" src="https://travel.moe/images/icon/icon64green.png" alt="" width="18" height="18" loading="lazy">
          {{ t('footer.travel') }}
        </a>
      </div>
      <div class="footer-live-pill">
        <span class="live-status-dot" aria-hidden="true" />
        <VCLiveTime start-time="2023-07-08">
          <template #live-time-before>
            <span class="live-time-text">{{ t('footer.live_before') }}</span>
          </template>
          <template #live-time-after>
            <span class="live-time-text">{{ t('footer.live_after') }}</span>
          </template>
        </VCLiveTime>
      </div>
    </div>
  </YunFooter>
</template>

<style scoped>
.custom-footer-content {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.65rem;
  padding: 0.45rem 0 0.25rem;
}

.footer-spectral-rule {
  width: min(14rem, 70vw);
  height: 2px;
  border-radius: 999px;
  background: var(--deco-spectrum-gradient);
  opacity: 0.55;
}

.beian-links {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  flex-wrap: wrap;
  font-size: 0.85rem;
}

.beian-link {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 4px 12px;
  border-radius: 999px;
  border: 1px solid var(--yun-surface-line, rgba(var(--va-c-primary-rgb), 0.16));
  text-decoration: none;
  color: var(--va-c-text-2);
  background: var(--deco-surface-glass);
  backdrop-filter: blur(10px);
  transition: all 0.25s ease;
  font-size: 0.82rem;
}

.beian-link:hover {
  background: rgba(var(--va-c-primary-rgb), 0.14);
  border-color: rgba(var(--va-c-primary-rgb), 0.45);
  color: var(--va-c-primary);
  transform: translateY(-1px);
}

.travel-link {
  border-color: rgba(52, 211, 153, 0.24);
  background: rgba(52, 211, 153, 0.08);
}

.travel-link:hover {
  background: rgba(52, 211, 153, 0.18);
  border-color: rgba(52, 211, 153, 0.48);
  color: #34D399;
}

.beian-icon {
  width: 18px;
  height: 18px;
  border-radius: 4px;
}

.beian-divider {
  color: rgba(var(--va-c-primary-rgb), 0.35);
  font-weight: 500;
}

.footer-live-pill {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-wrap: nowrap;
  gap: 0.42rem;
  max-width: calc(100vw - 1.5rem);
  padding: 0.24rem 0.8rem;
  border-radius: 999px;
  border: 1px solid var(--yun-surface-line);
  background: var(--deco-surface-glass);
  backdrop-filter: blur(8px);
  white-space: nowrap;
}

.live-status-dot {
  width: 0.45rem;
  height: 0.45rem;
  border-radius: 50%;
  background: #66CCFF;
  box-shadow: 0 0 8px rgba(102, 204, 255, 0.85);
  animation: live-pulse 2.4s ease-in-out infinite;
  flex-shrink: 0;
}

@keyframes live-pulse {
  0%, 100% {
    opacity: 1;
    transform: scale(1);
  }

  50% {
    opacity: 0.45;
    transform: scale(0.82);
  }
}

.live-time-text {
  color: var(--va-c-text-2);
  font-size: 0.78rem;
}

@media (max-width: 640px) {
  .footer-live-pill {
    gap: 0.35rem;
    padding: 0.22rem 0.65rem;
    font-size: 0.72rem;
  }

  .live-time-text {
    font-size: 0.72rem;
  }
}

@media (prefers-reduced-motion: reduce) {
  .live-status-dot {
    animation: none;
  }

  .beian-link {
    transition: none;
    transform: none;
  }
}
</style>
