<script setup>
import { useTemplateRef } from 'vue'
import { useCursorLight } from '../composables/useCursorLight.js'

const { isEnabled } = useCursorLight(useTemplateRef('canvas'), '.background')
</script>

<template>
  <canvas
    v-if="isEnabled"
    ref="canvas"
    class="light"
    aria-hidden="true"
  />
</template>

<style scoped>
/*
 * Над фоном сторінки й картинкою банера, але під текстом, картками й кнопками:
 * у них z-index 2 (App.vue, PageHero.vue, PageTicker.vue).
 * Малюнок займає всю шкалу яскравості, а силу світла задає opacity: так залишки
 * округлення, що не згасають до кінця, стають непомітними
 */
.light {
  /* Сила всього світла, і текстури, і сяйва: 0 — немає, 0.33 — найяскравіше */
  --cursor-glow-intensity: 0.21;

  position: fixed;
  inset: 0;
  z-index: 1;
  width: 100%;
  height: 100%;
  opacity: calc(3 * var(--cursor-glow-intensity));
  mix-blend-mode: screen;
  pointer-events: none;
}
</style>
