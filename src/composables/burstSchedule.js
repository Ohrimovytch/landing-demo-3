// ── Розклад салютів на банері (час у секундах) ──
// Цикл: залп → пауза → 2–3 поодинокі вибухи → пауза
const CYCLE = [14, 16]
// Скільки вибухів у залпі; якщо на екрані менше, то всі
const SALVO_SIZE = 6
// Найменша різниця між стартами. Саме 0.34, а не 0.3: так у будь-яку секунду
// вміщується не більше трьох спалахів. Це вимога безпеки, не зменшуйте
const MIN_STEP = 0.34
// Середня різниця між стартами в залпі
const SALVO_STEP = [0.46, 0.6]
// Паузи рахуються від моменту, коли все згасло
const PAUSE_AFTER_SALVO = [1.8, 2.2]
const PAUSE_AFTER_SINGLES = [2, 3]
const SINGLE_STEP = [1.5, 2.5]
// Крок, з яким у цикл іще вміщується третій поодинокий вибух
const TIGHT_STEP = [1.5, 1.9]

const between = ([min, max], share = Math.random()) => min + (max - min) * share
const clamp = (value, [min, max]) => Math.min(max, Math.max(min, value))

function shuffle(items) {
  const result = [...items]
  for (let index = result.length - 1; index > 0; index--) {
    const other = Math.floor(Math.random() * (index + 1))
    ;[result[index], result[other]] = [result[other], result[index]]
  }
  return result
}

// Старти залпу: проміжки різні, але кожен не менший за MIN_STEP
function getSalvoTimes(count) {
  const spare = (count - 1) * (between(SALVO_STEP) - MIN_STEP)
  const weights = Array.from({ length: count - 1 }, () => between([0.3, 1]))
  const total = weights.reduce((sum, weight) => sum + weight, 0)
  const times = [0]
  weights.forEach((weight, index) => {
    times.push(times[index] + MIN_STEP + (spare * weight) / total)
  })
  return times
}

/**
 * Один цикл. plans — вибухи { id, life }, recentSingles — id поодиноких вибухів
 * минулих циклів, від давніх до нових: вони повторюються останніми.
 * Повертає { events: [{ plan, time, isSalvo }], duration }, події за часом.
 */
export function buildCycle(plans, recentSingles = []) {
  const salvo = shuffle(plans).slice(0, SALVO_SIZE)
  const events = getSalvoTimes(salvo.length).map((time, index) => ({
    plan: salvo[index],
    time,
    isSalvo: true,
  }))
  const salvoEnd = Math.max(...events.map(({ plan, time }) => time + plan.life))

  // Спершу ті, що давно не були поодинокими, а серед них — ті, кого не було в залпі
  const singles = shuffle(plans).sort(
    (a, b) =>
      recentSingles.lastIndexOf(a.id) - recentSingles.lastIndexOf(b.id) ||
      salvo.includes(a) - salvo.includes(b),
  )
  const first = salvoEnd + between(PAUSE_AFTER_SALVO)
  const tight = [first, between(TIGHT_STEP), between(TIGHT_STEP)]
  const tightEnd = tight[0] + tight[1] + tight[2] + (singles[2]?.life ?? 0)
  const steps =
    tightEnd + PAUSE_AFTER_SINGLES[0] <= CYCLE[1] ? tight : [first, between(SINGLE_STEP)]
  let time = 0
  singles.slice(0, steps.length).forEach((plan, index) => {
    time += steps[index]
    events.push({ plan, time, isSalvo: false })
  })

  const end = Math.max(...events.map((event) => event.time + event.plan.life))
  return { events, duration: end + clamp(between(CYCLE) - end, PAUSE_AFTER_SINGLES) }
}
