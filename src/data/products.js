import deye from '../../assets/optimized/products/deye-sun-12k.webp'
import asus from '../../assets/optimized/products/asus-rog-strix-xg259cms.webp'
import crealityPla from '../../assets/optimized/products/creality-pla-silky-shine.webp'
import crealityK1Max from '../../assets/optimized/products/creality-k1-max.webp'
import artlinePc from '../../assets/optimized/products/artline-gaming-x81white.webp'
import { productUrls } from './links.js'

// Слайдер «Wybrane oferty»
export const featuredProducts = [
  {
    id: 'deye-sun-12k',
    name: 'Falownik hybrydowy DEYE SUN-12K-SG05LP3-EU-SM2',
    oldPrice: '10 940 zł',
    price: '9 970 zł',
    // TODO: перевірити знижку. За цінами вона близько 9%, а в банері вказано до -20%
    discount: '-25%',
    image: deye,
    imageWidth: 470,
    imageHeight: 528,
    alt: 'Falownik hybrydowy DEYE z wyświetlaczem',
    url: productUrls.deyeSun12k,
  },
  {
    id: 'asus-xg259cms',
    name: 'Monitor 24.5" ASUS ROG Strix XG259CMS',
    oldPrice: '1 699 zł',
    price: '1 599 zł',
    image: asus,
    imageWidth: 470,
    imageHeight: 528,
    alt: 'Monitor gamingowy ASUS ROG Strix',
    url: productUrls.asusXg259cms,
  },
  {
    id: 'creality-pla',
    name: 'Filament Creality PLA Silky Shine, 1kg, 1.75mm, biały',
    oldPrice: '82.99 zł',
    price: '66.89 zł',
    image: crealityPla,
    imageWidth: 470,
    imageHeight: 528,
    alt: 'Szpula białego filamentu Creality',
    url: productUrls.crealityPla,
  },
  {
    id: 'creality-k1-max',
    name: 'Drukarka 3D Creality K1 Max',
    oldPrice: '3 019 zł',
    price: '2 709 zł',
    image: crealityK1Max,
    imageWidth: 470,
    imageHeight: 528,
    alt: 'Drukarka 3D Creality K1 Max',
    url: productUrls.crealityK1Max,
  },
]

// Сітка «Polecamy w kategoriach»
// TODO: замінити заглушки реальними товарами. У макеті тут 8 однакових карток
// з українською назвою та цінами в гривнях, тому ціни навмисно нульові.
export const recommendedProducts = Array.from({ length: 8 }, (_, index) => ({
  id: `recommended-${index + 1}`,
  name: 'Komputer ARTLINE Gaming X81White Windows 11 Home',
  oldPrice: '0 000 zł',
  price: '0 000 zł',
  image: artlinePc,
  imageWidth: 271,
  imageHeight: 399,
  alt: 'Biały komputer gamingowy ARTLINE',
  url: productUrls.recommended,
}))
