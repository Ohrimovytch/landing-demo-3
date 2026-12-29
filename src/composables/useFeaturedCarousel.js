import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'

// ── Налаштування каруселі (час у мс) ──
// Скільки картка лишається активною; за цей час заповнюється смужка внизу картки
const AUTOPLAY_INTERVAL = 4500

// Ширина: розкриття повільніше за закриття. EASING — точки cubic-bezier
const EASING = [0.22, 1, 0.36, 1]
const OPEN_DURATION = 850
const CLOSE_DURATION = 550

// Картка, що заїжджає в стрічку або виїжджає з неї, проявляється чи зникає
const FADE_DURATION = 500

// Вміст, що ховається, зникає за цей час
const CONTENT_HIDE = 200

// Фото в широкій картці: початковий масштаб і час, за який він стає 1
const PHOTO_SCALE = 1.08
const PHOTO_DURATION = 900

// Текст і кнопка широкої картки: пауза від початку розкриття, крок між
// елементами, тривалість появи й зсув знизу, px
const TEXT_DELAY = 200
const TEXT_STAGGER = 60
const TEXT_DURATION = 500
const TEXT_SHIFT = 12

// Кнопка «Kup» з'являється останньою в тій самій черзі (через ~0,3 с),
// а зникає одразу й швидше
const BUY_DURATION = 450
const BUY_HIDE = 200
const BUY_SHIFT = 8

// Картка, що зникає ліворуч і одразу повертається праворуч: час на зникнення
const WRAP_HIDE = 250
// Крок, з яким розраховуються кадри руху
const FRAME = 16

// Ті самі значення для стилів у FeaturedSlider.vue
const motionVars = {
  '--easing': `cubic-bezier(${EASING.join()})`,
  '--content-hide': `${CONTENT_HIDE}ms`,
  '--photo-scale': PHOTO_SCALE,
  '--photo-duration': `${PHOTO_DURATION}ms`,
  '--text-delay': `${TEXT_DELAY}ms`,
  '--text-stagger': `${TEXT_STAGGER}ms`,
  '--text-duration': `${TEXT_DURATION}ms`,
  '--text-shift': `${TEXT_SHIFT}px`,
  '--buy-duration': `${BUY_DURATION}ms`,
  '--buy-hide': `${BUY_HIDE}ms`,
  '--buy-shift': `${BUY_SHIFT}px`,
}

const MOBILE_QUERY = '(max-width: 767px)'
const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)'

const mix = (from, to, progress) => from + (to - from) * progress

// Та сама крива, що й cubic-bezier() у CSS
function ease(progress) {
  if (progress <= 0) return 0
  if (progress >= 1) return 1
  const [x1, y1, x2, y2] = EASING
  const curve = (t, a, b) => 3 * (1 - t) ** 2 * t * a + 3 * (1 - t) * t ** 2 * b + t ** 3
  let low = 0
  let high = 1
  for (let i = 0; i < 20; i += 1) {
    const middle = (low + high) / 2
    if (curve(middle, x1, x2) < progress) low = middle
    else high = middle
  }
  return curve(low, y1, y2)
}

function useMediaQuery(query) {
  const media = window.matchMedia(query)
  const matches = ref(media.matches)
  const update = () => {
    matches.value = media.matches
  }
  onMounted(() => media.addEventListener('change', update))
  onBeforeUnmount(() => media.removeEventListener('change', update))
  return matches
}

/**
 * Карусель, де активна картка стоїть першою й ширша за решту.
 * Місце картки (slot): 0 — активна, 1, 2… — вузькі праворуч від неї.
 */
export function useFeaturedCarousel({ total, sectionRef, listRef }) {
  const active = ref(0)
  const isPaused = ref(false)
  const isHovered = ref(false)
  const isFocused = ref(false)
  const isVisible = ref(false)
  const isMobile = useMediaQuery(MOBILE_QUERY)
  const isReduced = useMediaQuery(REDUCED_MOTION_QUERY)

  const hasAutoplay = computed(() => !isMobile.value && !isReduced.value)
  const isPlaying = computed(
    () =>
      hasAutoplay.value &&
      isVisible.value &&
      !isPaused.value &&
      !isHovered.value &&
      !isFocused.value,
  )

  let animations = []
  let observer = null
  let progress = null
  let isUserScroll = false

  const getItems = () => [...listRef.value.children]
  const getSlot = (index) => (index - active.value + total) % total

  function measure(item) {
    const style = getComputedStyle(item)
    return {
      x: parseFloat(style.translate) || 0,
      width: parseFloat(style.width),
      opacity: Number(getComputedStyle(item.firstElementChild).opacity),
    }
  }

  function stopAnimations() {
    animations.forEach((animation) => animation.cancel())
    animations = []
  }

  // Стрічка їде від поточного вигляду (навіть посеред руху) до нового. Місця карток
  // рахуються від їхньої ширини в кожному кадрі, тому проміжки між ними сталі
  function animateMove(from, isForward) {
    const items = getItems()
    const to = items.map(measure)
    const gap = parseFloat(getComputedStyle(listRef.value).columnGap)
    const start = from[active.value]
    // Назад нова активна картка заїжджає з-за лівого краю
    const startX = !isForward && start.opacity === 0 ? -(start.width + gap) : start.x

    const widthAt = (index, time) => {
      const duration = to[index].width > from[index].width ? OPEN_DURATION : CLOSE_DURATION
      return mix(from[index].width, to[index].width, ease(time / duration))
    }

    // Де картка стоїть, якщо вона праворуч від активної та якщо ліворуч
    function layoutAt(time) {
      const activeX = mix(startX, 0, ease(time / OPEN_DURATION))
      const right = []
      const left = []
      right[active.value] = activeX
      let x = activeX + widthAt(active.value, time) + gap
      for (let slot = 1; slot < total; slot += 1) {
        const index = (active.value + slot) % total
        right[index] = x
        x += widthAt(index, time) + gap
      }
      x = activeX
      for (let slot = total - 1; slot > 0; slot -= 1) {
        const index = (active.value + slot) % total
        x -= widthAt(index, time) + gap
        left[index] = x
      }
      return { left, right }
    }

    const times = Array.from({ length: Math.ceil(OPEN_DURATION / FRAME) + 1 }, (_, frame) =>
      Math.min(frame * FRAME, OPEN_DURATION),
    )
    const layouts = times.map(layoutAt)

    animations = items.flatMap((item, index) => {
      const wasVisible = from[index].opacity > 0
      // Усе, що лівіше від нової активної картки, зникає ліворуч
      const isLeaving = wasVisible && index !== active.value && from[index].x < startX
      const isWrapped = isLeaving && to[index].opacity > 0
      const firstX = layouts[0][isLeaving ? 'left' : 'right'][index]
      // Відхилення, якщо попередній рух перервано посередині
      const shift = wasVisible ? from[index].x - firstX : 0

      const frames = times.map((time, frame) => {
        const isLeft = isLeaving && !(isWrapped && time >= WRAP_HIDE)
        const correction =
          isLeft === isLeaving && index !== active.value
            ? shift * (1 - ease(time / OPEN_DURATION))
            : 0
        const x = layouts[frame][isLeft ? 'left' : 'right'][index] + correction
        return {
          offset: time / OPEN_DURATION,
          translate: `${x}px`,
          width: `${widthAt(index, time)}px`,
        }
      })

      const { opacity } = to[index]
      const fade = isWrapped
        ? [
            { opacity: from[index].opacity },
            { opacity: 0, offset: WRAP_HIDE / (WRAP_HIDE + FADE_DURATION) },
            { opacity },
          ]
        : [{ opacity: from[index].opacity }, { opacity }]
      return [
        item.animate(frames, { duration: OPEN_DURATION }),
        item.firstElementChild.animate(fade, {
          duration: isWrapped ? WRAP_HIDE + FADE_DURATION : FADE_DURATION,
          easing: isWrapped ? 'linear' : 'ease-out',
        }),
      ]
    })
  }

  function scrollToActive() {
    const items = getItems()
    isUserScroll = false
    listRef.value.scrollTo({
      left: items[active.value].offsetLeft - items[0].offsetLeft,
      behavior: isReduced.value ? 'auto' : 'smooth',
    })
  }

  async function goTo(index) {
    if (index === active.value) return
    const step = getSlot(index)
    // Остання в черзі картка ближча, якщо їхати назад
    const isForward = step < total - 1
    const from = getItems().map(measure)

    stopAnimations()
    active.value = index
    await nextTick()
    if (!listRef.value) return
    if (isMobile.value) scrollToActive()
    else if (!isReduced.value) animateMove(from, isForward)
  }

  const move = (step) => goTo((active.value + step + total) % total)

  function onCardClick(event, index) {
    if (isMobile.value || event.target.closest('a, button')) return
    goTo(index)
  }

  // Лише фокус клавіатурою: інакше картка поїхала б з-під курсора під час кліку на «Kup»
  async function onCardFocus(event, index) {
    if (isMobile.value || index === active.value || !event.target.matches(':focus-visible')) return
    const item = event.currentTarget
    goTo(index)
    await nextTick()
    // Фокус переходить на ту саму кнопку в широкому вигляді картки
    item.querySelector('a:not([inert] *)')?.focus({ preventScroll: true })
  }

  function onScroll() {
    if (!isMobile.value || !isUserScroll) return
    const list = listRef.value
    const items = getItems()
    const step = items[1].offsetLeft - items[0].offsetLeft
    const isEnd = list.scrollLeft >= list.scrollWidth - list.clientWidth - 2
    active.value = isEnd ? total - 1 : Math.round(list.scrollLeft / step)
  }

  function onUserScroll() {
    isUserScroll = true
  }

  function onPointerEnter(event) {
    if (event.pointerType === 'mouse') isHovered.value = true
  }

  function onPointerLeave() {
    isHovered.value = false
  }

  // Не event.target: доки подія спливе, фокус уже міг перейти на широкий вигляд картки
  function onFocusIn() {
    isFocused.value = document.activeElement.matches(':focus-visible')
  }

  function onFocusOut(event) {
    if (!sectionRef.value?.contains(event.relatedTarget)) isFocused.value = false
  }

  // Смужка водночас є годинником: щойно заповниться, вмикається наступна картка
  function startProgress() {
    progress?.pause()
    progress = null
    if (!hasAutoplay.value) return

    const bar = getItems()[active.value].querySelector('.slide__progress-bar')
    bar.getAnimations().forEach((animation) => animation.cancel())
    progress = bar.animate(
      { transform: ['scaleX(0)', 'scaleX(1)'] },
      { duration: AUTOPLAY_INTERVAL, fill: 'forwards' },
    )
    progress.onfinish = () => move(1)
    updateProgress()
  }

  function updateProgress() {
    if (isPlaying.value) progress?.play()
    else progress?.pause()
  }

  watch([active, hasAutoplay], startProgress, { flush: 'post' })
  watch(isPlaying, updateProgress, { flush: 'post' })
  watch([isMobile, isReduced], stopAnimations)

  onMounted(() => {
    startProgress()
    observer = new IntersectionObserver(([entry]) => {
      isVisible.value = entry.isIntersecting
    })
    observer.observe(listRef.value)
  })

  onBeforeUnmount(() => {
    progress?.cancel()
    observer?.disconnect()
    stopAnimations()
  })

  return {
    active,
    hasAutoplay,
    isMobile,
    isPaused,
    isPlaying,
    motionVars,
    getSlot,
    goTo,
    move,
    onCardClick,
    onCardFocus,
    listEvents: {
      scroll: onScroll,
      pointerdown: onUserScroll,
      touchstart: onUserScroll,
      wheel: onUserScroll,
      keydown: onUserScroll,
    },
    sectionEvents: {
      pointerenter: onPointerEnter,
      pointerleave: onPointerLeave,
      focusin: onFocusIn,
      focusout: onFocusOut,
    },
  }
}
