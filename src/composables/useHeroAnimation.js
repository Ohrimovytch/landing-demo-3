import { onBeforeUnmount, onMounted } from 'vue'
import '../styles/hero-animation.css'

const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)'

// Зсув знизу, px; тривалість появи й затримка підпису після заголовка, мс
const TEXT = { y: 24, duration: 800, stagger: 350, easing: 'cubic-bezier(0.333, 1, 0.667, 1)' }

/**
 * Поява заголовка й підпису банера. Щоб вимкнути, приберіть виклик у PageHero.vue:
 * розмітка без нього має фінальний вигляд.
 */
export function useHeroAnimation(heroRef) {
  const reducedMotion = window.matchMedia(REDUCED_MOTION_QUERY)

  let hero = null
  let animations = []
  let stopped = false

  function play() {
    const text = [...hero.querySelectorAll('[data-hero="text"]')]

    hero.classList.replace('hero--pending', 'hero--animating')
    // fill: 'backwards' тримає рядок прихованим до його черги, тож блимання немає
    animations = text.map((element, index) =>
      element.animate(
        [
          { opacity: 0, transform: `translateY(${TEXT.y}px)` },
          { opacity: 1, transform: 'translateY(0)' },
        ],
        {
          duration: TEXT.duration,
          delay: index * TEXT.stagger,
          easing: TEXT.easing,
          fill: 'backwards',
        },
      ),
    )
    animations.at(-1).onfinish = () => hero.classList.remove('hero--animating')
  }

  // Текст одразу у фінальному стані
  function finishText() {
    stopped = true
    hero.classList.remove('hero--pending', 'hero--animating')
    animations.forEach((animation) => animation.cancel())
    animations = []
  }

  function onReducedMotionChange() {
    if (reducedMotion.matches) finishText()
  }

  onMounted(async () => {
    hero = heroRef.value
    reducedMotion.addEventListener('change', onReducedMotionChange)
    if (reducedMotion.matches) return

    hero.classList.add('hero--pending')

    // Помилка завантаження одного зображення не має лишити текст прихованим
    await Promise.allSettled([...hero.querySelectorAll('img')].map((img) => img.decode()))
    await document.fonts.ready
    if (!stopped) play()
  })

  onBeforeUnmount(() => {
    reducedMotion.removeEventListener('change', onReducedMotionChange)
    finishText()
  })
}
