// ── Реакція вогників ялинки на курсор ──
// Відстань від курсора, на якій вогник світить як звичайно:
// частка ширини банера, але не менше min і не більше max, px
const RADIUS = { share: 0.05, min: 60, max: 140 }
// На скільки більшає сяйво вогника просто під курсором: 0.35 = на 35%
const GROWTH = 0.35
// Час розгоряння й згасання, мс (за нього проходить 95% зміни)
const FADE_DURATION = 300

const FINE_POINTER_QUERY = '(pointer: fine)'
const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)'

function getRadius(bannerWidth) {
  return Math.min(RADIUS.max, Math.max(RADIUS.min, bannerWidth * RADIUS.share))
}

// 0 на межі радіуса, 1 під курсором, без зламів на краях
function getCloseness(distance, radius) {
  const closeness = Math.max(0, 1 - distance / radius)
  return closeness * closeness * (3 - 2 * closeness)
}

/**
 * lights: [{ x, y, element }], x і y — у відсотках від layer. Сила змінює лише opacity
 * й transform елементів. Один слухач на весь банер, розрахунок — раз на кадр.
 * Повертає функцію, що все вимикає.
 */
export function trackCursor(hero, layer, lights) {
  const finePointer = window.matchMedia(FINE_POINTER_QUERY)
  const reducedMotion = window.matchMedia(REDUCED_MOTION_QUERY)
  const levels = lights.map(() => 0)

  let cursor = null
  let frame = 0
  let lastTime = 0

  function update(time) {
    const change = 1 - Math.exp((-3 * (time - lastTime)) / FADE_DURATION)
    lastTime = time
    const box = layer.getBoundingClientRect()
    const radius = getRadius(hero.clientWidth)
    let isMoving = false

    lights.forEach(({ x, y, element }, index) => {
      const target = cursor
        ? getCloseness(Math.hypot(
          box.left + (x / 100) * box.width - cursor.x,
          box.top + (y / 100) * box.height - cursor.y,
        ), radius)
        : 0
      if (levels[index] === target) return

      const next = levels[index] + (target - levels[index]) * change
      levels[index] = Math.abs(target - next) < 0.005 ? target : next
      if (levels[index] !== target) isMoving = true
      element.style.opacity = levels[index]
      element.style.transform = `scale(${1 + GROWTH * levels[index]})`
    })
    frame = isMoving ? requestAnimationFrame(update) : 0
  }

  function schedule() {
    if (frame) return
    lastTime = performance.now()
    frame = requestAnimationFrame(update)
  }

  function onMove(event) {
    if (event.pointerType === 'touch') return
    cursor = { x: event.clientX, y: event.clientY }
    schedule()
  }

  function onLeave() {
    cursor = null
    schedule()
  }

  function toggle() {
    hero.removeEventListener('pointermove', onMove)
    hero.removeEventListener('pointerleave', onLeave)
    if (finePointer.matches && !reducedMotion.matches) {
      hero.addEventListener('pointermove', onMove, { passive: true })
      hero.addEventListener('pointerleave', onLeave)
    } else {
      onLeave()
    }
  }

  toggle()
  finePointer.addEventListener('change', toggle)
  reducedMotion.addEventListener('change', toggle)

  return () => {
    finePointer.removeEventListener('change', toggle)
    reducedMotion.removeEventListener('change', toggle)
    hero.removeEventListener('pointermove', onMove)
    hero.removeEventListener('pointerleave', onLeave)
    cancelAnimationFrame(frame)
  }
}
