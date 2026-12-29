// Створює оптимізовані копії в assets/optimized/. Оригінали лише читає.
// Для кожного файлу береться найвища якість, з якою він вкладається в maxKb.
// Запуск: npm run optimize:images
import { existsSync } from 'node:fs'
import { copyFile, mkdir, stat, writeFile } from 'node:fs/promises'
import { dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'

const ASSETS = fileURLToPath(new URL('../assets/', import.meta.url))
const QUALITY = { min: 20, max: 95 }
const PARALLEL = 4

// Категорії показуються щонайбільше 70px заввишки, тож 2x = 140px
const CATEGORY_HEIGHT = 140
// Фото товару показується щонайбільше 421px завширшки, тож 2x = 842px.
// Менші оригінали не збільшуються.
const PRODUCT_WIDTH = 842

const category = (name) => ({
  from: `categories/WEBP/${name}.webp`,
  to: `categories/${name}.webp`,
  maxKb: 40,
  resize: { height: CATEGORY_HEIGHT },
})
const product = (name) => ({
  from: `products/${name}.png`,
  to: `products/${name}.webp`,
  maxKb: 60,
  resize: { width: PRODUCT_WIDTH },
})

// Шари анімованого банера
const HERO = 'hero'
const LAYERS = `${HERO}/animations`
const HERO_QUALITY = { min: 30, max: 92 }

// Межі шарів задані в КіБ (1024 байти), решта — у КБ (1000 байтів).
// Шар також не має стати важчим за оригінал
const layer = (name, from, maxKib, options) => ({
  from,
  to: `hero/${name}.webp`,
  maxKb: maxKib * 1.024,
  quality: HERO_QUALITY,
  capToSource: true,
  ...options,
})

// from: шлях або список, з якого береться перший наявний файл.
// resize зменшує, crop вирізає центр цієї ширини без зменшення
const images = [
  { from: 'WEBP/BG_375.webp', to: 'BG_375.webp', maxKb: 200 },
  { from: 'WEBP/BG_1920.webp', to: 'BG_1920.webp', maxKb: 400 },
  { from: 'WEBP/BG_2560.webp', to: 'BG_2560.webp', maxKb: 700 },
  { from: 'WEBP/BG_4840.webp', to: 'BG_4840.webp', maxKb: 1500 },
  // Мобільний банер у 2x: 750px завширшки, для щільних екранів
  { from: 'WEBP/Banner_750.png', to: 'Banner_375.webp', maxKb: 130 },
  { from: 'WEBP/Banner_1920.webp', to: 'Banner_1920.webp', maxKb: 400 },
  { from: 'WEBP/Banner_2560.webp', to: 'Banner_2560.webp', maxKb: 700 },
  { from: 'WEBP/Banner_4840.webp', to: 'Banner_4840.webp', maxKb: 1500 },
  ...['Monitor', 'PC_2', '3D printer', 'Filament', 'Invertor', 'Accumulator'].map(category),
  ...[
    'deye-sun-12k',
    'asus-rog-strix-xg259cms',
    'creality-pla-silky-shine',
    'creality-k1-max',
    'artline-gaming-x81white',
  ].map(product),

  layer('bg-1920', `${LAYERS}/Banner_1920_clear.webp`, 350),
  layer('bg-2560', `${LAYERS}/Banner_2560_clear.webp`, 550),
  layer('bg-4840', 'WEBP/Banner_4840_clear.webp', 1536),
  // Полотно 4840px, але товари лише посередині
  layer('fg-products-1920', `${LAYERS}/fg-products.webp.webp`, 300, { crop: 1920 }),
  layer('fg-products-2560', `${LAYERS}/fg-products.webp.webp`, 450, { crop: 2560 }),
  layer('confetti', `${LAYERS}/Decor.webp`, 120),
  layer('spool-left', `${LAYERS}/Filament_1.webp`, 60),
  layer('spool-right', `${LAYERS}/Filament_2.webp`, 60),
  layer('shadow-left', `${LAYERS}/Shadow_1.webp`, 60),
  layer('shadow-right', `${LAYERS}/Shadow_2.webp`, 60),
  ...[375, 750].flatMap((width) => [
    // Конфеті вертикального банера: різниця між Banner_750.png і версією без конфеті
    layer(`confetti-mobile-${width}`, `${LAYERS}/confetti-750.webp`, 60, { resize: { width } }),
    layer(
      `bg-mobile-${width}`,
      [
        `${HERO}/bg-mobile-750.webp`,
        `${LAYERS}/bg-mobile-750.webp`,
        // Без конфеті, але з товарами: шар fg-products накриває їх точно
        `${LAYERS}/Banner_750 clear.webp`,
      ],
      150,
      { resize: { width } },
    ),
    layer(
      `fg-products-mobile-${width}`,
      [
        `${HERO}/fg-products-750.webp`,
        `${LAYERS}/fg-products-750.webp`,
        `${LAYERS}/fg-products750.webp.webp`,
      ],
      150,
      { resize: { width } },
    ),
  ]),
]

async function prepare(source, { crop, resize }) {
  let image = sharp(source)
  if (crop) {
    const { width, height } = await image.metadata()
    image = image.extract({ left: Math.round((width - crop) / 2), top: 0, width: crop, height })
  }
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

async function optimize({ from, to, maxKb, quality = QUALITY, capToSource, ...transform }) {
  const sources = [from].flat()
  const source = sources.find((path) => existsSync(ASSETS + path))
  if (!source) {
    console.warn(`Пропущено: немає ${sources.join(', ')}. Наявна копія ${to} лишається без змін.`)
    return
  }
  const { size } = await stat(ASSETS + source)
  const maxBytes = capToSource ? Math.min(maxKb * 1000, size) : maxKb * 1000
  const input = await prepare(ASSETS + source, transform)
  const result = await encode(input, maxBytes, quality)
  if (!result) throw new Error(`${source} не вкладається в ${kb(maxBytes)} КБ`)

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

// Вектор уже легкий, тож копіюється без змін
await copyFile(`${ASSETS}SVG/Sale.svg`, `${ASSETS}optimized/Sale.svg`)

console.table(report.filter(Boolean))
