import { onBeforeUnmount, onMounted } from 'vue'
import '../styles/ui-motion.css'

// ── Поява при прокрутці ──
// Тривалість, мс
const REVEAL_DURATION = 600
// Затримка між сусідніми картками, мс
const REVEAL_STAGGER = 80
// Зсув знизу, px
const REVEAL_SHIFT = { desktop: 24, mobile: 14 }
// На скільки блок має зайти в екран, px. Менше за відступ унизу сторінки (64 px),
// інакше останній блок міг би не з'явитися
const REVEAL_MARGIN = 40
// Картки анімуються через <li>: на самих картках працює hover
const REVEAL_SELECTOR =
  '.section-heading, .categories > li, .slides > li, .grid > li, .about__pickup, .brands > li, .benefits > li, .faq'

// ── FAQ ──
// Відкриття й закриття, мс (та сама тривалість у ui-motion.css)
const FAQ_DURATION = 300

const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)'
const MOBILE_QUERY = '(max-width: 767px)'

const ROOT_CLASS = 'ui-motion'
const PENDING_CLASS = 'ui-reveal-pending'
const FAQ_OPEN_CLASS = 'ui-faq-open'
const FAQ_MOVING_CLASS = 'ui-faq-moving'

function createReveal(reducedMotion) {
  const mobile = window.matchMedia(MOBILE_QUERY)
  let pending = []
  let observer = null

  function show(element, order) {
    const shift = mobile.matches ? REVEAL_SHIFT.mobile : REVEAL_SHIFT.desktop
    element.classList.remove(PENDING_CLASS)
    element.animate(
      [
        { opacity: 0, transform: `translateY(${shift}px)` },
        { opacity: 1, transform: 'translateY(0)' },
      ],
      {
        duration: REVEAL_DURATION,
        delay: order * REVEAL_STAGGER,
        easing: 'ease-out',
        fill: 'backwards',
      },
    )
  }

  function onIntersect(entries) {
    // Черга окрема для кожної сітки
    const orders = new Map()
    const targets = entries.filter((entry) => entry.isIntersecting).flatMap(({ target }) =>
      // Стрічка каруселі з'являється цілою, разом із картками за краєм
      target.parentElement.matches('.slides') ? [...target.parentElement.children] : target,
    )
    new Set(targets).forEach((target) => {
      if (!target.classList.contains(PENDING_CLASS)) return
      const order = orders.get(target.parentElement) ?? 0
      orders.set(target.parentElement, order + 1)
      observer.unobserve(target)
      show(target, order)
    })
  }

  // Показує все одразу, без анімації
  function finish() {
    observer?.disconnect()
    pending.forEach((element) => element.classList.remove(PENDING_CLASS))
    pending = []
  }

  function start() {
    if (reducedMotion.matches) return
    // Без елементів із display: none, як-от третя картка слайдера на мобільному
    pending = [...document.querySelectorAll(REVEAL_SELECTOR)].filter(
      (element) => element.getClientRects().length > 0,
    )
    observer = new IntersectionObserver(onIntersect, {
      rootMargin: `0px 0px -${REVEAL_MARGIN}px 0px`,
    })
    pending.forEach((element) => {
      element.classList.add(PENDING_CLASS)
      observer.observe(element)
    })
  }

  return { start, finish }
}

function createFaq(reducedMotion) {
  const running = new Map()
  let list = null

  function stop(item) {
    running.get(item)?.forEach((animation) => animation.cancel())
    running.delete(item)
    item.classList.remove(FAQ_MOVING_CLASS)
  }

  function toggle(item) {
    const summary = item.querySelector('summary')
    const answer = summary.nextElementSibling
    const willOpen = !item.classList.contains(FAQ_OPEN_CLASS)
    // Повторний клік посеред руху продовжує з поточного місця
    const fromHeight = item.getBoundingClientRect().height
    const fromOpacity = item.open ? getComputedStyle(answer).opacity : 0

    stop(item)
    item.open = true
    const toHeight = (willOpen ? item : summary).getBoundingClientRect().height
    item.classList.toggle(FAQ_OPEN_CLASS, willOpen)
    item.classList.add(FAQ_MOVING_CLASS)

    const options = { duration: FAQ_DURATION, easing: 'ease-in-out', fill: 'forwards' }
    const height = item.animate(
      { height: [`${fromHeight}px`, `${toHeight}px`] },
      options,
    )
    const opacity = answer.animate({ opacity: [fromOpacity, willOpen ? 1 : 0] }, options)
    running.set(item, [height, opacity])
    height.onfinish = () => {
      item.open = willOpen
      stop(item)
    }
  }

  function onClick(event) {
    const summary = event.target.closest('summary')
    if (!summary || reducedMotion.matches) return
    event.preventDefault()
    toggle(summary.parentElement)
  }

  // Відкриття без кліку: reduced-motion або пошук на сторінці
  function onToggle({ target }) {
    if (!running.has(target)) target.classList.toggle(FAQ_OPEN_CLASS, target.open)
  }

  function start() {
    list = document.querySelector('.faq')
    list?.addEventListener('click', onClick)
    list?.addEventListener('toggle', onToggle, true)
  }

  function finish() {
    list?.removeEventListener('click', onClick)
    list?.removeEventListener('toggle', onToggle, true)
    ;[...running.keys()].forEach(stop)
  }

  return { start, finish }
}

/**
 * Плавні анімації інтерфейсу: поява при прокрутці, hover, натискання, FAQ, фокус.
 * Щоб вимкнути все, приберіть імпорт і виклик в App.vue.
 */
export function useUiMotion() {
  const reducedMotion = window.matchMedia(REDUCED_MOTION_QUERY)
  const reveal = createReveal(reducedMotion)
  const faq = createFaq(reducedMotion)

  function onReducedMotionChange() {
    if (reducedMotion.matches) reveal.finish()
  }

  onMounted(() => {
    document.documentElement.classList.add(ROOT_CLASS)
    reveal.start()
    faq.start()
    reducedMotion.addEventListener('change', onReducedMotionChange)
  })

  onBeforeUnmount(() => {
    reducedMotion.removeEventListener('change', onReducedMotionChange)
    reveal.finish()
    faq.finish()
    document.documentElement.classList.remove(ROOT_CLASS)
  })
}
