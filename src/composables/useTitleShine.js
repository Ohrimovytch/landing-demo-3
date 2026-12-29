import { onBeforeUnmount, onMounted } from 'vue'

// ── Блик під курсором ──
// За скільки мс блик майже наздоганяє курсор
const FOLLOW_DURATION = 260

// ── Іскри навколо курсора ──
export const SPARK_COUNT = 4
// Пауза між іскрами, мс. Не менше 340, щоб не було понад 3 мерехтіння на секунду
const SPARK_INTERVAL = 380
const SPARK_DURATION = 900
// Найбільша відстань іскри від курсора, частка ширини заголовка
const SPARK_RADIUS = 0.13

const MOUSE_QUERY = '(hover: hover) and (pointer: fine)'
const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)'

/**
 * «Диско-куля» на заголовку. Автоматичний блик рухає CSS у PageHero.vue, тут —
 * пауза поза екраном, а для миші ще й блик з іскрами під курсором.
 * Змінюються лише transform і opacity.
 */
export function useTitleShine(titleRef) {
  const mouse = window.matchMedia(MOUSE_QUERY)
  const reducedMotion = window.matchMedia(REDUCED_MOTION_QUERY)

  let title = null
  let shine = null
  let spot = null
  let sparks = []
  let observer = null

  // Координати в межах заголовка, px
  let cursor = null
  let position = null
  let frame = 0
  let lastTime = 0
  let lastSpark = -SPARK_INTERVAL
  let nextSpark = 0

  function addSpark(time) {
    lastSpark = time
    const spark = sparks[nextSpark]
    nextSpark = (nextSpark + 1) % sparks.length
    const angle = Math.random() * 2 * Math.PI
    const distance = Math.sqrt(Math.random()) * SPARK_RADIUS * title.clientWidth
    const x = cursor.x + Math.cos(angle) * distance
    const y = cursor.y + Math.sin(angle) * distance
    const move = `translate(${x}px, ${y}px)`
    spark.animate(
      [
        { opacity: 0, transform: `${move} scale(0.3)` },
        { opacity: 1, transform: `${move} scale(1) rotate(20deg)` },
        { opacity: 0, transform: `${move} scale(0.3) rotate(40deg)` },
      ],
      { duration: SPARK_DURATION, easing: 'ease-in-out' },
    )
  }

  function update(time) {
    const change = 1 - Math.exp((-3 * Math.max(0, time - lastTime)) / FOLLOW_DURATION)
    lastTime = time
    position.x += (cursor.x - position.x) * change
    position.y += (cursor.y - position.y) * change
    spot.style.transform = `translate(${position.x}px, ${position.y}px)`
    if (time - lastSpark >= SPARK_INTERVAL) addSpark(time)
    frame = requestAnimationFrame(update)
  }

  function onMove(event) {
    if (event.pointerType !== 'mouse') return
    const box = title.getBoundingClientRect()
    cursor = { x: event.clientX - box.left, y: event.clientY - box.top }
    if (frame) return
    // Блик загоряється одразу під курсором, а не приїжджає здалеку
    position = { ...cursor }
    lastTime = performance.now()
    shine.classList.add('shine--cursor')
    frame = requestAnimationFrame(update)
  }

  function onLeave() {
    cancelAnimationFrame(frame)
    frame = 0
    shine.classList.remove('shine--cursor')
  }

  function toggle() {
    title.removeEventListener('pointermove', onMove)
    title.removeEventListener('pointerleave', onLeave)
    onLeave()
    if (!mouse.matches || reducedMotion.matches) return
    title.addEventListener('pointermove', onMove, { passive: true })
    title.addEventListener('pointerleave', onLeave)
  }

  onMounted(() => {
    title = titleRef.value
    shine = title.querySelector('.shine')
    spot = shine.querySelector('.shine__spot')
    sparks = [...shine.querySelectorAll('.shine__spark')]
    observer = new IntersectionObserver(([entry]) => {
      shine.classList.toggle('shine--visible', entry.isIntersecting)
      if (!entry.isIntersecting) onLeave()
    })
    observer.observe(title)
    toggle()
    mouse.addEventListener('change', toggle)
    reducedMotion.addEventListener('change', toggle)
  })

  onBeforeUnmount(() => {
    mouse.removeEventListener('change', toggle)
    reducedMotion.removeEventListener('change', toggle)
    observer?.disconnect()
    cancelAnimationFrame(frame)
  })
}
