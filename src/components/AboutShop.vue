<script setup>
import { useTemplateRef } from 'vue'
import { useWordReveal } from '../composables/useWordReveal.js'
import { about, headings } from '../data/content.js'

useWordReveal(useTemplateRef('text'))
</script>

<template>
  <section :aria-label="headings.about">
    <p
      ref="text"
      class="about"
    >
      {{ about }}
    </p>
  </section>
</template>

<style scoped>
.about {
  max-width: 1240px;
  margin-inline: auto;
  font-family: var(--font-display);
  font-size: 1rem;
  font-weight: 500;
  line-height: 1.375;
  text-align: center;
}

@media (min-width: 768px) {
  .about {
    font-size: 1.5rem;
  }
}

@media (min-width: 1024px) {
  .about {
    font-size: 2rem;
  }
}
</style>
