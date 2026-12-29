import deye from '../../assets/optimized/products/deye-sun-12k.webp'
import asus from '../../assets/optimized/products/asus-rog-strix-xg259cms.webp'
import crealityPla from '../../assets/optimized/products/creality-pla-silky-shine.webp'
import crealityK1Max from '../../assets/optimized/products/creality-k1-max.webp'
import kaiserChair from '../../assets/optimized/products/anda-seat-kaiser.webp'
import { productUrls } from './links.js'

// TODO: назви й ціни на всій сторінці — заглушки з макета. Три товари слайдера й
// усі товари сітки підписані як комп'ютер ARTLINE, хоча на фото інше; ціни
// слайдера в злотих, а сітки — «557 34₴». alt описує те, що справді на фото.
const placeholderName = 'Комп’ютер ARTLINE Gaming X81White Windows 11 Home'

// Слайдер «Найкраще в категоріях»
export const featuredProducts = [
  {
    id: 'deye-sun-12k',
    name: 'Falownik hybrydowy DEYE SUN-12K-SG05LP3-EU-SM2',
    oldPrice: '10 940 Zł',
    price: '9 970 Zł',
    // TODO: перевірити знижку. За цінами вона близько 9%
    discount: '-25%',
    image: deye,
    imageWidth: 470,
    imageHeight: 528,
    alt: 'Гібридний інвертор DEYE з дисплеєм',
    url: productUrls.deyeSun12k,
  },
  {
    id: 'asus-xg259cms',
    name: placeholderName,
    oldPrice: '1 699 Zł',
    price: '1 599 Zł',
    image: asus,
    imageWidth: 470,
    imageHeight: 528,
    alt: 'Ігровий монітор ASUS ROG Strix',
    url: productUrls.asusXg259cms,
  },
  {
    id: 'creality-pla',
    name: placeholderName,
    oldPrice: '82.99 Zł',
    price: '66.89 Zł',
    image: crealityPla,
    imageWidth: 470,
    imageHeight: 528,
    alt: 'Котушка білого філаменту Creality',
    url: productUrls.crealityPla,
  },
  {
    id: 'creality-k1-max',
    name: placeholderName,
    oldPrice: '3 019 Zł',
    price: '2 709 Zł',
    image: crealityK1Max,
    imageWidth: 470,
    imageHeight: 528,
    alt: '3Д принтер Creality K1 Max',
    url: productUrls.crealityK1Max,
  },
]

// Сітка «Обрані пропозиції»: у макеті 8 однакових карток
export const recommendedProducts = Array.from({ length: 8 }, (_, index) => ({
  id: `recommended-${index + 1}`,
  name: placeholderName,
  oldPrice: '55734₴',
  price: '557 34₴',
  image: kaiserChair,
  imageWidth: 286,
  imageHeight: 321,
  alt: 'Чорне ігрове крісло Anda Seat Kaiser',
  url: productUrls.recommended,
}))
