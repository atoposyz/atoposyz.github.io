<template>
  <div class="yun-page-header-gradient" aria-hidden="true" />
</template>

<style lang="scss">
.yun-page-header-gradient {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  width: 100%;
  height: 460px;
  z-index: var(--yun-z-page-gradient);
  pointer-events: none;
  background:
    radial-gradient(62% 85% at 22% 0%, rgba(56, 189, 248, 0.22), transparent 70%),
    radial-gradient(55% 80% at 78% 6%, rgba(129, 140, 248, 0.16), transparent 72%),
    linear-gradient(180deg, rgba(102, 204, 255, 0.08) 0%, transparent 100%);
  mask-image: linear-gradient(#000 10%, transparent 78%);
  animation: fade-in 1.4s ease-out;

  html.dark & {
    background:
      radial-gradient(60% 85% at 24% 0%, rgba(102, 204, 255, 0.13), transparent 70%),
      radial-gradient(56% 80% at 78% 8%, rgba(167, 139, 250, 0.12), transparent 72%),
      linear-gradient(180deg, rgba(56, 189, 248, 0.05) 0%, transparent 100%);
  }
}

@media (prefers-reduced-motion: reduce) {
  .yun-page-header-gradient {
    animation: none;
  }
}
</style>
