<script setup>
import ArrowIcon from './ArrowIcon.vue'
import { categories } from '../data/categories.js'
import { headings, labels } from '../data/content.js'
</script>

<template>
  <nav :aria-label="headings.categories">
    <ul class="categories">
      <li
        v-for="category in categories"
        :key="category.id"
      >
        <a
          class="category"
          :href="category.url"
          target="_blank"
          rel="noopener noreferrer"
        >
          <span class="category__name">{{ category.name }}</span>
          <span class="visually-hidden">{{ labels.newTab }}</span>
          <img
            v-if="category.image"
            class="category__media"
            :src="category.image"
            :alt="category.alt"
            width="238"
            height="249"
            loading="lazy"
          >
          <span
            v-else
            class="category__media category__media--arrow"
          >
            <span class="category__arrow">
              <ArrowIcon />
            </span>
          </span>
        </a>
      </li>
    </ul>
  </nav>
</template>

<style scoped>
.categories {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 8px;
}

.category {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  height: 100%;
  padding: 23px 7px;
  border: 1px solid var(--color-category-border);
  border-radius: 10.5px;
  background: var(--color-category);
  box-shadow:
    0 3px 7px 5px rgb(4 5 12 / 0.22),
    inset 0 7px 9px rgb(255 224 210 / 0.03);
  text-decoration: none;
  transition: border-color 0.25s ease;
}

/* Градієнт не інтерполюється, тому він проявляється через opacity */
.category::before {
  position: absolute;
  inset: 0;
  border-radius: inherit;
  background: var(--hover-glow);
  opacity: 0;
  content: '';
  pointer-events: none;
  transition: opacity 0.25s ease;
}

.category__name {
  position: relative;
  min-height: 40px;
  font-size: 1rem;
  font-weight: 700;
  line-height: 1.25;
  text-align: center;
}

.category__media {
  position: relative;
  width: 100%;
  max-width: 140px;
  height: auto;
  aspect-ratio: 220 / 231;
  object-fit: cover;
}

.category__media--arrow {
  display: grid;
  place-items: center;
}

.category__arrow {
  width: 42px;
  height: 42px;
  border: 1px solid var(--color-gold);
  border-radius: 50%;
  color: var(--color-gold);
  transition:
    background-color 0.25s ease,
    color 0.25s ease;
}

/* Рамка всередині кнопки, а поле стрілки — вся кнопка */
.category__arrow svg {
  width: calc(100% + 2px);
  max-width: none;
  margin: -1px;
}

@media (hover: hover) {
  .category:hover {
    border-color: var(--color-border-hover);
  }

  .category:hover::before {
    opacity: 1;
  }

  .category:hover .category__arrow {
    background: var(--color-gold);
    color: var(--color-faq);
  }
}

.category:active {
  border-color: var(--color-gold);
}

@media (min-width: 768px) {
  .categories {
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 24px;
  }

  .category {
    gap: 10px;
    padding: 38px 17px 36px;
    border-radius: 16px;
    box-shadow:
      0 4px 11.2px 8px rgb(4 5 12 / 0.22),
      inset 0 11px 13.1px rgb(255 224 210 / 0.03);
  }

  .category__name {
    min-height: 48px;
    font-size: 1.25rem;
    line-height: 1.2;
  }

  .category__media {
    max-width: 220px;
  }

  .category__arrow {
    width: 64px;
    height: 64px;
    border-width: 1.78px;
  }

  .category__arrow svg {
    width: calc(100% + 3.56px);
    margin: -1.78px;
  }
}

/* Шість карток у ряд */
@media (min-width: 1280px) {
  .categories {
    grid-template-columns: repeat(6, minmax(0, 1fr));
  }
}

@media (min-width: 1280px) and (max-width: 1535.98px) {
  .category {
    padding-inline: 7px;
  }

  .category__media {
    max-width: calc(100% - 20px);
  }
}
</style>
