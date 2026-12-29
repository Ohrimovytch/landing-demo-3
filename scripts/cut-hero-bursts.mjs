// Розрізає шари салютів банера (assets/WEBP/Firework_*) на окремі вибухи:
// файли — в assets/optimized/hero-bursts/<розмір>/, позиції — у src/data/heroBursts.js.
// До кожного вибуху готує halo — розмиту теплу копію, щоб не розмивати в браузері.
// Запуск: npm run cut:bursts
import { mkdir, writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'

const ROOT = fileURLToPath(new URL('../', import.meta.url))
// Піксель вибуху непрозоріший за це значення (0–255); слабші — ореол навколо
const SOLID = 30
// Менші групи — окремі іскри, вони приєднуються до найближчого вибуху
const SPARK = { pixels: 100, size: 20 }

// Ореол: поле навколо вибуху й розмиття — частки його більшої сторони
const HALO = { pad: 0.45, blur: [0.06, 0.17], maxSide: 200, opacity: 200 }
// До цього кольору підтягується відтінок ореолу
const WARM = [255, 172, 80]

// offset — де файл лежить у кадрі банера; join — відстань, на якій пікселі ще одна група;
// glow — скільки слабких пікселів навколо зберігати. occluded — де вибух закривають товари.
// cropped — центри вибухів, зрізаних краєм кадру (за номером): сховану частину домальовує
// віддзеркалення, щоб зріз не було видно, коли вибух росте й сповзає.
// strays — іскри, що ближчі до сусіднього вибуху, ніж до свого
const LAYERS = [
  {
    size: 375,
    frame: [375, 618],
    offset: [0, 0],
    join: 7,
    glow: 8,
    cropped: { 1: [3, 22], 3: [8, 228], 4: [344, 318] },
    occluded: (x, y) =>
      (x >= 54 && x <= 202 && y >= 329 - (x - 52) * 0.13) ||
      ((x - 247) / 30) ** 2 + ((y - 345) / 36) ** 2 < 1 ||
      (x >= 195 && x <= 306 && y >= 387 && y <= 400) ||
      (x >= 289 && x <= 306 && y >= 387),
  },
  // Firework_1920 — це той самий шар, лише обрізаний, тож окремо його не ріжемо
  {
    size: 2560,
    frame: [2560, 897],
    offset: [9, 0],
    join: 9,
    glow: 16,
    cropped: { 1: [851, 36], 2: [1530, 31] },
    strays: {
      from: 6,
      to: 1,
      test: (x, y) => y < 104 || (x < 966 && y < 136) || (x < 974 && y > 150 && y < 166),
    },
  },
]

const bounds = (points, width) => {
  const box = { left: Infinity, top: Infinity, right: -1, bottom: -1 }
  for (const point of points) {
    const x = point % width
    const y = Math.floor(point / width)
    box.left = Math.min(box.left, x)
    box.right = Math.max(box.right, x)
    box.top = Math.min(box.top, y)
    box.bottom = Math.max(box.bottom, y)
  }
  return box
}

// Групи пікселів, між сусідами в яких не більше двох join
function findGroups(solid, width, height, join) {
  const near = new Uint8Array(width * height)
  for (const point of solid) {
    const x = point % width
    const y = Math.floor(point / width)
    for (let row = Math.max(0, y - join); row <= Math.min(height - 1, y + join); row++) {
      const half = Math.floor(Math.sqrt(join ** 2 - (row - y) ** 2))
      const start = row * width + Math.max(0, x - half)
      near.fill(1, start, row * width + Math.min(width - 1, x + half) + 1)
    }
  }
  const labels = new Int32Array(width * height)
  let count = 0
  for (let start = 0; start < near.length; start++) {
    if (!near[start] || labels[start]) continue
    labels[start] = ++count
    const stack = [start]
    while (stack.length) {
      const point = stack.pop()
      const x = point % width
      const neighbours = [
        point - width,
        point + width,
        x > 0 ? point - 1 : -1,
        x < width - 1 ? point + 1 : -1,
      ]
      for (const next of neighbours) {
        if (!near[next] || labels[next]) continue
        labels[next] = count
        stack.push(next)
      }
    }
  }
  const groups = Array.from({ length: count }, () => [])
  for (const point of solid) groups[labels[point] - 1].push(point)
  return groups
}

function joinSparks(groups, width) {
  const isSpark = (group) => {
    const { left, top, right, bottom } = bounds(group, width)
    return group.length < SPARK.pixels && Math.max(right - left, bottom - top) < SPARK.size
  }
  const bursts = groups.filter((group) => !isSpark(group)).map((points) => [...points])
  for (const spark of groups.filter(isSpark)) {
    const x = spark[0] % width
    const y = Math.floor(spark[0] / width)
    let nearest = null
    let best = Infinity
    for (const burst of bursts) {
      for (const point of burst) {
        const distance = (point % width - x) ** 2 + (Math.floor(point / width) - y) ** 2
        if (distance < best) {
          best = distance
          nearest = burst
        }
      }
    }
    nearest.push(...spark)
  }
  return bursts
}

// Кому належить піксель: найближчий вибух у межах glow. Повертає номери й відстані
function spread(bursts, width, height, glow) {
  const owner = new Int16Array(width * height).fill(-1)
  const distance = new Uint8Array(width * height)
  let edge = []
  bursts.forEach((points, index) => {
    for (const point of points) {
      owner[point] = index
      edge.push(point)
    }
  })
  for (let step = 1; step <= glow; step++) {
    const next = []
    for (const point of edge) {
      const x = point % width
      const y = Math.floor(point / width)
      for (let row = Math.max(0, y - 1); row <= Math.min(height - 1, y + 1); row++) {
        for (let col = Math.max(0, x - 1); col <= Math.min(width - 1, x + 1); col++) {
          const target = row * width + col
          if (owner[target] !== -1) continue
          owner[target] = owner[point]
          distance[target] = step
          next.push(target)
        }
      }
    }
    edge = next
  }
  return { owner, distance }
}

// Вибух як окреме RGBA-зображення; box — його межі в кадрі банера
function extract(layer, burst, index, center) {
  const { data, width, height, owner, distance, offset, frame, glow } = layer
  const solid = bounds(burst, width)
  const box = {
    left: Math.max(0, solid.left - glow) + offset[0],
    top: Math.max(0, solid.top - glow) + offset[1],
    right: Math.min(width - 1, solid.right + glow) + offset[0],
    bottom: Math.min(height - 1, solid.bottom + glow) + offset[1],
  }
  if (center) {
    if (box.left <= 0) box.left = 2 * center[0] - box.right
    if (box.top <= 0) box.top = 2 * center[1] - box.bottom
    if (box.right >= frame[0] - 1) box.right = 2 * center[0] - box.left
  }

  const read = (x, y) => {
    const column = x - offset[0]
    const row = y - offset[1]
    if (column < 0 || row < 0 || column >= width || row >= height) return null
    const point = row * width + column
    if (owner[point] !== index) return [0, 0, 0, 0]
    // Слабкі пікселі м'яко зникають до краю, щоб не було видно обрізу
    const alpha = data[point * 4 + 3] * (1 - distance[point] / (glow + 1))
    return [data[point * 4], data[point * 4 + 1], data[point * 4 + 2], Math.round(alpha)]
  }

  const size = [box.right - box.left + 1, box.bottom - box.top + 1]
  const pixels = Buffer.alloc(size[0] * size[1] * 4)
  for (let y = box.top; y <= box.bottom; y++) {
    for (let x = box.left; x <= box.right; x++) {
      let color = read(x, y)
      if (!color && center) {
        const mirrorX = 2 * center[0] - x
        const mirrorY = 2 * center[1] - y
        color = read(mirrorX, mirrorY) ?? read(x, mirrorY) ?? read(mirrorX, y)
      }
      if (color) pixels.set(color, ((y - box.top) * size[0] + x - box.left) * 4)
    }
  }
  return { pixels, size, box }
}

// Центр маси яскравих пікселів і їхній середній колір
function measure({ pixels, size, box }) {
  let weight = 0
  const sum = [0, 0, 0, 0, 0]
  for (let point = 0; point < size[0] * size[1]; point++) {
    const alpha = pixels[point * 4 + 3]
    if (alpha <= SOLID) continue
    weight += alpha
    sum[0] += alpha * (point % size[0])
    sum[1] += alpha * Math.floor(point / size[0])
    for (let channel = 0; channel < 3; channel++) sum[channel + 2] += alpha * pixels[point * 4 + channel]
  }
  const [x, y, ...color] = sum.map((value) => value / weight)
  return { center: [Math.round(x + box.left), Math.round(y + box.top)], color }
}

async function saveHalo({ pixels, size }, color, file) {
  const side = Math.max(...size)
  const pad = Math.round(side * HALO.pad)
  const full = [size[0] + 2 * pad, size[1] + 2 * pad]
  const scale = Math.min(1, HALO.maxSide / Math.max(...full))
  const [width, height] = full.map((value) => Math.round(value * scale))

  const alpha = await sharp(pixels, { raw: { width: size[0], height: size[1], channels: 4 } })
    .extractChannel(3)
    .extend({ top: pad, bottom: pad, left: pad, right: pad, background: '#000' })
    .extractChannel(0)
    .raw()
    .toBuffer()
  const blurred = await Promise.all(
    HALO.blur.map((share) =>
      sharp(alpha, { raw: { width: full[0], height: full[1], channels: 1 } })
        .blur(Math.max(1, side * share))
        .resize(width, height)
        .extractChannel(0)
        .raw()
        .toBuffer(),
    ),
  )
  // Тісне й широке розмиття разом дають яскраве ядро та м'який край
  const peaks = blurred.map((layer) => layer.reduce((max, value) => Math.max(max, value), 1))
  const tint = color.map((value, channel) => Math.round((value + WARM[channel]) / 2))
  const halo = Buffer.alloc(width * height * 4)
  for (let point = 0; point < width * height; point++) {
    // Від середини до краю сяйво плавно сходить на нуль, щоб не було видно меж файлу
    const x = (2 * ((point % width) + 0.5)) / width - 1
    const y = (2 * (Math.floor(point / width) + 0.5)) / height - 1
    const rest = Math.max(0, 1 - x ** 2) * Math.max(0, 1 - y ** 2)
    const edge = rest * rest * (3 - 2 * rest)
    const light = (0.35 * blurred[0][point]) / peaks[0] + (0.65 * blurred[1][point]) / peaks[1]
    halo.set([...tint, Math.round(HALO.opacity * light * edge)], point * 4)
  }
  await sharp(halo, { raw: { width, height, channels: 4 } })
    .webp({ quality: 80, alphaQuality: 90, effort: 6 })
    .toFile(file)
  return pad
}

async function cut(layer) {
  const { size, offset, join, glow, cropped, strays, occluded } = layer
  const { data, info } = await sharp(`${ROOT}assets/WEBP/Firework_${size}.webp`)
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true })
  const { width, height } = info
  const solid = []
  for (let point = 0; point < width * height; point++) {
    const x = point % width
    const y = Math.floor(point / width)
    if (occluded?.(x + offset[0], y + offset[1])) data[point * 4 + 3] = 0
    if (data[point * 4 + 3] > SOLID) solid.push(point)
  }

  const bursts = joinSparks(findGroups(solid, width, height, join), width)
  if (strays) {
    const isStray = (point) =>
      strays.test(point % width + offset[0], Math.floor(point / width) + offset[1])
    bursts[strays.to - 1].push(...bursts[strays.from - 1].filter(isStray))
    bursts[strays.from - 1] = bursts[strays.from - 1].filter((point) => !isStray(point))
  }
  const source = { ...layer, data, width, height, ...spread(bursts, width, height, glow) }
  const folder = `${ROOT}assets/optimized/hero-bursts/${size}`
  await mkdir(folder, { recursive: true })

  return Promise.all(
    bursts.map(async (points, index) => {
      const image = extract(source, points, index, cropped[index + 1])
      const { center, color } = measure(image)
      await sharp(image.pixels, { raw: { width: image.size[0], height: image.size[1], channels: 4 } })
        .webp({ quality: 88, alphaQuality: 95, effort: 6 })
        .toFile(`${folder}/burst-${index + 1}.webp`)
      const pad = await saveHalo(image, color, `${folder}/halo-${index + 1}.webp`)
      return {
        box: [image.box.left, image.box.top, ...image.size],
        center: cropped[index + 1] ?? center,
        pad,
        color: color.map(Math.round),
      }
    }),
  )
}

let source = `// Створює scripts/cut-hero-bursts.mjs, не редагуйте вручну.
// Вибухи на банері в пікселях кадру: box — [x, y, ширина, висота], center — центр вибуху,
// pad — на скільки ореол ширший за box з кожного боку, color — середній колір (RGB).
// Номер у списку збігається з номером файлів burst-N і halo-N
// в assets/optimized/hero-bursts/<розмір>/
export const heroBursts = {
`
for (const layer of LAYERS) {
  const bursts = await cut(layer)
  console.log(`${layer.size}: ${bursts.length} вибухів`)
  const lines = bursts.map(
    ({ box, center, pad, color }) =>
      `      { box: [${box.join(', ')}], center: [${center.join(', ')}], pad: ${pad}, color: [${color.join(', ')}] },`,
  )
  source += `  ${layer.size}: {
    frame: [${layer.frame.join(', ')}],
    bursts: [
${lines.join('\n')}
    ],
  },
`
}
await writeFile(`${ROOT}src/data/heroBursts.js`, `${source}}\n`)
