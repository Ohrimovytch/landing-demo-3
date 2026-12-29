<script setup>
import { onBeforeUnmount, onMounted, ref, useTemplateRef } from 'vue'
import { ticker } from '../data/content.js'

// Стрічка зсувається рівно на один повтор, тому шов непомітний.
// Решта повторів має перекривати екран: 7 × 880 px вистачає до 6100 px
const REPEATS = 8

const root = useTemplateRef('root')
const isVisible = ref(false)
let observer = null

// Поза екраном стрічка стоїть на паузі
onMounted(() => {
  observer = new IntersectionObserver(([entry]) => {
    isVisible.value = entry.isIntersecting
  })
  observer.observe(root.value)
})
onBeforeUnmount(() => observer?.disconnect())
</script>

<template>
  <div
    ref="root"
    class="ticker"
    :class="{ 'ticker--visible': isVisible }"
  >
    <p class="visually-hidden">
      {{ ticker.label }}
    </p>
    <div
      class="ticker__track"
      :style="{ '--repeats': REPEATS }"
      aria-hidden="true"
    >
      <div
        v-for="repeat in REPEATS"
        :key="repeat"
        class="ticker__group"
      >
        <template
          v-for="item in ticker.items"
          :key="item.discount"
        >
          <span>{{ item.discount }}</span>
          <svg
            class="ticker__star"
            viewBox="0 0 24 24"
            fill="currentColor"
          >
            <path d="M12 0s.34 6.41 2.97 9.03S24 12 24 12s-6.41.34-9.03 2.97S12 24 12 24s-.34-6.41-2.97-9.03S0 12 0 12s6.41-.34 9.03-2.97S12 0 12 0Z" />
          </svg>
          <span>{{ item.text }}</span>
        </template>
      </div>
    </div>
  </div>
</template>

<style scoped>
.ticker {
  --ticker-gap: 10px;

  position: relative;
  z-index: 2;
  height: 34px;
  border-block: 1px solid var(--color-gold);
  background: var(--color-ticker);
  color: var(--color-gold);
  font-family: var(--font-ticker);
  font-size: 0.7875rem;
  font-weight: 500;
  line-height: 1.3;
  text-transform: uppercase;
  white-space: nowrap;
  overflow: hidden;
}

.ticker__track {
  display: flex;
  width: max-content;
  height: 100%;
  animation: ticker-move 28s linear infinite paused;
}

.ticker--visible .ticker__track {
  animation-play-state: running;
}

/* Відступ праворуч замість gap між повторами: усі повтори однакової ширини */
.ticker__group {
  display: flex;
  flex: none;
  align-items: center;
  gap: var(--ticker-gap);
  padding-right: var(--ticker-gap);
}

.ticker__star {
  flex: none;
  width: 15px;
  height: 15px;
}

@media (min-width: 768px) {
  .ticker {
    --ticker-gap: 16px;

    height: 54px;
    font-size: 1.25rem;
  }

  .ticker__star {
    width: 24px;
    height: 24px;
  }
}

@keyframes ticker-move {
  to {
    transform: translateX(calc(-100% / var(--repeats)));
  }
}
</style>
