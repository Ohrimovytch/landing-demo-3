import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'

// ── Налаштування каруселі (час у мс) ──
// Скільки картка лишається активною
const AUTOPLAY_INTERVAL = 4500

// Ширина й рух: одна картка росте рівно тоді, коли інша звужується, тож сусідні
// їдуть рівномірно. EASING — точки cubic-bezier
const EASING = [0.22, 0.61, 0.36, 1]
const MOVE_DURATION = 900

// Картка, що заїжджає в стрічку або виїжджає з неї, проявляється чи зникає
const FADE_DURATION = 600

// Вміст, що ховається, зникає за цей час
const CONTENT_HIDE = 280

// Фото в широкій картці: початковий масштаб і час, за який він стає 1
const PHOTO_SCALE = 1.08
const PHOTO_DURATION = 1200

// Текст і кнопка широкої картки: пауза від початку розкриття, крок між
// елементами, тривалість появи й зсув знизу, px
const TEXT_DELAY = 280
const TEXT_STAGGER = 80
const TEXT_DURATION = 600
const TEXT_SHIFT = 12

// Кнопка «Купити» з'являється, коли картка вже майже доросла, а зникає одразу й швидше
const BUY_DELAY = 750
const BUY_DURATION = 550
const BUY_HIDE = 280
const BUY_SHIFT = 12

// Картка, що зникає ліворуч і одразу повертається праворуч: час на зникнення
const WRAP_HIDE = 350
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
  '--buy-delay': `${BUY_DELAY}ms`,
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
      !isHovered.value &&
      !isFocused.value,
  )

  let animations = []
  let observer = null
  let timer = null
  let isUserScroll = false
  let scrollFrame = 0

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
    listRef.value?.classList.remove('slides--moving')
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

    const widthAt = (index, time) =>
      mix(from[index].width, to[index].width, ease(time / MOVE_DURATION))

    // Де картка стоїть, якщо вона праворуч від активної та якщо ліворуч
    function layoutAt(time) {
      const activeX = mix(startX, 0, ease(time / MOVE_DURATION))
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

    const times = Array.from({ length: Math.ceil(MOVE_DURATION / FRAME) + 1 }, (_, frame) =>
      Math.min(frame * FRAME, MOVE_DURATION),
    )
    const layouts = times.map(layoutAt)

    // Окремі шари карток потрібні лише на час руху
    listRef.value.classList.add('slides--moving')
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
            ? shift * (1 - ease(time / MOVE_DURATION))
            : 0
        const x = layouts[frame][isLeft ? 'left' : 'right'][index] + correction
        return {
          offset: time / MOVE_DURATION,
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
        item.animate(frames, { duration: MOVE_DURATION }),
        item.firstElementChild.animate(fade, {
          duration: isWrapped ? WRAP_HIDE + FADE_DURATION : FADE_DURATION,
          easing: isWrapped ? 'linear' : 'ease-out',
        }),
      ]
    })
    const current = animations
    Promise.allSettled(current.map((animation) => animation.finished)).then(() => {
      if (animations === current) stopAnimations()
    })
  }

  function stopScroll() {
    cancelAnimationFrame(scrollFrame)
    scrollFrame = 0
    if (listRef.value) listRef.value.style.scrollSnapType = ''
  }

  // Мобільна стрічка їде з тими самими тривалістю й кривою, що й картки на десктопі
  function scrollToActive() {
    const list = listRef.value
    const items = getItems()
    const from = list.scrollLeft
    const to = Math.min(
      items[active.value].offsetLeft - items[0].offsetLeft,
      list.scrollWidth - list.clientWidth,
    )
    isUserScroll = false
    stopScroll()
    if (isReduced.value) {
      list.scrollLeft = to
      return
    }
    // Прилипання до карток заважало б руху
    list.style.scrollSnapType = 'none'
    const start = performance.now()
    const step = (time) => {
      const progress = (time - start) / MOVE_DURATION
      list.scrollLeft = mix(from, to, ease(progress))
      if (progress < 1) scrollFrame = requestAnimationFrame(step)
      else stopScroll()
    }
    scrollFrame = requestAnimationFrame(step)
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

  // Лише фокус клавіатурою: інакше картка поїхала б з-під курсора під час кліку на «Купити»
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
    if (scrollFrame) stopScroll()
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

  // Годинник — анімація без кадрів: на відміну від setTimeout, її можна поставити
  // на паузу й продовжити з того самого місця
  function startTimer() {
    timer?.cancel()
    timer = null
    if (!hasAutoplay.value) return

    timer = listRef.value.animate([], { duration: AUTOPLAY_INTERVAL })
    timer.onfinish = () => move(1)
    updateTimer()
  }

  function updateTimer() {
    if (isPlaying.value) timer?.play()
    else timer?.pause()
  }

  watch([active, hasAutoplay], startTimer, { flush: 'post' })
  watch(isPlaying, updateTimer, { flush: 'post' })
  watch([isMobile, isReduced], () => {
    stopAnimations()
    stopScroll()
  })

  onMounted(() => {
    startTimer()
    observer = new IntersectionObserver(([entry]) => {
      isVisible.value = entry.isIntersecting
    })
    observer.observe(listRef.value)
  })

  onBeforeUnmount(() => {
    timer?.cancel()
    observer?.disconnect()
    stopAnimations()
    stopScroll()
  })

  return {
    active,
    isMobile,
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
