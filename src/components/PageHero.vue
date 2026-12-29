<script setup>
import { useTemplateRef } from 'vue'
import bgMobile375 from '../../assets/optimized/hero/bg-mobile-375.webp'
import bgMobile750 from '../../assets/optimized/hero/bg-mobile-750.webp'
import productsMobile375 from '../../assets/optimized/hero/fg-products-mobile-375.webp'
import productsMobile750 from '../../assets/optimized/hero/fg-products-mobile-750.webp'
import clear1920 from '../../assets/optimized/hero/bg-1920.webp'
import clear2560 from '../../assets/optimized/hero/bg-2560.webp'
import clear4840 from '../../assets/optimized/hero/bg-4840.webp'
import products1920 from '../../assets/optimized/hero/fg-products-1920.webp'
import products2560 from '../../assets/optimized/hero/fg-products-2560.webp'
import confetti from '../../assets/optimized/hero/confetti.webp'
import confettiMobile375 from '../../assets/optimized/hero/confetti-mobile-375.webp'
import confettiMobile750 from '../../assets/optimized/hero/confetti-mobile-750.webp'
import spoolLeft from '../../assets/optimized/hero/spool-left.webp'
import spoolRight from '../../assets/optimized/hero/spool-right.webp'
import shadowLeft from '../../assets/optimized/hero/shadow-left.webp'
import shadowRight from '../../assets/optimized/hero/shadow-right.webp'
import sale from '../../assets/optimized/Sale.svg'
import { hero } from '../data/content.js'
import { useHeroAnimation } from '../composables/useHeroAnimation.js'
import { useTreeLights } from '../composables/useTreeLights.js'
import { useWideImage } from '../composables/useWideImage.js'

// До 600px котушки вже є в шарі товарів, тож окремі файли не завантажуються
const EMPTY_IMAGE = 'data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw=='
const mobileOnly = '(max-width: 599.98px)'

const bannerRef = useTemplateRef('banner')
useHeroAnimation(bannerRef)
useTreeLights(bannerRef)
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
        :srcset="clear4840"
        width="4840"
        height="897"
      >
      <source
        media="(min-width: 1921px)"
        :srcset="clear2560"
        width="2560"
        height="897"
      >
      <source
        media="(min-width: 600px)"
        :srcset="clear1920"
        width="1920"
        height="897"
      >
      <img
        class="hero__image"
        :src="bgMobile375"
        :srcset="`${bgMobile375} 375w, ${bgMobile750} 750w`"
        sizes="100vw"
        width="750"
        height="1236"
        :alt="hero.imageAlt"
        fetchpriority="high"
      >
    </picture>
    <div class="hero__scene">
      <picture>
        <source
          :media="mobileOnly"
          :srcset="`${confettiMobile375} 375w, ${confettiMobile750} 750w`"
          sizes="100vw"
          width="750"
          height="1236"
        >
        <img
          class="hero__confetti"
          :src="confetti"
          width="2128"
          height="610"
          alt=""
        >
      </picture>
      <picture>
        <source
          :media="mobileOnly"
          :srcset="`${productsMobile375} 375w, ${productsMobile750} 750w`"
          sizes="100vw"
          width="750"
          height="1236"
        >
        <source
          media="(min-width: 1921px)"
          :srcset="products2560"
          width="2560"
          height="897"
        >
        <img
          class="hero__products"
          :src="products1920"
          width="1920"
          height="897"
          alt=""
        >
      </picture>
      <div class="hero__behind-printer">
        <picture>
          <source
            :media="mobileOnly"
            :srcset="EMPTY_IMAGE"
          >
          <img
            class="hero__layer hero__shadow-left"
            :src="shadowLeft"
            width="548"
            height="216"
            alt=""
          >
        </picture>
        <picture>
          <source
            :media="mobileOnly"
            :srcset="EMPTY_IMAGE"
          >
          <img
            class="hero__layer hero__spool-left"
            :src="spoolLeft"
            width="162"
            height="202"
            alt=""
          >
        </picture>
      </div>
      <div>
        <picture>
          <source
            :media="mobileOnly"
            :srcset="EMPTY_IMAGE"
          >
          <img
            class="hero__layer hero__shadow-right"
            :src="shadowRight"
            width="165"
            height="106"
            alt=""
          >
        </picture>
        <picture>
          <source
            :media="mobileOnly"
            :srcset="EMPTY_IMAGE"
          >
          <img
            class="hero__layer hero__spool-right"
            :src="spoolRight"
            width="176"
            height="193"
            alt=""
          >
        </picture>
      </div>
    </div>
    <div class="container hero__content">
      <p
        class="hero__eyebrow"
        data-hero="text"
      >
        {{ hero.eyebrow }}
      </p>
      <h1
        id="hero-title"
        class="hero__title"
      >
        <template
          v-for="line in hero.titleLines"
          :key="line"
        >
          <span data-hero="text">{{ line }}</span>{{ ' ' }}
        </template>
      </h1>
      <img
        class="hero__sale"
        data-hero="text"
        :src="sale"
        width="302"
        height="84"
        :alt="hero.saleAlt"
      >
    </div>
  </section>
</template>

<style scoped>
.hero {
  position: relative;
  aspect-ratio: 375 / 618;
  overflow: hidden;
}

.hero__image,
.hero__confetti,
.hero__products {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.hero__scene {
  position: absolute;
  inset: 0;
}

/* Окремі котушки й тіні потрібні лише на горизонтальному банері */
.hero__layer {
  display: none;
}

.hero__content {
  position: relative;
  padding-top: 10vw;
  padding-inline: 8.5vw;
}

.hero__eyebrow {
  width: fit-content;
  padding: 0.65em 1.3em;
  border: 1px solid var(--color-yellow-soft);
  border-radius: var(--radius-pill);
  color: var(--color-yellow-soft);
  font-family: var(--font-accent);
  font-size: 3.1vw;
  font-weight: 800;
  line-height: 0.9;
  text-transform: uppercase;
}

.hero__title {
  margin-block: 5.3vw;
  font-family: var(--font-display);
  font-size: 11.4vw;
  font-weight: 700;
  line-height: 0.9;
}

.hero__title span {
  display: block;
}

.hero__sale {
  width: 38.6vw;
  height: auto;
}

@media (min-width: 600px) {
  .hero {
    aspect-ratio: 1920 / 897;
  }

  .hero__content {
    padding-top: min(8.6vw, 165px);
    padding-inline: var(--gutter);
  }

  .hero__eyebrow {
    font-size: clamp(0.6875rem, 1.1vw, 1.3125rem);
  }

  .hero__title {
    margin-block: min(2vw, 38px);
    font-size: min(4vw, 77px);
  }

  .hero__sale {
    width: min(13.7vw, 262px);
  }
}

/* Координати шарів у відсотках від банера 1920 × 897 */
@media (min-width: 600px) {
  .hero__scene {
    inset: 50% auto auto 50%;
    width: 100%;
    aspect-ratio: 1920 / 897;
    transform: translate(-50%, -50%);
  }

  /* Синя котушка стоїть за принтером: обрізаємо її по лівому краю корпусу */
  .hero__behind-printer {
    position: absolute;
    inset: 0;
    clip-path: polygon(-100% 0, 47.14% 0, 47.14% 80%, 50.6% 100%, -100% 100%);
  }

  /* Місце з макета: 242px від лівого краю сцени. Правий край виходить за сцену 1920px */
  .hero__confetti {
    inset: 0 auto auto 12.6%;
    width: 110.83%;
    height: auto;
    max-width: none;
  }

  .hero__layer {
    position: absolute;
    display: block;
    height: auto;
  }

  /* Місце шару 4840 × 897 по центру; файли містять його середину шириною 1920 або
     2560px. Там є й котушки з тінями, тож лишаємо тільки контур принтера, монітора
     та інвертора */
  .hero__products {
    inset: 0 auto auto -76.04%;
    width: 252.08%;
    height: auto;
    max-width: none;
    aspect-ratio: 4840 / 897;
    object-fit: contain;
    clip-path: polygon(
      48.86% 39.69%, 50.21% 23.86%, 56.16% 23.52%, 56.36% 29.88%, 56.36% 45.93%, 60.54% 48.27%,
      60.54% 17.28%, 66.9% 17.5%, 66.9% 61.09%, 64.36% 61.09%, 64.36% 78.6%, 62.15% 78.6%,
      62.15% 72.02%, 58.99% 72.8%, 58.99% 81.38%, 60.95% 82.72%, 57.93% 85.95%, 56.82% 82.72%,
      58.16% 81.16%, 58.16% 73.02%, 56.36% 73.58%, 56.36% 79.6%, 53.68% 82.05%, 48.86% 80.94%
    );
  }

  .hero__spool-left {
    top: 59.42%;
    left: 39.48%;
    width: 8.44%;
  }

  .hero__spool-right {
    top: 60.98%;
    left: 87.81%;
    width: 9.17%;
  }

  /* Маска лишає тінь позаду золотої кульки */
  .hero__shadow-left {
    top: 70.57%;
    left: 23.75%;
    width: 28.54%;
    opacity: 0.5;
    mask-image: radial-gradient(ellipse 4.3% 10.9% at 47.1% 56.5%, transparent 96%, #000);
  }

  .hero__shadow-right {
    top: 76.03%;
    left: 86.98%;
    width: 8.59%;
  }
}

@media (min-width: 1024px) {
  .hero__eyebrow {
    border-width: 2px;
  }
}

@media (min-width: 1921px) {
  .hero {
    aspect-ratio: auto;
    height: 897px;
  }

  /* Після 4840px фон масштабується, шари — разом із ним */
  .hero__scene {
    width: max(1920px, 39.67vw);
  }
}
</style>
