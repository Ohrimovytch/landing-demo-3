import { buildCycle } from './burstSchedule.js'

// ── Вигляд одного вибуху (час у секундах). Коли який стартує — у burstSchedule.js ──
// Тривалість вибуху: від і до, для великих і малих окремо
const LIFE = { big: [2.9, 3.4], small: [2.2, 2.8] }
// Поява ядра з центру
const GROW = 0.7
// На скільки хвиля відстає від ядра, до якого розміру доростає і наскільки її видно
const RING = { delay: 0.12, scale: 1.15, opacity: 0.6 }
const START_SCALE = 0.15
// Кінцевий розмір вибуху
const SIZE = [0.88, 1.08]
// Сповзання вниз, px, і найбільший поворот, градуси
const FALL = [12, 20]
const TURN = 3
// Яскравість ядра під час згасання: кілька плавних мерехтінь. Одне мерехтіння — два кроки
// по (LIFE − 1.25) / 5 с, тобто щонайменше 0.38 с, тож менше трьох на секунду
const TWINKLE = [0.8, 0.45, 0.66, 0.27, 0.4, 0]
const HALO_OPACITY = 0.7
const LIGHT_OPACITY = 0.25
// У залпі світла більше, тож спалах кожного вибуху тьмяніший: частка від поодинокого
const SALVO_DIM = { core: 0.9, glow: 0.6 }
// Пауза перед першим залпом
const FIRST_DELAY = 0.4
// Скільки останніх поодиноких вибухів пам'ятати, щоб не повторювалися
const MEMORY = 24

const EASE_OUT = 'cubic-bezier(0.15, 0.75, 0.3, 1)'
const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)'

// Число від 0 до 1, стале для кожного вибуху; seed дає незалежні числа для різних властивостей
const vary = (index, seed) => ((index + 1) * 0.618 + seed * 0.377) % 1
const between = ([min, max], share) => min + (max - min) * share

function describe(burst, index, isBig) {
  const turn = vary(index, 5) * 2 - 1
  return {
    ...burst,
    id: index,
    life: between(isBig ? LIFE.big : LIFE.small, vary(index, 1)),
    size: between(SIZE, vary(index, 3)),
    fall: between(FALL, vary(index, 4)),
    // Не менше градуса в той чи інший бік
    turn: Math.sign(turn) * (1 + Math.abs(turn) * (TURN - 1)),
  }
}

function describeAll(bursts) {
  const byArea = bursts.map((_, index) => index).sort((a, b) => bursts[b].area - bursts[a].area)
  const big = byArea.slice(0, bursts.length <= 6 ? 3 : 4)
  return bursts.map((burst, index) => describe(burst, index, big.includes(index)))
}

// Вузький екран обрізає сцену з боків: вибухи поза кадром у розклад не потрапляють
function isInFrame({ light }) {
  const { left, width } = light.getBoundingClientRect()
  const center = left + width / 2
  return center > 0 && center < window.innerWidth
}

// Повертає анімації одного вибуху; перша триває найдовше
function explode({ element, light, life, size, fall, turn }, isSalvo) {
  const { core: coreDim, glow } = isSalvo ? SALVO_DIM : { core: 1, glow: 1 }
  const haloOpacity = HALO_OPACITY * glow
  const at = (time) => time / life
  const run = (target, frames) =>
    target.animate(frames, { duration: life * 1000 })
  const [core, ring, halo] = ['core', 'ring', 'halo'].map((name) =>
    element.querySelector(name === 'halo' ? '.burst__halo' : `.burst__image--${name}`),
  )
  const calm = GROW + 0.3
  const step = (life - 0.25 - calm) / (TWINKLE.length - 1)
  const rest = `translateY(0) rotate(0deg) scale(${size})`

  return [
    // Увесь вибух: після піку сповзає й повертається
    run(element, [
      { offset: 0, transform: rest },
      { offset: at(GROW), transform: rest, easing: 'ease-in' },
      { offset: 1, transform: `translateY(${fall}px) rotate(${turn}deg) scale(${size})` },
    ]),
    // Ядро
    run(core, [
      { offset: 0, transform: `scale(${START_SCALE})`, easing: EASE_OUT },
      { offset: at(GROW), transform: 'scale(1)' },
      { offset: 1, transform: 'scale(1)' },
    ]),
    run(core, [
      { offset: 0, opacity: 0, easing: 'ease-out' },
      { offset: at(0.15), opacity: coreDim },
      { offset: at(GROW), opacity: coreDim, easing: 'ease-in-out' },
      ...TWINKLE.map((opacity, index) => ({
        offset: at(calm + index * step),
        opacity: opacity * coreDim,
        easing: 'ease-in-out',
      })),
      { offset: 1, opacity: 0 },
    ]),
    // Хвиля: слідом за ядром, далі повільно розходиться й гасне останньою
    run(ring, [
      { offset: 0, transform: `scale(${START_SCALE})` },
      { offset: at(RING.delay), transform: `scale(${START_SCALE})`, easing: EASE_OUT },
      { offset: at(RING.delay + GROW + 0.2), transform: 'scale(1.07)', easing: 'ease-out' },
      { offset: 1, transform: `scale(${RING.scale})` },
    ]),
    run(ring, [
      { offset: 0, opacity: 0 },
      { offset: at(RING.delay), opacity: 0, easing: 'ease-out' },
      { offset: at(RING.delay + 0.25), opacity: RING.opacity },
      { offset: at(RING.delay + GROW), opacity: RING.opacity, easing: 'ease-in-out' },
      { offset: 1, opacity: 0 },
    ]),
    // Сяйво: спалахує, раз пульсує і гасне
    run(halo, [
      { offset: 0, opacity: 0, transform: 'scale(0.35)', easing: 'ease-out' },
      { offset: at(0.4), opacity: haloOpacity, transform: 'scale(1)', easing: 'ease-in-out' },
      { offset: at(1), opacity: haloOpacity * 0.55, transform: 'scale(1.05)', easing: 'ease-in-out' },
      { offset: at(1.45), opacity: haloOpacity * 0.72, transform: 'scale(1.12)', easing: 'ease-in-out' },
      { offset: 1, opacity: 0, transform: 'scale(1.2)' },
    ]),
    // Відблиск на сцені
    run(light, [
      { offset: 0, opacity: 0, easing: 'ease-in-out' },
      { offset: at(0.55), opacity: LIGHT_OPACITY * glow, easing: 'ease-in-out' },
      { offset: at(2), opacity: 0 },
      { offset: 1, opacity: 0 },
    ]),
  ]
}

/**
 * Салют на банері: цикли «залп — поодинокі вибухи», щоразу інші. Анімуються лише transform і opacity,
 * а шари в пам'яті браузера є тільки в тих вибухів, що саме горять.
 */
export function useBurstShow() {
  const reducedMotion = window.matchMedia(REDUCED_MOTION_QUERY)
  const active = new Set()
  let bursts = []
  let isVisible = true
  // Зміна номера зупиняє старий показ
  let session = 0

  // Скасовані анімації відхиляють finished: показ завершує перевірка session
  async function track(animations) {
    animations.forEach((animation) => {
      active.add(animation)
      if (!isVisible) animation.pause()
    })
    await Promise.allSettled(animations.map((animation) => animation.finished))
    animations.forEach((animation) => active.delete(animation))
  }

  // Порожня анімація замість таймера: на паузі разом із вибухами зупиняється й відлік
  const wait = (time) => track([bursts[0].element.animate([], { duration: time * 1000 })])

  async function playCycles() {
    const own = session
    const plans = describeAll(bursts)
    let recentSingles = []
    await wait(FIRST_DELAY)
    while (own === session) {
      const inFrame = plans.filter(isInFrame)
      const { events, duration } = buildCycle(inFrame.length ? inFrame : plans, recentSingles)
      // Чекаємо по черзі, тож навіть після затримки сторінки два вибухи не стартують разом
      for (const [index, { plan, time, isSalvo }] of events.entries()) {
        track(explode(plan, isSalvo))
        await wait((events[index + 1]?.time ?? duration) - time)
        if (own !== session) return
      }
      const singles = events.filter(({ isSalvo }) => !isSalvo).map(({ plan }) => plan.id)
      recentSingles = [...recentSingles, ...singles].slice(-MEMORY)
    }
  }

  function cancel() {
    session++
    active.forEach((animation) => animation.cancel())
    active.clear()
  }

  function play() {
    cancel()
    if (!bursts.length || reducedMotion.matches) return
    playCycles()
  }

  function start(items) {
    bursts = items
    reducedMotion.addEventListener('change', play)
    play()
  }

  function stop() {
    bursts = []
    reducedMotion.removeEventListener('change', play)
    cancel()
  }

  // Поза екраном салют стоїть на паузі
  function setVisible(value) {
    isVisible = value
    active.forEach((animation) => (value ? animation.play() : animation.pause()))
  }

  return { start, stop, setVisible }
}
