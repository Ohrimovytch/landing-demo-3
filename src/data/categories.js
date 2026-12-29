import computers from '../../assets/optimized/categories/computers.webp'
import printers from '../../assets/optimized/categories/printers.webp'
import monitors from '../../assets/optimized/categories/monitors.webp'
import laptops from '../../assets/optimized/categories/laptops.webp'
import powerStations from '../../assets/optimized/categories/power-stations.webp'
import { categoryUrls } from './links.js'

// Категорія без фото показує стрілку
export const categories = [
  { id: 'computers', name: 'Комп’ютери', image: computers, alt: 'Білий ігровий комп’ютер', url: categoryUrls.computers },
  { id: 'printers', name: '3Д принтери', image: printers, alt: '3Д принтер', url: categoryUrls.printers },
  { id: 'monitors', name: 'Монітори', image: monitors, alt: 'Вигнутий ігровий монітор', url: categoryUrls.monitors },
  { id: 'laptops', name: 'Ноутбуки', image: laptops, alt: 'Ігровий ноутбук', url: categoryUrls.laptops },
  { id: 'power-stations', name: 'Зарядні станції', image: powerStations, alt: 'Зарядна станція Bluetti', url: categoryUrls.powerStations },
  { id: 'all', name: 'Усі категорії', url: categoryUrls.all },
]
