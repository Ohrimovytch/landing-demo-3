<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref, useTemplateRef, watch } from 'vue'
import { heroBursts } from '../data/heroBursts.js'
import { useBurstShow } from '../composables/useBurstShow.js'
import { useWideImage } from '../composables/useWideImage.js'

const files = import.meta.glob('../../assets/optimized/hero-bursts/*/*.webp', {
  eager: true,
  import: 'default',
})
const { pageLoaded, wideMedia } = useWideImage()

// Умови збігаються з <picture> у PageHero.vue. shift — де кадр із вибухами починається
// в картинці банера: 1920 вирізано із середини 2560, а в 4840 він на 16px лівіше від центру
const SIZES = [
  { size: 2560, frame: [4840, 897], shift: 1124, query: window.matchMedia(wideMedia) },
  { size: 2560, frame: [2560, 897], shift: 0, query: window.matchMedia('(min-width: 1921px)') },
  { size: 2560, frame: [1920, 897], shift: -320, query: window.matchMedia('(min-width: 600px)') },
  { size: 375, frame: [375, 618], shift: 0 },
]
const findCurrent = () => SIZES.find(({ query }) => !query || query.matches)
const current = ref(findCurrent())
const updateCurrent = () => {
  current.value = findCurrent()
}

const percent = (value) => `${value * 100}%`

const scene = computed(() => {
  const { size, frame, shift } = current.value
  const url = (kind, number) => files[`../../assets/optimized/hero-bursts/${size}/${kind}-${number}.webp`]
  return {
    key: frame[0],
    ratio: frame[0] / frame[1],
    bursts: heroBursts[size].bursts.map(({ box, center, pad, color }, index) => {
      const [x, y, width, height] = box
      const originX = percent((center[0] - x) / width)
      const originY = percent((center[1] - y) / height)
      return {
        id: index,
        area: width * height,
        image: url('burst', index + 1),
        halo: url('halo', index + 1),
        style: {
          left: percent((x + shift) / frame[0]),
          top: percent(y / frame[1]),
          width: percent(width / frame[0]),
          height: percent(height / frame[1]),
          '--origin': `${originX} ${originY}`,
        },
        haloStyle: {
          left: percent(-pad / width),
          top: percent(-pad / height),
          width: percent(1 + (2 * pad) / width),
          height: percent(1 + (2 * pad) / height),
          transformOrigin: `${percent((center[0] - x + pad) / (width + 2 * pad))} ${percent((center[1] - y + pad) / (height + 2 * pad))}`,
        },
        lightStyle: {
          left: percent((center[0] + shift) / frame[0]),
          top: percent(center[1] / frame[1]),
          '--light': color.join(' '),
        },
      }
    }),
  }
})

const root = useTemplateRef('root')
const show = useBurstShow()
let observer = null

async function restart() {
  show.stop()
  await nextTick()
  observer?.disconnect()
  const layer = root.value
  if (!layer) return
  observer?.observe(layer)
  // Картинки мають бути готові до першого вибуху
  await Promise.allSettled([...layer.querySelectorAll('img')].map((img) => img.decode()))
  if (layer !== root.value || !observer) return
  show.start(
    scene.value.bursts.map(({ area }, index) => ({
      area,
      element: layer.querySelectorAll('.burst')[index],
      light: layer.querySelectorAll('.bursts__light')[index],
    })),
  )
}

onMounted(() => {
  observer = new IntersectionObserver(([entry]) => show.setVisible(entry.isIntersecting))
  SIZES.forEach(({ query }) => query?.addEventListener('change', updateCurrent))
  restart()
})
watch([pageLoaded, scene], restart)
onBeforeUnmount(() => {
  observer?.disconnect()
  observer = null
  SIZES.forEach(({ query }) => query?.removeEventListener('change', updateCurrent))
  show.stop()
})
</script>

<template>
  <!-- Після load, щоб вибухи не сповільнювали перший екран -->
  <div
    v-if="pageLoaded"
    ref="root"
    class="bursts"
    aria-hidden="true"
  >
    <div
      :key="scene.key"
      class="bursts__scene"
      :style="{ aspectRatio: scene.ratio }"
    >
      <span
        v-for="burst in scene.bursts"
        :key="`light-${burst.id}`"
        class="bursts__light"
        :style="burst.lightStyle"
      />
      <div
        v-for="burst in scene.bursts"
        :key="burst.id"
        class="burst"
        :style="burst.style"
      >
        <img
          class="burst__halo"
          :src="burst.halo"
          :style="burst.haloStyle"
          alt=""
        >
        <img
          class="burst__image burst__image--ring"
          :src="burst.image"
          alt=""
        >
        <img
          class="burst__image burst__image--core"
          :src="burst.image"
          alt=""
        >
      </div>
    </div>
  </div>
</template>

<style scoped>
/* Усі шари вибухів змішуються з банером як світло */
.bursts {
  position: absolute;
  inset: 0;
  overflow: hidden;
  mix-blend-mode: screen;
  pointer-events: none;
}

/* Повторює object-fit: cover картинки банера */
.bursts__scene {
  position: absolute;
  top: 0;
  left: 50%;
  height: 100%;
  transform: translateX(-50%);
}

.burst {
  position: absolute;
  transform-origin: var(--origin);
}

/* Поза своєю чергою шари невидимі, рух задає useBurstShow.js */
.burst__image,
.burst__halo,
.bursts__light {
  position: absolute;
  max-width: none;
  opacity: 0;
}

.burst__image {
  inset: 0;
  width: 100%;
  height: 100%;
  transform-origin: var(--origin);
}

.burst__halo {
  mix-blend-mode: screen;
}

/* Відблиск салюту на всій сцені */
.bursts__light {
  height: 150%;
  aspect-ratio: 1;
  translate: -50% -50%;
  background: radial-gradient(
    closest-side,
    rgb(var(--light)),
    rgb(var(--light) / 0.55) 30%,
    rgb(var(--light) / 0.18) 62%,
    transparent
  );
}

/* Без руху вибухи просто стоять на своїх місцях */
@media (prefers-reduced-motion: reduce) {
  .burst__image--core {
    opacity: 1;
  }
}
</style>
