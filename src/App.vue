<script setup>
import PageHero from './components/PageHero.vue'
import PageBackground from './components/PageBackground.vue'
import CategoryList from './components/CategoryList.vue'
import FeaturedSlider from './components/FeaturedSlider.vue'
import ProductGrid from './components/ProductGrid.vue'
import AboutShop from './components/AboutShop.vue'
import BenefitList from './components/BenefitList.vue'
import FaqList from './components/FaqList.vue'
import { useUiMotion } from './composables/useUiMotion.js'

useUiMotion()
</script>

<template>
  <main>
    <PageHero />
    <div class="content">
      <PageBackground />
      <div class="container content__sections">
        <CategoryList />
        <FeaturedSlider />
        <ProductGrid />
        <AboutShop />
        <BenefitList />
        <FaqList />
      </div>
    </div>
  </main>
</template>

<style scoped>
.content {
  position: relative;
}

.content__sections {
  position: relative;
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: var(--section-gap);
  padding-block: 32px 64px;
}

@media (min-width: 1024px) {
  .content__sections {
    padding-block: 64px 128px;
  }
}
</style>
