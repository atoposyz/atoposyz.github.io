<script lang="ts" setup>
import YunFooter from 'valaxy-theme-yun/components/YunFooter.vue'
</script>

<template>
  <YunFooter>
    <!-- 自定义页脚内容 -->
    <div class="custom-footer-content">
      <div class="beian-links">
        <a href="https://icp.gov.moe/?keyword=20240313" target="_blank" rel="noopener noreferrer" class="beian-link">
          <img class="beian-icon" src="https://icp.gov.moe/images/gov.svg" alt="" width="18" height="18" loading="lazy">
          萌ICP备20240313号
        </a>
        <span class="beian-divider" aria-hidden="true">·</span>
        <a href="https://travel.moe/go.html" title="异次元之旅-跃迁-我们一起去萌站成员的星球旅行吧！" target="_blank" rel="noopener noreferrer" class="beian-link travel-link">
          <img class="beian-icon" src="https://travel.moe/images/icon/icon64green.png" alt="" width="18" height="18" loading="lazy">
          异次元之旅
        </a>
      </div>
      <VCLiveTime start-time="2023-07-08">
        <template #live-time-before>
          <span class="live-time-text">✦ 本观测站已运行 </span>
        </template>
        <template #live-time-after>
          <span class="live-time-text"></span>
        </template>
      </VCLiveTime>
    </div>
  </YunFooter>
</template>

<style scoped>
.custom-footer-content {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.5rem;
  padding: 0.5rem 0;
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
  padding: 4px 11px;
  border-radius: 999px;
  border: 1px solid rgba(var(--va-c-primary-rgb), 0.16);
  text-decoration: none;
  color: var(--va-c-text-2);
  background: rgba(var(--va-c-primary-rgb), 0.07);
  transition: all 0.25s ease;
  font-size: 0.82rem;
}

.beian-link:hover {
  background: rgba(var(--va-c-primary-rgb), 0.16);
  border-color: rgba(var(--va-c-primary-rgb), 0.4);
  color: var(--va-c-primary);
  transform: translateY(-1px);
}

.travel-link {
  border-color: rgba(52, 211, 153, 0.2);
  background: rgba(52, 211, 153, 0.08);
}

.travel-link:hover {
  background: rgba(52, 211, 153, 0.18);
  border-color: rgba(52, 211, 153, 0.45);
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

.live-time-text {
  color: var(--va-c-text-2);
  font-size: 0.8rem;
}
</style>
