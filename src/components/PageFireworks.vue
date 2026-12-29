<script setup>
import { computed, onBeforeUnmount, onMounted, ref, useTemplateRef, watch } from 'vue'
import sheet375 from '../../assets/optimized/fireworks/firework-375.webp'
import sheet1920 from '../../assets/optimized/fireworks/firework-1920.webp'
import sheet2560 from '../../assets/optimized/fireworks/firework-2560.webp'
import sheet4840 from '../../assets/optimized/fireworks/firework-4840.webp'
import { fireworks } from '../data/fireworks.js'
import { useWideImage } from '../composables/useWideImage.js'

// ── Налаштування «дихання» ──
// Тривалість циклу в секундах: від CYCLE_MIN до CYCLE_MAX, у кожного салюту своя.
// Один цикл — один спалах, тож до 3 спалахів на секунду дуже далеко
const CYCLE_MIN = 6
const CYCLE_MAX = 10
// Дробова частина золотого перетину розкидає тривалості й затримки без повторів
const SPREAD = 0.618

const { pageLoaded, wideMedia } = useWideImage()

// Умови збігаються з <picture> у PageBackground.vue
const SIZES = [
  { size: 4840, url: sheet4840, query: window.matchMedia(wideMedia) },
  { size: 2560, url: sheet2560, query: window.matchMedia('(min-width: 1921px)') },
  { size: 1920, url: sheet1920, query: window.matchMedia('(min-width: 1024px)') },
  { size: 375, url: sheet375 },
]
const findCurrent = () => SIZES.find(({ query }) => !query || query.matches)
const current = ref(findCurrent())
const updateCurrent = () => {
  current.value = findCurrent()
}

const percent = (value) => `${value * 100}%`
// Позиція фону у відсотках, за якої в елементі видно саме свій салют
const sheetPosition = (start, size, total) => percent(total === size ? 0 : start / (total - size))

// Салют, обрізаний краєм фону, росте від цього краю, щоб не було видно зрізу
function origin(start, size, total) {
  if (start <= 0) return '0%'
  return start + size >= total ? '100%' : '50%'
}

const scene = computed(() => {
  const { size, url } = current.value
  const { bg, sheet, offset, bursts } = fireworks[size]
  return {
    size,
    style: { '--ratio': bg[0] / bg[1], '--sheet': `url("${url}")` },
    bursts: bursts.map(([x, y, width, height], index) => {
      const cycle = CYCLE_MIN + (CYCLE_MAX - CYCLE_MIN) * ((index * SPREAD) % 1)
      const left = x + offset[0]
      const top = y + offset[1]
      return {
        left: percent(left / bg[0]),
        top: percent(top / bg[1]),
        width: percent(width / bg[0]),
        height: percent(height / bg[1]),
        backgroundSize: `${percent(sheet[0] / width)} ${percent(sheet[1] / height)}`,
        backgroundPosition: `${sheetPosition(x, width, sheet[0])} ${sheetPosition(y, height, sheet[1])}`,
        transformOrigin: `${origin(left, width, bg[0])} ${origin(top, height, bg[1])}`,
        animationDuration: `${cycle.toFixed(2)}s`,
        // Від'ємна затримка: салюти одразу в різних фазах
        animationDelay: `${(-cycle * ((index * SPREAD * SPREAD) % 1)).toFixed(2)}s`,
      }
    }),
  }
})

const root = useTemplateRef('root')
let observer = null

// Поза екраном салют стоїть на паузі
function observeBursts() {
  observer?.disconnect()
  root.value?.querySelectorAll('.fireworks__burst').forEach((burst) => observer.observe(burst))
}

onMounted(() => {
  observer = new IntersectionObserver((entries) => {
    entries.forEach(({ target, isIntersecting }) => {
      target.classList.toggle('fireworks__burst--visible', isIntersecting)
    })
  })
  observeBursts()
  SIZES.forEach(({ query }) => query?.addEventListener('change', updateCurrent))
})
watch([pageLoaded, scene], observeBursts, { flush: 'post' })
onBeforeUnmount(() => {
  observer?.disconnect()
  SIZES.forEach(({ query }) => query?.removeEventListener('change', updateCurrent))
})
</script>

<template>
  <!-- Після load, щоб салюти не сповільнювали перший екран -->
  <div
    v-if="pageLoaded"
    ref="root"
    class="fireworks"
    aria-hidden="true"
  >
    <div
      :key="scene.size"
      class="fireworks__scene"
      :style="scene.style"
    >
      <i
        v-for="(burst, index) in scene.bursts"
        :key="index"
        class="fireworks__burst"
        :style="burst"
      />
    </div>
  </div>
</template>

<style scoped>
.fireworks {
  position: absolute;
  inset: 0;
  overflow: hidden;
  container-type: size;
  mix-blend-mode: screen;
  pointer-events: none;
}

/* Повторює object-fit: cover і object-position: top фону */
.fireworks__scene {
  position: absolute;
  top: 0;
  left: 50%;
  width: max(100cqw, 100cqh * var(--ratio));
  aspect-ratio: var(--ratio);
  transform: translateX(-50%);
}

.fireworks__burst {
  position: absolute;
  background-image: var(--sheet);
  background-repeat: no-repeat;
  animation: firework-breathe ease-in-out infinite paused;
}

.fireworks__burst--visible {
  animation-play-state: running;
}

@keyframes firework-breathe {
  0%,
  100% {
    opacity: 0.6;
    transform: scale(0.97);
  }

  50% {
    opacity: 1;
    transform: scale(1.03);
  }
}
</style>
