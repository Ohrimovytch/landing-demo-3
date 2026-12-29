import monitor from '../../assets/optimized/categories/Monitor.webp'
import gamingPc from '../../assets/optimized/categories/PC_2.webp'
import printer from '../../assets/optimized/categories/3D printer.webp'
import filament from '../../assets/optimized/categories/Filament.webp'
import inverter from '../../assets/optimized/categories/Invertor.webp'
import battery from '../../assets/optimized/categories/Accumulator.webp'
import { categoryUrls } from './links.js'

export const categories = [
  { id: 'monitors', name: 'Monitory', image: monitor, alt: 'Monitor gamingowy', url: categoryUrls.monitors },
  { id: 'gaming-pcs', name: 'Komputery gamingowe', image: gamingPc, alt: 'Biały komputer gamingowy', url: categoryUrls.gamingPcs },
  { id: 'printers', name: 'Drukarki 3D', image: printer, alt: 'Drukarka 3D', url: categoryUrls.printers },
  { id: 'print-materials', name: 'Materiały do druku 3D', image: filament, alt: 'Szpula filamentu', url: categoryUrls.printMaterials },
  { id: 'inverters', name: 'Falowniki', image: inverter, alt: 'Falownik hybrydowy', url: categoryUrls.inverters },
  { id: 'batteries', name: 'Akumulatory', image: battery, alt: 'Magazyn energii', url: categoryUrls.batteries },
]
