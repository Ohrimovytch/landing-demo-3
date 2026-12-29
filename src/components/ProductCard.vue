<script setup>
import BuyIcon from './BuyIcon.vue'
import { labels } from '../data/content.js'

defineProps({
  product: { type: Object, required: true },
  featured: { type: Boolean, default: false },
  // Кнопку сховано стилями каруселі: Tab її оминає
  buyHidden: { type: Boolean, default: false },
})
</script>

<template>
  <article
    class="card"
    :class="{ 'card--featured': featured }"
  >
    <img
      class="card__image"
      :src="product.image"
      :alt="product.alt"
      :width="product.imageWidth"
      :height="product.imageHeight"
      loading="lazy"
    >
    <p
      v-if="featured && product.discount"
      class="card__discount"
    >
      {{ product.discount }}
    </p>
    <h3 class="card__name">
      {{ product.name }}
    </h3>
    <div class="card__footer">
      <div class="card__prices">
        <p class="card__old-price">
          <span class="visually-hidden">{{ labels.oldPrice }}</span>
          <del>{{ product.oldPrice }}</del>
        </p>
        <p class="card__price">
          <span class="visually-hidden">{{ labels.price }}</span>
          {{ product.price }}
        </p>
      </div>
      <a
        class="card__buy"
        :href="product.url"
        :tabindex="buyHidden ? -1 : undefined"
        :aria-label="`${labels.buy}: ${product.name} ${labels.newTab}`"
        target="_blank"
        rel="noopener noreferrer"
      >
        <BuyIcon />
        <span class="card__buy-text">{{ labels.buy }}</span>
      </a>
    </div>
  </article>
</template>

<style scoped>
.card {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 16px;
  height: 100%;
  padding: 15px 7px 9px;
  border: 1px solid var(--color-card-border);
  border-radius: var(--radius-card);
  background: var(--color-card);
  line-height: 1.219;
}

.card__image {
  width: 100%;
  height: 133px;
  object-fit: contain;
}

.card__discount {
  display: none;
}

.card__name {
  min-height: 3.657em;
  font-size: 0.875rem;
  font-weight: 500;
  overflow-wrap: anywhere;
}

.card__footer {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-top: auto;
}

.card__old-price {
  color: var(--color-sale);
  font-size: 0.75rem;
  font-weight: 700;
}

.card__price {
  font-size: 1.25rem;
  font-weight: 700;
  white-space: nowrap;
}

.card__buy {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  width: 46px;
  height: 40px;
  border-radius: 8px;
  background: var(--color-blue);
  color: var(--color-text);
  font-weight: 600;
  text-decoration: none;
}

.card__buy:hover {
  background: var(--color-blue-hover);
}

.card__buy:active {
  background: var(--color-blue-hover);
}

.card__buy-text {
  display: none;
}

@media (min-width: 768px) {
  .card {
    padding: 23px;
  }

  .card__image {
    height: auto;
    aspect-ratio: 353 / 399;
  }

  .card__name {
    min-height: 2.5em;
    font-size: 1rem;
    font-weight: 600;
  }

  .card__old-price {
    font-size: 0.875rem;
  }

  .card__price {
    font-size: 2rem;
  }

  .card__buy {
    width: auto;
    height: 48px;
    padding-inline: 24px;
  }

  .card__buy-text {
    display: inline;
  }

  /* Ціна й кнопка лишаються в одному рядку на вузьких картках */
  .card__footer {
    min-height: 57px;
    container-type: inline-size;
  }

  @container (max-width: 296px) {
    .card__price {
      font-size: 1.625rem;
    }

    .card__buy {
      padding-inline: 16px;
    }
  }

  @container (max-width: 246px) {
    .card__buy {
      width: 46px;
      padding: 0;
    }

    .card__buy-text {
      display: none;
    }
  }

  @container (max-width: 180px) {
    .card__price {
      font-size: 1.375rem;
    }
  }
}

@media (min-width: 768px) {
  .card--featured {
    display: grid;
    grid-template-columns: minmax(0, 285fr) minmax(0, 470fr);
    grid-template-rows: 1fr auto auto;
    gap: 40px 16px;
  }

  .card--featured .card__image {
    grid-row: 1 / -1;
    grid-column: 2;
    align-self: center;
    aspect-ratio: 470 / 528;
  }

  .card--featured .card__discount {
    display: block;
    grid-row: 1;
    grid-column: 1;
    place-self: start;
    padding: 4px 8px;
    border-radius: 4px;
    background: var(--color-sale);
    color: var(--color-card);
    font-weight: 700;
    line-height: 1.25;
  }

  .card--featured .card__name {
    grid-row: 2;
    grid-column: 1;
    font-size: clamp(1.25rem, 1.75vw, 1.75rem);
  }

  .card--featured .card__footer {
    grid-row: 3;
    grid-column: 1;
    flex-direction: column;
    align-items: flex-start;
    gap: 24px;
    container-type: normal;
  }
}

@media (min-width: 1440px) {
  .card--featured {
    row-gap: 56px;
  }
}
</style>
