<script setup>
import { faq, headings, labels } from '../data/content.js'
import { shopUrl } from '../data/links.js'

const shopName = new URL(shopUrl).hostname
const items = faq.map((item) => {
  const [before, after] = item.answer.split('{shop}')
  return { ...item, before, after }
})
</script>

<template>
  <section aria-labelledby="faq-title">
    <h2
      id="faq-title"
      class="section-heading"
    >
      {{ headings.faq }}
    </h2>
    <div class="faq">
      <details
        v-for="item in items"
        :key="item.id"
        class="faq__item"
      >
        <summary class="faq__question">
          <h3 class="faq__title">
            {{ item.question }}
          </h3>
          <span
            class="faq__icon"
            aria-hidden="true"
          />
        </summary>
        <p class="faq__answer">
          {{ item.before }}<template v-if="item.after !== undefined">
            <a
              :href="shopUrl"
              target="_blank"
              rel="noopener noreferrer"
            >{{ shopName }}<span class="visually-hidden"> {{ labels.newTab }}</span></a>{{ item.after }}
          </template>
        </p>
      </details>
    </div>
  </section>
</template>

<style scoped>
.faq {
  display: grid;
  gap: 8px;
}

.faq__item {
  border-radius: var(--radius-panel);
  background: var(--color-faq);
}

.faq__item:not([open]):hover {
  background: var(--color-faq-hover);
}

.faq__item[open] {
  background: var(--color-faq-open);
  color: var(--color-text-dark);
}

.faq__question {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 24px 16px;
  border-radius: var(--radius-panel);
  cursor: pointer;
  list-style: none;
}

.faq__question::-webkit-details-marker {
  display: none;
}

.faq__title {
  font-size: 0.875rem;
  font-weight: 600;
  line-height: 1.219;
}

.faq__icon {
  position: relative;
  flex: none;
  width: 36px;
  height: 36px;
  border: 1px solid var(--color-gold);
  border-radius: 50%;
  color: var(--color-gold);
}

.faq__icon::before,
.faq__icon::after {
  position: absolute;
  top: 50%;
  left: 50%;
  width: 17px;
  height: 1.5px;
  background: currentColor;
  content: '';
  transform: translate(-50%, -50%);
}

.faq__icon::after {
  width: 1.5px;
  height: 17px;
}

.faq__question:hover .faq__icon,
.faq__item[open] .faq__icon {
  background: var(--color-gold);
  color: var(--color-text-dark);
}

.faq__question:active .faq__icon {
  background: var(--color-gold-hover);
}

.faq__item[open] .faq__icon::after {
  display: none;
}

.faq__answer {
  position: relative;
  max-width: 948px;
  /* Між питанням і відповіддю 8px, як у макеті */
  margin-top: -16px;
  padding: 0 16px 24px;
  color: var(--color-text-answer);
  font-size: 0.875rem;
}

.faq__answer a:hover {
  text-decoration-thickness: 2px;
}

.faq__answer a:active {
  color: var(--color-blue);
}

.faq__answer a:focus-visible {
  outline-color: var(--color-text-dark);
}

@media (min-width: 768px) {
  .faq__question {
    padding-inline: 24px;
  }

  .faq__title {
    font-size: 1.25rem;
  }

  .faq__answer {
    padding-inline: 24px;
    font-size: 1rem;
  }
}
</style>
