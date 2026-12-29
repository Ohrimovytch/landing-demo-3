<script setup>
import { computed, useTemplateRef } from 'vue'
import ArrowIcon from './ArrowIcon.vue'
import ProductCard from './ProductCard.vue'
import { useFeaturedCarousel } from '../composables/useFeaturedCarousel.js'
import { headings, labels } from '../data/content.js'
import { featuredProducts } from '../data/products.js'

const total = featuredProducts.length
const {
  active,
  hasAutoplay,
  isMobile,
  isPaused,
  isPlaying,
  motionVars,
  getSlot,
  goTo,
  move,
  onCardClick,
  onCardFocus,
  listEvents,
  sectionEvents,
} = useFeaturedCarousel({
  total,
  sectionRef: useTemplateRef('section'),
  listRef: useTemplateRef('list'),
})

const position = computed(() => `${labels.offer} ${active.value + 1} ${labels.of} ${total}`)
</script>

<template>
  <section
    ref="section"
    class="featured"
    aria-labelledby="featured-title"
    v-on="sectionEvents"
  >
    <h2
      id="featured-title"
      class="section-heading"
    >
      {{ headings.featured }}
    </h2>
    <ul
      ref="list"
      class="slides"
      :style="motionVars"
      v-on="listEvents"
    >
      <li
        v-for="(product, index) in featuredProducts"
        :key="product.id"
        class="slides__item"
        :data-slot="getSlot(index)"
        :style="{ '--slot': getSlot(index) }"
        :aria-current="index === active ? 'true' : undefined"
        @click="onCardClick($event, index)"
        @focusin="onCardFocus($event, index)"
      >
        <div class="slide">
          <!-- Обидва вигляди завжди на місці, тому висота блоку не змінюється -->
          <div class="slide__views">
            <div
              class="slide__view slide__view--narrow"
              :inert="!isMobile && index === active"
            >
              <ProductCard :product="product" />
            </div>
            <div
              class="slide__view slide__view--wide"
              :inert="isMobile || index !== active"
            >
              <ProductCard
                :product="product"
                featured
                :buy-hidden="isMobile || index !== active"
              />
            </div>
            <span
              v-if="hasAutoplay"
              class="slide__progress"
            >
              <span class="slide__progress-bar" />
            </span>
          </div>
        </div>
      </li>
    </ul>
    <div class="controls">
      <button
        class="arrow arrow--previous"
        type="button"
        :aria-label="labels.previous"
        @click="move(-1)"
      >
        <ArrowIcon />
      </button>
      <div class="dots">
        <button
          v-for="(product, index) in featuredProducts"
          :key="product.id"
          class="dot"
          type="button"
          :aria-label="`${labels.offer} ${index + 1}: ${product.name}`"
          :aria-current="index === active ? 'true' : undefined"
          @click="goTo(index)"
        />
      </div>
      <button
        class="arrow arrow--next"
        type="button"
        :aria-label="labels.next"
        @click="move(1)"
      >
        <ArrowIcon />
      </button>
      <button
        v-if="hasAutoplay"
        class="arrow autoplay"
        type="button"
        :aria-label="isPaused ? labels.play : labels.pause"
        @click="isPaused = !isPaused"
      >
        <svg
          viewBox="0 0 20 20"
          fill="currentColor"
          aria-hidden="true"
        >
          <path :d="isPaused ? 'M6 3.5v13l11-6.5z' : 'M5 3.5h3.5v13H5zM11.5 3.5H15v13h-3.5z'" />
        </svg>
      </button>
    </div>
    <p
      class="visually-hidden"
      :aria-live="isPlaying ? 'off' : 'polite'"
    >
      {{ position }}
    </p>
  </section>
</template>

<style scoped>
/* Картки за краєм стрічки не розширюють сторінку; відступ лишає місце для тіні */
.featured {
  margin-inline: calc(-1 * var(--gutter));
  padding-inline: var(--gutter);
  overflow-x: clip;
}

/* Мобільний: горизонтальна прокрутка вузьких карток, дві в ширину екрана */
.slides {
  position: relative;
  display: flex;
  gap: var(--grid-gap);
  margin: -8px calc(-1 * var(--gutter));
  padding: 8px var(--gutter);
  overflow-x: auto;
  scroll-padding-inline: var(--gutter);
  scroll-snap-type: x mandatory;
  scrollbar-width: none;
}

.slides__item {
  flex: none;
  width: calc((100% - var(--grid-gap)) / 2);
  scroll-snap-align: start;
}

.slide {
  position: relative;
  height: 100%;
  border: 1px solid var(--color-card-border);
  border-radius: var(--radius-card);
  background: var(--color-card);
}

.slide__views {
  display: grid;
  height: 100%;
  border-radius: inherit;
}

.slide__view--wide {
  display: none;
}

/* Тло й рамку малює .slide */
.slide__view :deep(.card) {
  border: 0;
  background: none;
}

.controls {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 30px;
  margin-top: 24px;
}

.arrow {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  height: 36px;
  padding: 0;
  border: 1px solid currentColor;
  border-radius: var(--radius-pill);
  background: none;
  cursor: pointer;
}

.arrow svg {
  width: 12px;
  height: 12px;
}

.arrow--previous {
  width: 36px;
  color: var(--color-muted);
}

.arrow--previous svg {
  transform: scaleX(-1);
}

.arrow--next {
  width: 51px;
  color: var(--color-yellow-soft);
}

.controls .autoplay {
  position: absolute;
  right: 0;
  width: 36px;
  color: var(--color-muted);
}

.arrow:hover {
  border-color: var(--color-yellow-soft);
  background: var(--color-yellow-soft);
  color: var(--color-text-dark);
}

.arrow:active {
  border-color: var(--color-yellow-active);
  background: var(--color-yellow-active);
}

.dots {
  display: flex;
}

/* Видима крапка 12px, зона натискання 24px */
.dot {
  display: grid;
  place-items: center;
  width: 24px;
  height: 24px;
  padding: 0;
  border: 0;
  background: none;
  cursor: pointer;
}

.dot::before {
  width: 12px;
  height: 12px;
  border: 1px solid var(--color-muted);
  border-radius: 50%;
  content: '';
}

.dot:hover::before,
.dot[aria-current]::before {
  border-color: var(--color-yellow-soft);
}

.dot:active::before,
.dot[aria-current]::before {
  background: var(--color-yellow-soft);
}

/*
 * З 768 px: активна картка перша й широка. Пропорції з макета (818 і 402 px,
 * проміжок 16): широка займає дві вузькі разом із проміжком між ними.
 */
@media (min-width: 768px) {
  .slides {
    --narrow: calc((100cqi - 2 * var(--grid-gap)) / 3);
    --wide: calc(2 * var(--narrow) + var(--grid-gap));

    display: grid;
    margin: 0;
    padding: 0;
    overflow: visible;
    container-type: inline-size;
  }

  .slides__item {
    grid-area: 1 / 1;
    width: var(--narrow);
    cursor: pointer;
    translate: calc(var(--wide) + var(--grid-gap) + (var(--slot) - 1) * (var(--narrow) + var(--grid-gap)));
  }

  .slides__item[aria-current] {
    width: var(--wide);
    cursor: auto;
    translate: 0;
  }

  /* Поза стрічкою: не видно й не клікається, але доступна з клавіатури */
  .slides__item:not([data-slot='0'], [data-slot='1']) {
    pointer-events: none;
  }

  .slides__item:not([data-slot='0'], [data-slot='1']) .slide {
    opacity: 0;
  }

  .slide__views {
    position: relative;
    overflow: hidden;
  }

  /*
   * Ширина кожного вигляду стала, картка лише відкриває його через overflow:
   * текст не переноситься й не стрибає під час руху
   */
  .slide__view {
    display: block;
    grid-area: 1 / 1;
    width: calc(var(--narrow) - 2px);
    transition: opacity 0.35s ease-out var(--content-hide);
  }

  .slide__view--wide {
    width: calc(var(--wide) - 2px);
    transition-delay: 0s;
  }

  .slide__view[inert] {
    opacity: 0;
    transition: opacity var(--content-hide) ease-out;
  }

  /* Фото під час розкриття повільно «осідає» до звичайного розміру */
  .slide__view--wide :deep(.card__image) {
    transition: scale var(--photo-duration) var(--easing);
  }

  /* Знижка, назва, ціна й кнопка з'являються по черзі */
  .slide__view--wide :deep(.card__discount ~ *) {
    --first: 1;
  }

  .slide__view--wide :deep(.card__prices) {
    --order: 1;
  }

  .slide__view--wide :deep(.card__buy) {
    --order: 2;
  }

  .slides .slide__view--wide :deep(:is(.card__discount, .card__name, .card__prices, .card__buy)) {
    --delay: calc(var(--text-delay) + (var(--order, 0) + var(--first, 0)) * var(--text-stagger));

    transition:
      opacity var(--text-duration) var(--easing) var(--delay),
      translate var(--text-duration) var(--easing) var(--delay),
      transform 0.2s ease-out;
  }

  .slides .slide__view--wide :deep(.card__buy) {
    transition:
      opacity var(--buy-duration) var(--easing) var(--delay),
      translate var(--buy-duration) var(--easing) var(--delay),
      transform 0.2s ease-out;
  }

  /* Початковий стан повертається, коли вміст уже сховався */
  .slide__view--wide[inert] :deep(.card__image) {
    scale: var(--photo-scale);
    transition: scale 0s var(--content-hide);
  }

  .slides .slide__view--wide[inert] :deep(:is(.card__discount, .card__name, .card__prices)) {
    opacity: 0;
    translate: 0 var(--text-shift);
    transition:
      opacity 0s var(--content-hide),
      translate 0s var(--content-hide);
  }

  /* Кнопка широкого вигляду, доки картка неактивна: тримає місце, але невидима */
  .slides .slide__view--wide[inert] :deep(.card__buy) {
    opacity: 0;
    translate: 0 var(--buy-shift);
    pointer-events: none;
    transition:
      opacity var(--buy-hide) var(--easing),
      translate var(--buy-hide) var(--easing);
  }

  /* Час до наступного перемикання, колір активної крапки з макета */
  .slide__progress {
    position: absolute;
    right: 0;
    bottom: 0;
    left: 0;
    height: 3px;
    background: rgb(1 6 18 / 0.1);
    opacity: 0;
    transition: opacity var(--content-hide) ease-out;
  }

  .slides__item[aria-current] .slide__progress {
    opacity: 1;
  }

  .slide__progress-bar {
    display: block;
    height: 100%;
    background: var(--color-yellow-soft);
    transform: scaleX(0);
    transform-origin: left;
  }
}

@media (min-width: 1024px) {
  .slides {
    --narrow: calc((100cqi - 3 * var(--grid-gap)) / 4);
  }

  .slides__item:not([data-slot='0'], [data-slot='1'])[data-slot='2'] {
    pointer-events: auto;
  }

  .slides__item[data-slot='2'] .slide {
    opacity: 1;
  }

  .controls {
    gap: 58px;
    margin-top: 48px;
  }

  .arrow {
    height: 54px;
    border-width: 1.5px;
  }

  .arrow svg {
    width: 20px;
    height: 20px;
  }

  .arrow--previous,
  .controls .autoplay {
    width: 54px;
  }

  .arrow--next {
    width: 76px;
  }
}
</style>
