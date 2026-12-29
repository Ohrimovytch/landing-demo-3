import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

// Фон банера — найбільше зображення першого екрана. Без цих тегів браузер
// дізнається про нього лише після запуску скриптів. Умови й розміри мають
// збігатися з <picture> у PageHero.vue, інакше файл завантажиться двічі
const HERO_PRELOADS = [
  {
    media: '(max-width: 599.98px)',
    sizes: '100vw',
    files: { 'Banner_375.webp': '375w', 'Banner_750.webp': '750w' },
  },
  {
    media: '(min-width: 600px) and (max-width: 1920.98px)',
    files: { 'Banner_1920.webp': '1x' },
  },
  { media: '(min-width: 1921px)', files: { 'Banner_2560.webp': '1x' } },
]

function preloadHero() {
  return {
    name: 'preload-hero',
    apply: 'build',
    transformIndexHtml: {
      order: 'post',
      handler(html, { bundle }) {
        const findUrl = (name) => {
          const file = Object.values(bundle).find((asset) =>
            asset.originalFileNames?.some((path) => path.endsWith(`/optimized/${name}`)),
          )
          if (!file) throw new Error(`preload-hero: у збірці немає файлу ${name}`)
          return `./${file.fileName}`
        }
        return HERO_PRELOADS.map(({ media, sizes, files }) => ({
          tag: 'link',
          // Після viewport, щоб умови рахувалися від справжньої ширини екрана
          injectTo: 'head',
          attrs: {
            rel: 'preload',
            as: 'image',
            type: 'image/webp',
            media,
            imagesrcset: Object.entries(files)
              .map(([name, size]) => `${findUrl(name)} ${size}`)
              .join(', '),
            ...(sizes && { imagesizes: sizes }),
            fetchpriority: 'high',
          },
        }))
      },
    },
  }
}

export default defineConfig({
  base: './',
  plugins: [vue(), preloadHero()],
  build: {
    outDir: 'docs',
  },
})
