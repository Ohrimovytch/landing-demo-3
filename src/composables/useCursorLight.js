import { onBeforeUnmount, onMounted, ref, watch } from 'vue'

// ── Налаштування світла (px екрана, час у мс) ──
// Основна пляма за курсором: радіус, сила та інерція — час на 95% шляху
const SPOT = { radius: 154, strength: 0.5, follow: 260, fade: 300 }
// Слід: радіус мазка, крок між мазками й сила одного мазка. Разом із радіусом
// пропорційно міняйте крок, інакше зміниться яскравість
const TRAIL = { radius: 98, step: 16.8, strength: 0.14 }
// За скільки слід зникає зовсім; останню частину часу він сходить на нуль рівномірно
const TRAIL_LIFE = 1500
const TRAIL_END = 600
// Швидкість згасання (час на 95%). Теплий слід, гаснучи, переходить у синій відблиск:
// COOLING — яка частка погаслого світла стає синьою
const WARM_FADE = 1100
const COOL_FADE = 2600
const COOLING = 0.45
// За скільки теплий слід із золотистого стає помаранчевим
const TINT_FADE = 550
// Текстура: у скільки разів світло підсилює фон під собою, R, G, B. Червоного більше,
// синього менше — звідси золотистий відтінок. Далі це множиться на силу світла
// (--cursor-glow-intensity), тож на екрані фон яскравіший приблизно вдвічі
const TEXTURE_GAIN = [4, 3.1, 1.5]
// Гладке сяйво поверх текстури: частка від повної сили. Над банером текстури немає,
// там видно лише його
const GLOW_STRENGTH = 0.12
// Мерехтіння: розмах і частоти, Гц (не більше 3)
const FLICKER = { amount: 0.08, slow: 0.9, fast: 2.3 }

// Маска світла вдвічі менша за екран: вона розмита, різниці не видно. Саме полотно
// повного розміру, бо точки фону завбільшки в 1px
const SCALE = 0.5
// Скільки мс ділянку зі слідом іще перемальовуємо: далі там уже нічого не видно
const REDRAW_LIFE = 2600
// Екран поділено на клітинки, малюються лише ті, де є світло
const CELL = 128
// Розмір плитки, на які поділено картинку фону
const TILE = 512
// Крок згасання. Надто малі зміни яскравості губляться в округленні й лишають тінь,
// тому буфери блідніють рідше за кадри, а між кроками різницю додає compose()
const FADE_STEP = 80
const LONGEST_FRAME = 50

// Кольори, RGB
const SPOT_COLOR = [255, 233, 192]
const FRESH_COLOR = [255, 226, 170]
const OLD_COLOR = [255, 128, 34]
const COOL_COLOR = [36, 92, 210]

const MOUSE_QUERY = '(hover: hover) and (pointer: fine)'
const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)'

const rgba = (color, alpha) => `rgba(${color.join()},${alpha})`
// Частка, що за крок time наближає значення до цілі на 95% за duration
const approach = (time, duration) => 1 - Math.exp((-3 * time) / duration)
// color-dodge ділить на (1 − колір): така заливка множить кожен канал на своє число
const TEXTURE_FILL = rgba(TEXTURE_GAIN.map((gain) => Math.round(255 * (1 - 1 / gain))), 1)

function createCanvas(width, height) {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  return canvas
}

// М'яка кругла пляма, намальована один раз; далі лише копіюється
function createGlow(radius, color) {
  const size = Math.ceil(radius * SCALE)
  const canvas = createCanvas(size * 2, size * 2)
  const context = canvas.getContext('2d')
  const gradient = context.createRadialGradient(size, size, 0, size, size, size)
  // Дзвін (1 − r²)³: без видимого центру й краю
  for (let stop = 0; stop <= 10; stop++) {
    gradient.addColorStop(stop / 10, rgba(color, (1 - (stop / 10) ** 2) ** 3))
  }
  context.fillStyle = gradient
  context.fillRect(0, 0, size * 2, size * 2)
  return canvas
}

/**
 * Світло за курсором зі слідом, що гасне: проявляє яскравіший і тепліший фон
 * сторінки під собою. backgroundSelector — картинка фону. Кадри малюються, лише доки курсор
 * рухається або слід ще видно. На тачскринах і за prefers-reduced-motion
 * isEnabled = false: ні полотна, ні слухачів.
 */
export function useCursorLight(canvasRef, backgroundSelector) {
  const mouse = window.matchMedia(MOUSE_QUERY)
  const reducedMotion = window.matchMedia(REDUCED_MOTION_QUERY)
  const isEnabled = ref(false)
  let stop = null

  function start(canvas) {
    const screen = canvas.getContext('2d')
    // Готова маска світла: теплий слід, синій відблиск і основна пляма разом
    const light = createCanvas(1, 1).getContext('2d')
    const warm = createCanvas(1, 1).getContext('2d')
    const cool = createCanvas(1, 1).getContext('2d')
    const spotGlow = createGlow(SPOT.radius, SPOT_COLOR)
    const warmGlow = createGlow(TRAIL.radius, FRESH_COLOR)
    const background = document.querySelector(backgroundSelector)
    const events = new AbortController()

    let width = 0
    let height = 0
    // Місце фону на сторінці
    let area = null
    // Розпакована картинка фону { width, height, tiles } та її адреса
    let texture = null
    let textureUrl = ''
    // Мазки, ще помітні на екрані, і ділянки, намальовані минулого кадру
    let marks = []
    let painted = []
    let frame = 0
    let lastTime = 0
    let clock = 0
    let fadeTime = 0
    // Скільки мс слід ще може бути видно
    let trailLeft = 0

    let isInside = false
    let cursor = null
    // Місце останнього мазка та основної плями
    let brush = null
    let spot = null
    let level = 0

    function stamp(context, glow, x, y, alpha) {
      context.globalAlpha = alpha
      context.drawImage(glow, x * SCALE - glow.width / 2, y * SCALE - glow.height / 2)
    }

    function fill(context, operation, color) {
      context.globalCompositeOperation = operation
      context.globalAlpha = 1
      context.fillStyle = color
      context.fillRect(0, 0, width, height)
      context.globalCompositeOperation = 'lighter'
    }

    // Теплий слід блідне й стає помаранчевим, а погасла частина переходить у синій
    function fadeTrail(time) {
      fadeTime += time
      if (fadeTime < FADE_STEP) return
      const cooled = approach(fadeTime, WARM_FADE)
      fill(cool, 'destination-out', rgba([0, 0, 0], approach(fadeTime, COOL_FADE)))
      cool.globalAlpha = cooled * COOLING
      cool.drawImage(warm.canvas, 0, 0)
      fill(cool, 'source-atop', rgba(COOL_COLOR, 1))
      fill(warm, 'destination-out', rgba([0, 0, 0], cooled))
      fill(warm, 'source-atop', rgba(OLD_COLOR, approach(fadeTime, TINT_FADE)))
      fadeTime = 0
    }

    // Мазки через рівний крок від попереднього місця до курсора: без проміжків
    function drawTrail() {
      const distance = Math.hypot(cursor.x - brush.x, cursor.y - brush.y)
      const count = Math.floor(distance / TRAIL.step)
      if (!count) return
      const stepX = ((cursor.x - brush.x) / distance) * TRAIL.step
      const stepY = ((cursor.y - brush.y) / distance) * TRAIL.step
      for (let index = 0; index < count; index++) {
        brush.x += stepX
        brush.y += stepY
        stamp(warm, warmGlow, brush.x, brush.y, TRAIL.strength)
        marks.push({ x: brush.x, y: brush.y, time: clock })
      }
      trailLeft = TRAIL_LIFE
    }

    function composeLight() {
      const wave =
        0.6 * Math.sin((2 * Math.PI * FLICKER.slow * clock) / 1000) +
        0.4 * Math.sin((2 * Math.PI * FLICKER.fast * clock) / 1000)
      const flicker = 1 + FLICKER.amount * wave
      light.globalCompositeOperation = 'copy'
      // Наприкінці слід сходить на нуль повністю, без залишків округлення
      const trailLevel = 0.92 * flicker * Math.min(1, trailLeft / TRAIL_END)
      light.globalAlpha = trailLevel * (1 - approach(fadeTime, WARM_FADE))
      light.drawImage(warm.canvas, 0, 0)
      light.globalCompositeOperation = 'lighter'
      light.globalAlpha = trailLevel * (1 - approach(fadeTime, COOL_FADE))
      light.drawImage(cool.canvas, 0, 0)
      if (spot && level > 0) {
        stamp(light, spotGlow, spot.x, spot.y, SPOT.strength * level * flicker)
      }
    }

    // Ділянки екрана, де є світло: сусідні клітинки одного ряду зливаються в одну
    function getLitAreas() {
      marks = marks.filter(({ time }) => clock - time < REDRAW_LIFE)
      const columns = Math.ceil(canvas.width / CELL)
      const rows = Math.ceil(canvas.height / CELL)
      const cells = new Uint8Array(columns * rows)
      const add = ({ x, y }, radius) => {
        const lastRow = Math.min(rows - 1, Math.floor((y + radius) / CELL))
        const lastColumn = Math.min(columns - 1, Math.floor((x + radius) / CELL))
        for (let row = Math.max(0, Math.floor((y - radius) / CELL)); row <= lastRow; row++) {
          const first = Math.max(0, Math.floor((x - radius) / CELL))
          cells.fill(1, row * columns + first, row * columns + Math.max(first, lastColumn + 1))
        }
      }
      marks.forEach((mark) => add(mark, TRAIL.radius))
      if (level > 0) add(spot, SPOT.radius)

      const areas = []
      for (let row = 0; row < rows; row++) {
        for (let column = 0; column < columns; column++) {
          if (!cells[row * columns + column]) continue
          const first = column
          while (column + 1 < columns && cells[row * columns + column + 1]) column++
          areas.push([first * CELL, row * CELL, (column + 1 - first) * CELL, CELL])
        }
      }
      return areas
    }

    // Картинка фону до 4840px завширшки. Щоб перший кадр світла не завмирав, вона
    // розпаковується поза основним потоком і ділиться на плитки: у відеопам'ять ідуть лише
    // ті, на які падає світло. Поки текстура не готова, видно тільки гладке сяйво
    async function loadTexture() {
      const url = background?.complete ? background.currentSrc : ''
      if (!url || url === textureUrl) return
      textureUrl = url
      const isStale = () => events.signal.aborted || url !== textureUrl
      const tiles = []
      let image = null
      try {
        const response = await fetch(url, { signal: events.signal })
        image = await createImageBitmap(await response.blob())
        const { width, height } = image
        for (let y = 0; y < height && !isStale(); y += TILE) {
          for (let x = 0; x < width && !isStale(); x += TILE) {
            const size = [Math.min(TILE, width - x), Math.min(TILE, height - y)]
            tiles.push({ x, y, bitmap: await createImageBitmap(image, x, y, ...size) })
          }
        }
        if (isStale()) {
          closeTiles(tiles)
          return
        }
        closeTiles(texture?.tiles)
        texture = { width, height, tiles }
        if (level > 0) schedule()
      } catch {
        // Без текстури лишається сяйво
        closeTiles(tiles)
      } finally {
        image?.close()
      }
    }

    function closeTiles(tiles = []) {
      tiles.forEach(({ bitmap }) => bitmap.close())
    }

    // Той самий шматок картинки, що й на сторінці: object-fit: cover, object-position: top
    function drawBackground([left, top, areaWidth, areaHeight]) {
      if (!area || !texture) return
      const scale = Math.max(area.width / texture.width, area.height / texture.height)
      const imageLeft = area.left + (area.width - texture.width * scale) / 2
      const imageTop = area.top - window.scrollY
      const right = left + areaWidth
      const y = Math.max(top, Math.floor(imageTop))
      const bottom = Math.min(top + areaHeight, Math.ceil(imageTop + area.height))
      if (bottom <= y) return
      screen.globalCompositeOperation = 'source-over'
      for (const tile of texture.tiles) {
        // Краї плиток на цілих пікселях, щоб між ними не було швів
        const tileLeft = Math.round(imageLeft + tile.x * scale)
        const tileTop = Math.round(imageTop + tile.y * scale)
        const tileRight = Math.round(imageLeft + (tile.x + tile.bitmap.width) * scale)
        const tileBottom = Math.round(imageTop + (tile.y + tile.bitmap.height) * scale)
        if (tileRight <= left || tileLeft >= right || tileBottom <= y || tileTop >= bottom) continue
        screen.drawImage(
          tile.bitmap,
          tileLeft,
          tileTop,
          tileRight - tileLeft,
          tileBottom - tileTop,
        )
      }
      screen.globalCompositeOperation = 'color-dodge'
      screen.fillStyle = TEXTURE_FILL
      screen.fillRect(left, y, areaWidth, bottom - y)
    }

    function paint() {
      painted.forEach((lit) => screen.clearRect(...lit))
      painted = getLitAreas()
      if (!painted.length) return
      composeLight()
      const drawLight = () =>
        screen.drawImage(light.canvas, 0, 0, width / SCALE, height / SCALE)
      for (const lit of painted) {
        screen.save()
        screen.beginPath()
        screen.rect(...lit)
        screen.clip()
        drawBackground(lit)
        // Від фону лишається тільки те, на що падає світло
        screen.globalCompositeOperation = 'destination-in'
        drawLight()
        screen.globalCompositeOperation = 'lighter'
        screen.globalAlpha = GLOW_STRENGTH
        drawLight()
        screen.restore()
      }
    }

    function clearTrail() {
      warm.clearRect(0, 0, width, height)
      cool.clearRect(0, 0, width, height)
      trailLeft = 0
      fadeTime = 0
      marks = []
    }

    function update(now) {
      const time = Math.min(LONGEST_FRAME, Math.max(0, now - lastTime))
      lastTime = now
      clock += time

      if (trailLeft > 0) {
        fadeTrail(time)
        trailLeft = Math.max(0, trailLeft - time)
        if (!trailLeft) clearTrail()
      }
      if (isInside) drawTrail()

      const share = approach(time, SPOT.follow)
      spot.x += (cursor.x - spot.x) * share
      spot.y += (cursor.y - spot.y) * share
      const change = time / SPOT.fade
      level = isInside ? Math.min(1, level + change) : Math.max(0, level - change)
      paint()

      const isSettled =
        !trailLeft &&
        level === (isInside ? 1 : 0) &&
        Math.hypot(cursor.x - spot.x, cursor.y - spot.y) < 0.3
      frame = isSettled ? 0 : requestAnimationFrame(update)
    }

    function schedule() {
      if (frame || !cursor || document.hidden) return
      lastTime = performance.now()
      frame = requestAnimationFrame(update)
    }

    function onMove(event) {
      if (event.pointerType !== 'mouse') return
      cursor = { x: event.clientX, y: event.clientY }
      if (!isInside) {
        // Світло загоряється під курсором, а слід не тягнеться через увесь екран
        isInside = true
        brush = { ...cursor }
        if (!level) spot = { ...cursor }
        loadTexture()
      }
      schedule()
    }

    function onLeave() {
      isInside = false
      schedule()
    }

    // Схована вкладка: одразу гасимо, щоб після повернення не було старого сліду
    function onVisibility() {
      if (!document.hidden) return
      cancelAnimationFrame(frame)
      frame = 0
      isInside = false
      level = 0
      clearTrail()
      screen.clearRect(0, 0, canvas.width, canvas.height)
      painted = []
    }

    function resize() {
      if (background) {
        const { left, top, width, height } = background.getBoundingClientRect()
        area = { left, top: top + window.scrollY, width, height }
      }
      const nextWidth = Math.ceil(canvas.clientWidth * SCALE)
      const nextHeight = Math.ceil(canvas.clientHeight * SCALE)
      if (nextWidth === width && nextHeight === height) return
      width = nextWidth
      height = nextHeight
      canvas.width = canvas.clientWidth
      canvas.height = canvas.clientHeight
      for (const context of [light, warm, cool]) {
        context.canvas.width = width
        context.canvas.height = height
        context.globalCompositeOperation = 'lighter'
      }
      trailLeft = 0
      marks = []
      painted = []
      schedule()
    }

    const observer = new ResizeObserver(resize)
    observer.observe(canvas)
    // Висота сторінки змінюється разом із фоном і всім, що над ним
    observer.observe(document.body)
    if (background) observer.observe(background)
    const { signal } = events
    // Фон довантажився або для нової ширини взято інший файл
    background?.addEventListener('load', loadTexture, { signal })
    loadTexture()
    window.addEventListener('pointermove', onMove, { passive: true, signal })
    document.documentElement.addEventListener('pointerleave', onLeave, { signal })
    document.addEventListener('visibilitychange', onVisibility, { signal })
    // Під час прокрутки під світлом уже інший фон, навіть якщо курсор стоїть
    window.addEventListener('scroll', () => level > 0 && schedule(), { passive: true, signal })

    return () => {
      events.abort()
      observer.disconnect()
      cancelAnimationFrame(frame)
      closeTiles(texture?.tiles)
    }
  }

  function toggle() {
    isEnabled.value = mouse.matches && !reducedMotion.matches
  }

  watch(
    canvasRef,
    (canvas) => {
      stop?.()
      stop = canvas ? start(canvas) : null
    },
    { flush: 'post' },
  )

  onMounted(() => {
    toggle()
    mouse.addEventListener('change', toggle)
    reducedMotion.addEventListener('change', toggle)
  })
  onBeforeUnmount(() => {
    mouse.removeEventListener('change', toggle)
    reducedMotion.removeEventListener('change', toggle)
    stop?.()
    stop = null
  })

  return { isEnabled }
}
