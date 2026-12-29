<script setup>
import BuyIcon from './BuyIcon.vue'
import ProductCard from './ProductCard.vue'
import { headings, labels } from '../data/content.js'
import { allPromotionsUrl } from '../data/links.js'
import { recommendedProducts } from '../data/products.js'
</script>

<template>
  <section aria-labelledby="recommended-title">
    <h2
      id="recommended-title"
      class="section-heading"
    >
      {{ headings.recommended }}
    </h2>
    <ul class="grid">
      <li
        v-for="product in recommendedProducts"
        :key="product.id"
      >
        <ProductCard :product="product" />
      </li>
    </ul>
    <a
      class="all-promotions"
      :href="allPromotionsUrl"
      target="_blank"
      rel="noopener noreferrer"
    >
      <BuyIcon />
      {{ labels.allPromotions }}
      <span class="visually-hidden">{{ labels.newTab }}</span>
    </a>
  </section>
</template>

<style scoped>
.grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: var(--grid-gap);
}

.all-promotions {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  height: 48px;
  margin: 24px auto 0;
  padding-inline: 24px;
  border: 1px solid var(--color-blue);
  border-radius: 8px;
  color: var(--color-blue);
  font-weight: 600;
  text-decoration: none;
}

.all-promotions:hover {
  background: var(--color-blue);
  color: var(--color-text);
}

.all-promotions:active {
  border-color: var(--color-blue-hover);
  background: var(--color-blue-hover);
  color: var(--color-text);
}

@media (min-width: 768px) {
  .all-promotions {
    width: fit-content;
    margin-top: 48px;
  }
}

@media (min-width: 1024px) {
  .grid {
    grid-template-columns: repeat(4, minmax(0, 1fr));
  }
}
</style>
