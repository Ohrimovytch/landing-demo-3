import { onBeforeUnmount, onMounted } from 'vue'
import { LIGHT_COLORS, treeLights, treeStar } from '../data/treeLights.js'
import { trackCursor } from './useLightsCursor.js'
import '../styles/tree-lights.css'

// ── Налаштування хвилі (час у секундах) ──
// Скільки точка розгоряється
const RISE = 1.4
// Скільки точка гасне
const FALL = 1.8
// За скільки хвиля проходить усю гірлянду; потім починається знову від зірки
const CYCLE = 9.5
// Найменша яскравість точок і зірки: 0 — зовсім гаснуть, 1 — не змінюються
const MIN_OPACITY = 0.12
// У скільки разів збільшується сяйво зірки на піку
const STAR_SCALE = 1.06
// Пульсація точки на піку: у скільки разів більшає, скільки ударів і тривалість одного.
// PULSE_BEAT не менше 0.34, щоб не було понад 3 удари на секунду
const PULSE_SCALE = 1.08
const PULSE_BEATS = 2
const PULSE_BEAT = 0.6

const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)'

const EASING = 'ease-in-out'
const LIGHT_FRAMES = [
  { offset: 0, opacity: MIN_OPACITY, easing: EASING },
  { offset: RISE / CYCLE, opacity: 1, easing: EASING },
  { offset: (RISE + FALL) / CYCLE, opacity: MIN_OPACITY },
  { offset: 1, opacity: MIN_OPACITY },
]
// Зірка розгоряється на старті хвилі й гасне до кінця циклу
const STAR_FRAMES = [
  { offset: 0, opacity: MIN_OPACITY, transform: 'scale(1)', easing: EASING },
  { offset: RISE / CYCLE, opacity: 1, transform: `scale(${STAR_SCALE})`, easing: EASING },
  { offset: 1, opacity: MIN_OPACITY, transform: 'scale(1)' },
]

// Лише розмір: яскравість веде хвиля. Перший удар збігається з піком
const PULSE_START = RISE - PULSE_BEAT / 2
const PULSE_FRAMES = [
  { offset: 0, transform: 'scale(1)' },
  ...Array.from({ length: PULSE_BEATS }, (_, beat) => [
    { offset: (PULSE_START + beat * PULSE_BEAT) / CYCLE, transform: 'scale(1)', easing: EASING },
    {
      offset: (PULSE_START + (beat + 0.5) * PULSE_BEAT) / CYCLE,
      transform: `scale(${PULSE_SCALE})`,
      easing: EASING,
    },
  ]).flat(),
  { offset: (PULSE_START + PULSE_BEATS * PULSE_BEAT) / CYCLE, transform: 'scale(1)' },
  { offset: 1, transform: 'scale(1)' },
]

function createElement(tag, className) {
  const element = document.createElement(tag)
  element.className = className
  return element
}

function place(element, { x, y, size }) {
  element.style.setProperty('--x', x)
  element.style.setProperty('--y', y)
  element.style.setProperty('--size', size)
  return element
}

function createLight(light, className) {
  const element = place(createElement('i', className), light)
  element.style.setProperty('--color', LIGHT_COLORS[light.color])
  return element
}

function animate(element, frames, delay) {
  return element.animate(frames, {
    duration: CYCLE * 1000,
    delay: delay * 1000,
    iterations: Infinity,
    // До своєї черги точка тримає найменшу яскравість
    fill: 'backwards',
  })
}

/**
 * Хвиля світла вздовж гірлянди й сяйво зірки на ялинці банера. Щоб вимкнути,
 * приберіть виклик у PageHero.vue: шар додається лише звідси.
 */
export function useTreeLights(heroRef) {
  const reducedMotion = window.matchMedia(REDUCED_MOTION_QUERY)

  let layer = null
  let lights = []
  let stopCursor = null
  let star = null
  let animations = []
  let observer = null
  let isVisible = true

  function stop() {
    animations.forEach((animation) => animation.cancel())
    animations = []
  }

  // Без анімацій світло статичне
  function start() {
    stop()
    if (reducedMotion.matches) return

    const step = CYCLE / treeLights.length
    animations = [
      animate(star, STAR_FRAMES, 0),
      ...lights.flatMap((element, index) => {
        const delay = treeLights[index].order * step
        return [animate(element, LIGHT_FRAMES, delay), animate(element, PULSE_FRAMES, delay)]
      }),
    ]
    updatePlayback()
  }

  // Поза екраном хвиля стоїть на паузі
  function updatePlayback() {
    animations.forEach((animation) => (isVisible ? animation.play() : animation.pause()))
  }

  onMounted(() => {
    const hero = heroRef.value
    layer = createElement('div', 'hero__lights')
    layer.setAttribute('aria-hidden', 'true')
    lights = treeLights.map((light) => createLight(light, 'hero__light'))
    // Друге сяйво над кожною точкою: його вмикає курсор, тож хвиля під ним не змінюється
    const cursorLights = treeLights.map((light) => ({
      x: light.x,
      y: light.y,
      element: createLight(light, 'hero__light hero__light--cursor'),
    }))
    star = place(createElement('i', 'hero__light hero__light--star'), treeStar)
    layer.append(...lights, ...cursorLights.map(({ element }) => element), star)
    // Над фоном, але під конфеті й товарами
    hero.querySelector('picture').after(layer)
    stopCursor = trackCursor(hero, layer, cursorLights)

    start()
    reducedMotion.addEventListener('change', start)
    observer = new IntersectionObserver(([entry]) => {
      isVisible = entry.isIntersecting
      updatePlayback()
    })
    observer.observe(hero)
  })

  onBeforeUnmount(() => {
    reducedMotion.removeEventListener('change', start)
    observer?.disconnect()
    stopCursor?.()
    stop()
    layer?.remove()
  })
}
