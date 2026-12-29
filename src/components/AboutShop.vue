<script setup>
import { useTemplateRef } from 'vue'
import { useWordReveal } from '../composables/useWordReveal.js'
import { about, brands, headings, labels, pickup } from '../data/content.js'

useWordReveal(useTemplateRef('text'))
</script>

<template>
  <section
    class="about"
    :aria-label="headings.about"
  >
    <p
      ref="text"
      class="about__text"
    >
      {{ about }}
    </p>
    <div class="about__details">
      <p class="about__pickup">
        {{ pickup }}
      </p>
      <ul
        class="brands"
        :aria-label="labels.brands"
      >
        <li
          v-for="brand in brands"
          :key="brand"
          class="brands__item"
        >
          {{ brand }}
        </li>
      </ul>
    </div>
  </section>
</template>

<style scoped>
.about {
  display: grid;
  justify-items: center;
  gap: 56px;
  text-align: center;
}

.about__text {
  max-width: 1000px;
  font-size: 0.875rem;
  font-weight: 500;
  line-height: 1.2;
}

.about__details {
  display: grid;
  justify-items: center;
  gap: 32px;
}

.about__pickup {
  font-size: 0.75rem;
  line-height: 1.25;
  white-space: pre-line;
}

.brands {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 4px;
}

.brands__item {
  padding: 8px 16px;
  border-radius: 8px;
  background: var(--color-card);
  font-size: 0.75rem;
  line-height: 1.25;
}

@media (min-width: 768px) {
  .about {
    gap: 64px;
  }

  .about__text {
    font-size: 1.5rem;
  }

  .about__details {
    gap: 48px;
  }

  .about__pickup {
    font-size: 1rem;
    line-height: 1.3;
  }

  .brands {
    gap: 8px;
  }

  .brands__item {
    font-size: 1rem;
  }
}

@media (min-width: 1024px) {
  .about {
    gap: 96px;
  }

  .about__text {
    font-size: 1.75rem;
  }
}
</style>
