<script setup>
import { benefits, headings } from '../data/content.js'
</script>

<template>
  <section :aria-label="headings.benefits">
    <ul class="benefits">
      <li
        v-for="benefit in benefits"
        :key="benefit.id"
        class="benefit"
      >
        <p class="benefit__metric">
          <span class="benefit__value">{{ benefit.value }}</span>
          {{ ' ' }}
          <span class="benefit__unit">{{ benefit.unit }}</span>
        </p>
        <p class="benefit__text">
          {{ benefit.text }}
        </p>
      </li>
    </ul>
  </section>
</template>

<style scoped>
.benefits {
  display: grid;
  gap: var(--grid-gap);
}

.benefit {
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 48px;
  min-height: 165px;
  padding: 32px 16px;
  border-radius: var(--radius-panel);
  background: var(--color-panel);
}

.benefit__metric {
  display: flex;
  align-items: baseline;
  gap: 12px;
  font-family: var(--font-display);
  font-weight: 600;
  line-height: 0.8;
}

.benefit__value {
  font-size: 2.75rem;
  white-space: nowrap;
}

.benefit__unit {
  font-size: 0.875rem;
  text-transform: uppercase;
}

.benefit__text {
  max-width: 24em;
  font-family: var(--font-accent);
  font-size: 0.875rem;
  font-weight: 500;
}

@media (min-width: 768px) {
  .benefits {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .benefit {
    min-height: 220px;
    padding: 40px;
  }

  .benefit__value {
    font-size: 3.75rem;
  }

  .benefit__unit {
    font-size: 1.125rem;
  }

  .benefit__text {
    max-width: 16em;
    font-size: 1rem;
  }
}

/* Картки ще вузькі: з повним розміром «VAT UE FAKTURY» заходить у відступ */
@media (min-width: 768px) and (max-width: 823.98px) {
  .benefit__value {
    font-size: 3.125rem;
  }
}

@media (min-width: 1440px) {
  .benefits {
    grid-template-columns: 342fr 464fr 342fr 464fr;
  }
}
</style>
