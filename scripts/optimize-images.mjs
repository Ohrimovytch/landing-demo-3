// Створює оптимізовані копії в assets/optimized/. Оригінали лише читає.
// Для кожного файлу береться найвища якість, з якою він вкладається в maxKb.
// Запуск: npm run optimize:images
import { existsSync } from 'node:fs'
import { mkdir, stat, writeFile } from 'node:fs/promises'
import { dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'

const ASSETS = fileURLToPath(new URL('../assets/', import.meta.url))
const QUALITY = { min: 20, max: 95 }
const PARALLEL = 4

// Фото товару показується щонайбільше 421px завширшки, тож 2x = 842px.
// Менші оригінали не збільшуються.
const PRODUCT_WIDTH = 842

const category = (name) => ({
  // У макеті фото лише 238x249, тобто майже 1x: не зменшуються
  from: `categories/UA/${name}.png`,
  to: `categories/${name}.webp`,
  maxKb: 40,
})
const product = (name) => ({
  from: `products/${name}.png`,
  to: `products/${name}.webp`,
  maxKb: 60,
  resize: { width: PRODUCT_WIDTH },
})

// Прозорі салюти для фону сторінки
const firework = (width, folder, maxKb) => ({
  from: `WEBP/${folder}/Firework_${width}.webp`,
  to: `fireworks/firework-${width}.webp`,
  maxKb,
  capToSource: true,
})

const images = [
  { from: 'WEBP/BG_375.webp', to: 'BG_375.webp', maxKb: 200 },
  { from: 'WEBP/BG_1920.webp', to: 'BG_1920.webp', maxKb: 400 },
  { from: 'WEBP/BG_2560.webp', to: 'BG_2560.webp', maxKb: 700 },
  { from: 'WEBP/BG_4840.webp', to: 'BG_4840.webp', maxKb: 1500 },
  // Салюти окремо від фону, місце кожного — у src/data/fireworks.js
  firework(375, 'BG_mobile', 120),
  firework(1920, 'BG_desktop', 160),
  firework(2560, 'BG_desktop', 180),
  firework(4840, 'BG_desktop', 450),
  // Банер без салютів: вибухи окремо, їх готує cut-hero-bursts.mjs. Мобільний — 1x і 2x
  { from: 'WEBP/Banner_375_clear.webp', to: 'Banner_375.webp', maxKb: 60 },
  { from: 'WEBP/Banner_750_clear.webp', to: 'Banner_750.webp', maxKb: 130 },
  { from: 'WEBP/Banner_1920_clear.webp', to: 'Banner_1920.webp', maxKb: 400 },
  { from: 'WEBP/Banner_2560_clear.webp', to: 'Banner_2560.webp', maxKb: 700 },
  { from: 'WEBP/Banner_4840_clear.webp', to: 'Banner_4840.webp', maxKb: 1500, capToSource: true },
  // У макеті заголовок скрізь та сама картинка 581x370; на мобільному це 2x
  { from: 'WEBP/Title_1920.webp', to: 'Title.webp', maxKb: 90 },
  ...['computers', 'printers', 'monitors', 'laptops', 'power-stations'].map(category),
  ...[
    'deye-sun-12k',
    'asus-rog-strix-xg259cms',
    'creality-pla-silky-shine',
    'creality-k1-max',
    'anda-seat-kaiser',
  ].map(product),
]

async function prepare(source, resize) {
  let image = sharp(source)
  if (resize) image = image.resize({ ...resize, withoutEnlargement: true })
  return image.raw().toBuffer({ resolveWithObject: true })
}

// Найвища якість, за якої файл вкладається в ліміт
async function encode(input, maxBytes, { min, max }) {
  let best = null
  let low = min
  let high = max
  let quality = max
  while (low <= high) {
    const data = await sharp(input.data, { raw: input.info })
      .webp({ quality, effort: 6, smartSubsample: true })
      .toBuffer()
    if (data.length <= maxBytes) {
      best = { data, quality }
      low = quality + 1
    } else {
      high = quality - 1
    }
    quality = Math.floor((low + high) / 2)
  }
  return best
}

const kb = (bytes) => Math.round(bytes / 1000)
const report = []

async function optimize({ from, to, maxKb, capToSource, resize }) {
  if (!existsSync(ASSETS + from)) {
    console.warn(`Пропущено: немає ${from}. Наявна копія ${to} лишається без змін.`)
    return
  }
  const { size } = await stat(ASSETS + from)
  const maxBytes = capToSource ? Math.min(maxKb * 1000, size) : maxKb * 1000
  const input = await prepare(ASSETS + from, resize)
  const result = await encode(input, maxBytes, QUALITY)
  if (!result) throw new Error(`${from} не вкладається в ${kb(maxBytes)} КБ`)

  const target = `${ASSETS}optimized/${to}`
  await mkdir(dirname(target), { recursive: true })
  await writeFile(target, result.data)
  report[images.findIndex((image) => image.to === to)] = {
    file: to,
    size: `${input.info.width}x${input.info.height}`,
    beforeKb: kb(size),
    afterKb: kb(result.data.length),
    limitKb: kb(maxBytes),
    quality: result.quality,
  }
}

const queue = [...images]
await Promise.all(
  Array.from({ length: PARALLEL }, async () => {
    while (queue.length) await optimize(queue.shift())
  }),
)

console.table(report.filter(Boolean))
