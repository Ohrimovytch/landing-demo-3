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
        <p class="benefit__value">
          {{ benefit.value }}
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
  gap: 8px;
}

.benefit {
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 24px;
  min-height: 177px;
  padding: 24px;
  border-radius: var(--radius-panel);
  background: var(--color-gold);
  color: var(--color-card);
  transition:
    background-color 0.25s ease,
    box-shadow 0.25s ease;
}

.benefit__value {
  font-size: 2.25rem;
  font-weight: 600;
  line-height: 1.219;
  white-space: nowrap;
}

/* Переноси рядків, як у макеті */
.benefit__text {
  line-height: 1.3;
  white-space: pre-line;
}

@media (hover: hover) {
  .benefit:hover {
    background: var(--color-gold-hover);
    box-shadow: inset 0 0 0 1px rgb(119 65 16 / 0.45);
  }
}

@media (min-width: 768px) {
  .benefits {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 24px;
  }

  .benefit {
    min-height: 246px;
  }
}

@media (min-width: 1280px) {
  .benefits {
    grid-template-columns: repeat(4, minmax(0, 1fr));
  }
}
</style>
