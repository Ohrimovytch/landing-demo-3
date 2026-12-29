// Світло на ялинці банера.
// x, y — центр точки, size — діаметр: усе у відсотках від банера 1920 × 897
// (x і size від ширини, y від висоти). Менший x — лівіше, менший y — вище.
// id — постійний номер точки, order — її черга у хвилі світла (від 0).
// На мобільному весь шар зменшується разом із ялинкою, окремі координати не потрібні.
export const LIGHT_COLORS = {
  yellow: '#ffc861',
  orange: '#ff9238',
  red: '#ff5230',
}

export const treeStar = { x: 42.97, y: 30.95, size: 5 }

// Порядок іде за гірляндою, а не за y: кожен виток спереду проходить ялинку зліва
// направо, ховається за неї й нижче знову з'являється зліва. Останній спускається наліво
export const treeLights = [
  // Верхівка
  { id: 1, order: 0, x: 42.97, y: 30.95, size: 0.7, color: 'yellow' },
  // Виток 1: зліва направо
  { id: 2, order: 1, x: 42.69, y: 37.17, size: 1.2, color: 'orange' },
  { id: 3, order: 2, x: 44.5, y: 37.78, size: 1.3, color: 'yellow' },
  { id: 4, order: 3, x: 44.89, y: 37.63, size: 0.7, color: 'yellow' },
  // Виток 2: зліва направо
  { id: 6, order: 4, x: 40.85, y: 39.88, size: 0.8, color: 'yellow' },
  { id: 7, order: 5, x: 41.35, y: 40.29, size: 0.7, color: 'orange' },
  { id: 8, order: 6, x: 41.36, y: 41.44, size: 1.1, color: 'orange' },
  { id: 5, order: 7, x: 42.81, y: 40, size: 0.8, color: 'yellow' },
  { id: 9, order: 8, x: 42.71, y: 42.69, size: 1.4, color: 'yellow' },
  { id: 11, order: 9, x: 42.94, y: 43.65, size: 0.6, color: 'yellow' },
  { id: 10, order: 10, x: 44.1, y: 42.7, size: 1, color: 'orange' },
  // Виток 3: зліва направо
  { id: 12, order: 11, x: 41.11, y: 43.97, size: 1.2, color: 'yellow' },
  { id: 13, order: 12, x: 40.45, y: 45.58, size: 1.1, color: 'red' },
  { id: 14, order: 13, x: 40.94, y: 45.64, size: 0.8, color: 'orange' },
  { id: 15, order: 14, x: 41, y: 46.49, size: 1.3, color: 'yellow' },
  { id: 16, order: 15, x: 43.49, y: 48.77, size: 1.6, color: 'yellow' },
  { id: 19, order: 16, x: 44.92, y: 49.02, size: 1.2, color: 'yellow' },
  { id: 17, order: 17, x: 44.69, y: 46.66, size: 0.8, color: 'red' },
  { id: 18, order: 18, x: 45.72, y: 46.9, size: 1.3, color: 'yellow' },
  // Виток 4, червоний: зліва направо
  { id: 20, order: 19, x: 39.72, y: 49, size: 1.3, color: 'orange' },
  { id: 21, order: 20, x: 41.9, y: 51.83, size: 0.7, color: 'red' },
  { id: 22, order: 21, x: 43.68, y: 51.66, size: 0.9, color: 'red' },
  { id: 23, order: 22, x: 44.97, y: 51.58, size: 0.9, color: 'red' },
  { id: 24, order: 23, x: 46.43, y: 52.12, size: 1.3, color: 'yellow' },
  // Виток 5: справа вниз наліво
  { id: 25, order: 24, x: 47.06, y: 54.52, size: 1.2, color: 'orange' },
  { id: 26, order: 25, x: 46.65, y: 56.24, size: 0.7, color: 'red' },
  { id: 28, order: 26, x: 45.51, y: 57.87, size: 0.9, color: 'yellow' },
  { id: 27, order: 27, x: 43.54, y: 56.23, size: 1.3, color: 'yellow' },
  { id: 29, order: 28, x: 42.3, y: 57.89, size: 1.4, color: 'orange' },
  { id: 30, order: 29, x: 41.55, y: 58.92, size: 1.3, color: 'yellow' },
  { id: 31, order: 30, x: 40.94, y: 59.03, size: 0.7, color: 'orange' },
]
