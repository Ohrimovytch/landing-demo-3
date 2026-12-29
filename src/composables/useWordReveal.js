import { onBeforeUnmount, onMounted } from 'vue'
import '../styles/word-reveal.css'

// ── Налаштування: частки висоти вікна, рахуючи згори ──
// Перше слово готується побіліти, коли верх тексту на цій висоті
const START_AT = 0.8
// Усі слова білі, коли низ тексту на цій висоті
const END_AT = 0.4

const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)'
// Та сама назва у word-reveal.css
const HIGHLIGHT_NAME = 'word-reveal-pending'

/**
 * Слова тексту по черзі біліють під час прокрутки вниз і темніють під час
 * прокрутки вгору: скільки слів білі, залежить лише від положення блоку.
 * Текст лишається одним суцільним вузлом: темний колір накладає CSS Custom
 * Highlight, тому для скрінрідерів і копіювання нічого не змінюється.
 * Старі браузери без цієї можливості одразу показують фінальний колір.
 */
export function useWordReveal(textRef) {
  const reducedMotion = window.matchMedia(REDUCED_MOTION_QUERY)
  let wordStarts = []
  let revealed = -1
  let frame = 0

  function getProgress() {
    const { top, height } = textRef.value.getBoundingClientRect()
    const start = window.innerHeight * START_AT
    const end = window.innerHeight * END_AT - height
    return Math.min(1, Math.max(0, (start - top) / (start - end)))
  }

  function update() {
    frame = 0
    const count = Math.floor(getProgress() * wordStarts.length)
    if (count === revealed) return
    revealed = count

    if (count === wordStarts.length) {
      CSS.highlights.delete(HIGHLIGHT_NAME)
      return
    }
    const node = textRef.value.firstChild
    const pending = new Range()
    pending.setStart(node, wordStarts[count])
    pending.setEnd(node, node.length)
    CSS.highlights.set(HIGHLIGHT_NAME, new Highlight(pending))
  }

  function schedule() {
    if (!frame) frame = requestAnimationFrame(update)
  }

  function start() {
    wordStarts = [...textRef.value.firstChild.data.matchAll(/\S+/g)].map((match) => match.index)
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    update()
  }

  // Показує весь текст у фінальному кольорі
  function stop() {
    window.removeEventListener('scroll', schedule)
    window.removeEventListener('resize', schedule)
    cancelAnimationFrame(frame)
    frame = 0
    revealed = -1
    CSS.highlights?.delete(HIGHLIGHT_NAME)
  }

  function toggle() {
    stop()
    if (!reducedMotion.matches && CSS.highlights) start()
  }

  onMounted(() => {
    toggle()
    reducedMotion.addEventListener('change', toggle)
  })

  onBeforeUnmount(() => {
    reducedMotion.removeEventListener('change', toggle)
    stop()
  })
}
