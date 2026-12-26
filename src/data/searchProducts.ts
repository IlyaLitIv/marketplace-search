export type Marketplace = 'Wildberries' | 'Ozon' | 'Яндекс Маркет' | 'DNS'

export type Product = {
  id: number
  title: string
  marketplace: Marketplace
  price: number
  url: string
  image: string
}

const testProducts: Product[] = [
  { id: 1, title: 'Беспроводные наушники', marketplace: 'Wildberries', price: 3490, url: 'https://www.wildberries.ru/', image: '🎧' },
  { id: 2, title: 'Рюкзак городской', marketplace: 'Wildberries', price: 2890, url: 'https://www.wildberries.ru/', image: '🎒' },
  { id: 3, title: 'Светодиодная лампа', marketplace: 'Wildberries', price: 1190, url: 'https://www.wildberries.ru/', image: '💡' },
  { id: 4, title: 'Умные часы', marketplace: 'Ozon', price: 5990, url: 'https://www.ozon.ru/', image: '⌚' },
  { id: 5, title: 'Термокружка', marketplace: 'Ozon', price: 1490, url: 'https://www.ozon.ru/', image: '☕' },
  { id: 6, title: 'Игровая клавиатура', marketplace: 'Ozon', price: 4290, url: 'https://www.ozon.ru/', image: '⌨️' },
  { id: 7, title: 'Портативная колонка', marketplace: 'Яндекс Маркет', price: 2790, url: 'https://market.yandex.ru/', image: '🔊' },
  { id: 8, title: 'Электрический чайник', marketplace: 'Яндекс Маркет', price: 2390, url: 'https://market.yandex.ru/', image: '🫖' },
  { id: 9, title: 'Настольная лампа', marketplace: 'Яндекс Маркет', price: 1890, url: 'https://market.yandex.ru/', image: '🏮' },
  { id: 10, title: 'Игровая мышь', marketplace: 'DNS', price: 2190, url: 'https://www.dns-shop.ru/', image: '🖱️' },
  { id: 11, title: 'SSD накопитель 1 ТБ', marketplace: 'DNS', price: 6790, url: 'https://www.dns-shop.ru/', image: '💾' },
  { id: 12, title: 'Монитор 27 дюймов', marketplace: 'DNS', price: 18990, url: 'https://www.dns-shop.ru/', image: '🖥️' },
]

export async function searchProducts(query: string, marketplaces: Marketplace[]): Promise<Product[]> {
  await new Promise((resolve) => window.setTimeout(resolve, 250))
  const normalizedQuery = query.trim().toLowerCase()

  return testProducts.filter((product) =>
    marketplaces.includes(product.marketplace)
    && (!normalizedQuery || product.title.toLowerCase().includes(normalizedQuery)),
  )
}
