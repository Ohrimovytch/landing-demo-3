import { onBeforeUnmount, onMounted, ref } from 'vue'

// Файли 4840 лише для екранів від 2560px. На вужчих, навіть щільних, вони
// не додають чіткості: зображення ширше, але тієї ж висоти.
const wideMedia = '(min-width: 2560px)'

// pageLoaded стає true після події load, тобто коли перший екран уже показано
// з легшим файлом. Лише тоді варто додавати <source> із 4840.
export function useWideImage() {
  const pageLoaded = ref(false)
  const markLoaded = () => {
    pageLoaded.value = true
  }

  onMounted(() => {
    if (document.readyState === 'complete') markLoaded()
    else window.addEventListener('load', markLoaded, { once: true })
  })
  onBeforeUnmount(() => window.removeEventListener('load', markLoaded))

  return { pageLoaded, wideMedia }
}
