<script setup>
import { useTemplateRef } from 'vue'
import banner375 from '../../assets/optimized/Banner_375.webp'
import banner750 from '../../assets/optimized/Banner_750.webp'
import banner1920 from '../../assets/optimized/Banner_1920.webp'
import banner2560 from '../../assets/optimized/Banner_2560.webp'
import banner4840 from '../../assets/optimized/Banner_4840.webp'
import titleImage from '../../assets/optimized/Title.webp'
import HeroBursts from './HeroBursts.vue'
import { hero } from '../data/content.js'
import { SPARK_COUNT, useTitleShine } from '../composables/useTitleShine.js'
import { useHeroAnimation } from '../composables/useHeroAnimation.js'
import { useWideImage } from '../composables/useWideImage.js'

useHeroAnimation(useTemplateRef('banner'))
useTitleShine(useTemplateRef('title'))
const { pageLoaded, wideMedia } = useWideImage()
</script>

<template>
  <section
    ref="banner"
    class="hero"
    aria-labelledby="hero-title"
  >
    <picture>
      <source
        v-if="pageLoaded"
        :media="wideMedia"
        :srcset="banner4840"
        width="4840"
        height="897"
      >
      <source
        media="(min-width: 1921px)"
        :srcset="banner2560"
        width="2560"
        height="897"
      >
      <source
        media="(min-width: 600px)"
        :srcset="banner1920"
        width="1920"
        height="897"
      >
      <img
        class="hero__image"
        :src="banner375"
        :srcset="`${banner375} 375w, ${banner750} 750w`"
        sizes="100vw"
        width="750"
        height="1236"
        :alt="hero.imageAlt"
        fetchpriority="high"
      >
    </picture>
    <HeroBursts />
    <div class="hero__text">
      <h1
        id="hero-title"
        ref="title"
        class="hero__title"
        data-hero="text"
      >
        <img
          class="hero__title-image"
          :src="titleImage"
          width="581"
          height="370"
          :alt="hero.titleAlt"
        >
        <span
          class="shine"
          :style="{ maskImage: `url(${titleImage})` }"
          aria-hidden="true"
        >
          <span class="shine__auto">
            <span class="shine__band" />
          </span>
          <span class="shine__spot" />
          <span
            v-for="spark in SPARK_COUNT"
            :key="spark"
            class="shine__spark"
          />
        </span>
      </h1>
      <p
        class="hero__subtitle"
        data-hero="text"
      >
        {{ hero.subtitle }}
      </p>
    </div>
  </section>
</template>

<style scoped>
/*
 * --u — один піксель макета. Усі розміри й відступи тексту в ньому, тому між
 * розмірами макета текст змінюється плавно, разом із картинкою банера.
 */
.hero {
  position: relative;
  aspect-ratio: 375 / 618;
  background: var(--color-ticker);
  overflow: hidden;
}

/* Над світлом курсора. Контейнер саме тут: на .hero він замкнув би z-index у собі */
.hero__text {
  position: absolute;
  inset: 0;
  z-index: 2;
  container-type: inline-size;
}

.hero__text > * {
  --u: calc(100cqw / 375);
}

.hero__image {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
}

/* Макет 375: x 55, y 54, 264 × 168 */
.hero__title {
  position: absolute;
  top: calc(54 * var(--u));
  left: calc(50% - 132.5 * var(--u));
  width: calc(264 * var(--u));
  aspect-ratio: 581 / 370;
}

.hero__title-image {
  width: 100%;
  height: 100%;
}

/*
 * Макет 375: 14px, y 236–270. Прив'язано до центру підпису: на вузьких екранах
 * текст не дрібніший за 12px і росте від центру в обидва боки
 */
.hero__subtitle {
  position: absolute;
  top: calc(253.12 * var(--u));
  left: calc(50% - 0.5 * var(--u));
  font-size: max(12px, 14 * var(--u));
  font-weight: 600;
  line-height: 1.2083;
  text-align: center;
  text-transform: uppercase;
  white-space: pre;
  translate: -50% -50%;
}

/* ── Блиск: видно лише там, де непрозорий сам заголовок ── */
.shine {
  position: absolute;
  inset: 0;
  overflow: hidden;
  mask-size: 100% 100%;
  pointer-events: none;
}

.shine__auto {
  position: absolute;
  inset: 0;
  transition: opacity 0.4s ease;
}

.shine__band {
  position: absolute;
  inset: 0 auto 0 0;
  width: 45%;
  background: linear-gradient(
    115deg,
    transparent 22%,
    rgb(255 250 235 / 0.25) 38%,
    rgb(255 255 255 / 0.62) 50%,
    rgb(255 250 235 / 0.25) 62%,
    transparent 78%
  );
  transform: translateX(-105%);
  animation: title-shine 4s ease-in-out 1.2s infinite paused;
}

.shine--visible .shine__band {
  animation-play-state: running;
}

/* Положення й появу під курсором задає useTitleShine.js */
.shine__spot {
  position: absolute;
  top: 0;
  left: 0;
  width: 44%;
  aspect-ratio: 1;
  margin: -22% 0 0 -22%;
  background: radial-gradient(
    closest-side,
    rgb(255 255 255 / 0.55),
    rgb(255 250 235 / 0.3) 35%,
    transparent
  );
  opacity: 0;
  transition: opacity 0.3s ease;
}

.shine--cursor .shine__auto {
  opacity: 0;
}

.shine--cursor .shine__spot {
  opacity: 1;
}

.shine__spark {
  position: absolute;
  top: 0;
  left: 0;
  width: 9%;
  aspect-ratio: 1;
  margin: -4.5% 0 0 -4.5%;
  background: #fff;
  clip-path: polygon(50% 0, 58% 42%, 100% 50%, 58% 58%, 50% 100%, 42% 58%, 0 50%, 42% 42%);
  opacity: 0;
}

@keyframes title-shine {
  80%,
  100% {
    transform: translateX(230%);
  }
}

@media (prefers-reduced-motion: reduce) {
  .shine {
    display: none;
  }
}

@media (min-width: 600px) {
  .hero {
    aspect-ratio: 1920 / 897;
  }

  .hero__text > * {
    --u: calc(100cqw / 1920);
  }

  /* Макет 1920: x 669, y 148, 581 × 370. На 2560 і 4840 той самий зсув від центру */
  .hero__title {
    top: calc(148 * var(--u));
    left: calc(50% - 291 * var(--u));
    width: calc(581 * var(--u));
  }

  /* Макет 1920: 24px, y 542–600 */
  .hero__subtitle {
    top: calc(571 * var(--u));
    font-size: max(12px, 24 * var(--u));
  }
}

/* Від 1920 до 4840 банер лише відкриває більше країв, розмір сцени сталий */
@media (min-width: 1921px) {
  .hero {
    aspect-ratio: auto;
    height: 897px;
  }

  .hero__text > * {
    --u: 1px;
  }
}

/* Ширше за макет банер росте цілим */
@media (min-width: 4841px) {
  .hero {
    aspect-ratio: 4840 / 897;
    height: auto;
  }

  .hero__text > * {
    --u: calc(100cqw / 4840);
  }
}
</style>
