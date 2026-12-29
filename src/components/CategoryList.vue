<script setup>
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
            class="category__image"
            :src="category.image"
            :alt="category.alt"
            width="238"
            height="249"
            loading="lazy"
          >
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
  align-items: center;
  justify-content: space-between;
  gap: 4px;
  height: 64px;
  padding: 8px 10px 8px 14px;
  border: 1px solid var(--color-pill-border);
  border-radius: 115px;

  /* Градієнт окремо від кольору: він не інтерполюється, плавно змінюється лише колір */
  background-color: var(--pill-bg);
  background-image: radial-gradient(
    66.32% 101.15% at 76.58% 54.25%,
    rgb(28 10 12 / 0.45) 0%,
    rgb(65 39 42 / 0) 100%
  );
  font-family: var(--font-display);
  font-size: clamp(0.75rem, 3.6vw, 0.875rem);
  font-weight: 700;
  text-decoration: none;
  transition: background-color 0.25s ease;
}

@media (hover: hover) {
  .category:hover {
    background-color: var(--pill-bg-hover);
  }
}

.category:active {
  border-color: var(--color-yellow-soft);
}

.category__image {
  flex: none;
  width: auto;
  height: 100%;
}

/* Щоб «Akumulatory» не впиралося в зображення */
@media (max-width: 389.98px) {
  .category {
    padding: 8px 8px 8px 12px;
  }
}

@media (min-width: 768px) {
  .categories {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }

  .category {
    gap: 8px;
    height: 92px;
    padding: 10px 24px;
    font-size: 1rem;
  }
}

@media (min-width: 1440px) {
  .categories {
    grid-template-columns: repeat(6, minmax(0, 1fr));
  }

  .category {
    padding: 12px 20px 12px 24px;
  }
}

/* Шість кнопок у ряд, доки контейнер не досяг повної ширини */
@media (min-width: 1440px) and (max-width: 1535.98px) {
  .category {
    padding: 12px 16px 12px 20px;
  }
}
</style>
