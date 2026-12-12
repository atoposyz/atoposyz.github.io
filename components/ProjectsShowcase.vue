<script setup lang="ts">
interface ProjectItem {
  name: string
  code: string
  desc: string
  url: string
  repo?: string
  icon: string
  accent: string
  tags: string[]
}

const projects: ProjectItem[] = [
  {
    name: '脉动阵列故障模拟',
    code: 'SYS-01',
    desc: '面向计算机体系结构研究的脉动阵列（Systolic Array）故障注入与可视化仿真交互工具。',
    url: 'https://atoposyz.github.io/systolic-fault-sim/',
    icon: 'i-ri-cpu-line',
    accent: '#38BDF8',
    tags: ['Architecture', 'Simulation', 'Interactive'],
  },
  {
    name: '动画格子 · 生涯喜好表',
    code: 'ANI-02',
    desc: '高度自由的动画生涯个人喜好表生成器，记录并分享不同维度的二次元动画记忆。',
    url: 'https://atoposyz.github.io/AnimeTierList/grid/',
    icon: 'i-ri-layout-grid-line',
    accent: '#FBBF24',
    tags: ['Anime', 'Grid Tool', 'Web'],
  },
  {
    name: '动画分组 · Tier List',
    code: 'ANI-03',
    desc: '拖拽式动画分级与分组榜单工具，用来整理和对比看过的番剧作品。',
    url: 'https://atoposyz.github.io/AnimeTierList/',
    icon: 'i-ri-layout-row-fill',
    accent: '#A78BFA',
    tags: ['Anime', 'Tier List', 'Web'],
  },
  {
    name: '拓扑星序 · 个人博客',
    code: 'OBS-04',
    desc: '基于 Valaxy 与 Theme Yun 定制的深空主序星主题个人站点，承载课程笔记、运维文档与生活随笔。',
    url: 'https://atoposyz.github.io/',
    repo: 'https://github.com/atoposyz/atoposyz.github.io',
    icon: 'i-ri-planet-line',
    accent: '#66CCFF',
    tags: ['Valaxy', 'Vue 3', 'Deep Space'],
  },
]
</script>

<template>
  <section class="projects-wrap" aria-label="项目与观测工具">
    <p class="projects-lead">
      这里收录了一些自己搭建的交互小工具、科研可视化页面与开源站点。
    </p>

    <div class="projects-grid">
      <article
        v-for="item in projects"
        :key="item.name"
        class="project-card"
        :style="{ '--proj-accent': item.accent }"
      >
        <div class="project-top">
          <span class="project-icon-box" aria-hidden="true">
            <span :class="item.icon" class="project-icon" />
          </span>
          <span class="project-code">{{ item.code }}</span>
        </div>

        <h2 class="project-name">{{ item.name }}</h2>
        <p class="project-desc">{{ item.desc }}</p>

        <div class="project-tags">
          <span v-for="tag in item.tags" :key="tag" class="project-tag">
            {{ tag }}
          </span>
        </div>

        <div class="project-actions">
          <a
            :href="item.url"
            target="_blank"
            rel="noopener noreferrer"
            class="project-btn primary"
          >
            <span>访问项目</span>
            <span class="i-ri-arrow-right-up-line" aria-hidden="true" />
          </a>
          <a
            v-if="item.repo"
            :href="item.repo"
            target="_blank"
            rel="noopener noreferrer"
            class="project-btn"
          >
            <span class="i-ri-github-line" aria-hidden="true" />
            <span>源码</span>
          </a>
        </div>
      </article>
    </div>
  </section>
</template>

<style scoped>
.projects-wrap {
  max-width: 54rem;
  margin: 0 auto;
}

.projects-lead {
  margin: 0 0 1.5rem;
  text-align: center;
  color: var(--va-c-text-2);
  font-size: 0.94rem;
  line-height: 1.7;
}

.projects-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 21rem), 1fr));
  gap: 1.15rem;
}

.project-card {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  padding: 1.3rem 1.4rem;
  border-radius: 1.15rem;
  border: 1px solid var(--yun-surface-line, var(--va-c-divider));
  background:
    radial-gradient(280px circle at 0% 0%, color-mix(in srgb, var(--proj-accent) 14%, transparent), transparent 70%),
    var(--deco-surface-glass);
  box-shadow: var(--yun-card-shadow);
  transition: transform 220ms cubic-bezier(0.22, 1, 0.36, 1), border-color 200ms ease, box-shadow 220ms ease;
}

.project-card:hover {
  transform: translateY(-3px);
  border-color: color-mix(in srgb, var(--proj-accent) 55%, transparent);
  box-shadow: 0 12px 28px color-mix(in srgb, var(--proj-accent) 18%, transparent);
}

.project-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
}

.project-icon-box {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 2.75rem;
  height: 2.75rem;
  border-radius: 13px;
  background: color-mix(in srgb, var(--proj-accent) 15%, transparent);
  color: var(--proj-accent);
}

.project-icon {
  font-size: 1.35rem;
}

.project-code {
  padding: 0.16rem 0.6rem;
  border-radius: 999px;
  border: 1px solid color-mix(in srgb, var(--proj-accent) 30%, transparent);
  background: color-mix(in srgb, var(--proj-accent) 10%, transparent);
  color: var(--proj-accent);
  font-family: var(--va-font-mono);
  font-size: 0.74rem;
  font-weight: 600;
  letter-spacing: 0.05em;
}

.project-name {
  margin: 0.15rem 0 0;
  font-family: var(--va-font-serif);
  font-size: 1.2rem;
  font-weight: 700;
  line-height: 1.4;
  color: var(--va-c-text);
}

.project-desc {
  margin: 0;
  flex: 1;
  color: var(--va-c-text-2);
  font-size: 0.9rem;
  line-height: 1.7;
}

.project-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 0.4rem;
}

.project-tag {
  padding: 0.15rem 0.55rem;
  border-radius: 999px;
  background: rgba(var(--va-c-primary-rgb), 0.09);
  color: var(--va-c-text-2);
  font-family: var(--va-font-mono);
  font-size: 0.74rem;
}

.project-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.55rem;
  padding-top: 0.75rem;
  border-top: 1px solid var(--yun-surface-line, var(--va-c-divider));
}

.project-btn {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  padding: 0.42rem 0.88rem;
  border-radius: 999px;
  border: 1px solid var(--yun-surface-line, var(--va-c-divider));
  background: var(--va-c-bg);
  color: var(--va-c-text);
  font-size: 0.84rem;
  font-weight: 600;
  text-decoration: none;
  transition: transform 180ms ease, border-color 180ms ease, color 180ms ease, box-shadow 180ms ease;
}

.project-btn:hover {
  border-color: var(--proj-accent);
  color: var(--proj-accent);
  transform: translateY(-1px);
}

.project-btn.primary {
  border-color: transparent;
  background: color-mix(in srgb, var(--proj-accent) 18%, var(--va-c-bg));
  color: var(--proj-accent);
}

.project-btn.primary:hover {
  border-color: color-mix(in srgb, var(--proj-accent) 55%, transparent);
  box-shadow: 0 4px 14px color-mix(in srgb, var(--proj-accent) 20%, transparent);
}

@media (prefers-reduced-motion: reduce) {
  .project-card,
  .project-btn {
    transition: none;
    transform: none;
  }
}
</style>
