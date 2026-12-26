import { useEffect, useMemo, useRef, useState } from 'react'
import type { KeyboardEvent } from 'react'
import './App.css'

type Marketplace = 'Wildberries' | 'Ozon' | 'Яндекс Маркет' | 'DNS'

type Product = {
  id: number
  name: string
  marketplace: Marketplace
  price: number
  emoji: string
  color: string
}

const marketplaces: Marketplace[] = ['Wildberries', 'Ozon', 'Яндекс Маркет', 'DNS']

const searchUrls: Record<Marketplace, (query: string) => string> = {
  Wildberries: (query) => `https://www.wildberries.ru/catalog/0/search.aspx?search=${encodeURIComponent(query)}`,
  Ozon: (query) => `https://www.ozon.ru/search/?text=${encodeURIComponent(query)}`,
  'Яндекс Маркет': (query) => `https://market.yandex.ru/search?text=${encodeURIComponent(query)}`,
  DNS: (query) => `https://www.dns-shop.ru/search/?q=${encodeURIComponent(query)}`,
}

const products: Product[] = [
  { id: 1, name: 'Беспроводные наушники', marketplace: 'Wildberries', price: 3490, emoji: '🎧', color: '#ffe2ef' },
  { id: 2, name: 'Рюкзак городской', marketplace: 'Wildberries', price: 2890, emoji: '🎒', color: '#dff7ff' },
  { id: 3, name: 'Светодиодная лампа', marketplace: 'Wildberries', price: 1190, emoji: '💡', color: '#fff2b8' },
  { id: 4, name: 'Умные часы', marketplace: 'Ozon', price: 5990, emoji: '⌚', color: '#dff1ff' },
  { id: 5, name: 'Термокружка', marketplace: 'Ozon', price: 1490, emoji: '☕', color: '#ffe8d6' },
  { id: 6, name: 'Игровая клавиатура', marketplace: 'Ozon', price: 4290, emoji: '⌨️', color: '#e9ddff' },
  { id: 7, name: 'Портативная колонка', marketplace: 'Яндекс Маркет', price: 2790, emoji: '🔊', color: '#dcf5e7' },
  { id: 8, name: 'Электрический чайник', marketplace: 'Яндекс Маркет', price: 2390, emoji: '🫖', color: '#ffe1d8' },
  { id: 9, name: 'Настольная лампа', marketplace: 'Яндекс Маркет', price: 1890, emoji: '🏮', color: '#fff1bd' },
  { id: 10, name: 'Игровая мышь', marketplace: 'DNS', price: 2190, emoji: '🖱️', color: '#dcecff' },
  { id: 11, name: 'SSD накопитель 1 ТБ', marketplace: 'DNS', price: 6790, emoji: '💾', color: '#e6e4ff' },
  { id: 12, name: 'Монитор 27 дюймов', marketplace: 'DNS', price: 18990, emoji: '🖥️', color: '#daf4f2' },
]

const marketplaceClass: Record<Marketplace, string> = {
  Wildberries: 'wildberries',
  Ozon: 'ozon',
  'Яндекс Маркет': 'yandex',
  DNS: 'dns',
}

const historyKey = 'marketplace-search-history'

function readHistory() {
  try {
    const value = JSON.parse(localStorage.getItem(historyKey) ?? '[]')
    return Array.isArray(value) ? value.filter((item): item is string => typeof item === 'string').slice(0, 10) : []
  } catch {
    return []
  }
}

function formatPrice(price: number) {
  return new Intl.NumberFormat('ru-RU').format(price) + ' ₽'
}

function App() {
  const [query, setQuery] = useState('')
  const [selectedMarketplaces, setSelectedMarketplaces] = useState<Marketplace[]>(marketplaces)
  const [history, setHistory] = useState<string[]>(readHistory)
  const [suggestionsOpen, setSuggestionsOpen] = useState(false)
  const [activeSuggestion, setActiveSuggestion] = useState(-1)
  const searchWrapRef = useRef<HTMLDivElement>(null)
  const hasQuery = query.trim().length > 0

  const suggestions = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase()
    const sources = [...history, ...products.map((product) => product.name)]
    const seen = new Set<string>()

    return sources.filter((item) => {
      const normalizedItem = item.toLowerCase()
      const key = normalizedItem
      if (seen.has(key) || (normalizedQuery && !normalizedItem.includes(normalizedQuery))) return false
      seen.add(key)
      return true
    }).slice(0, 6)
  }, [history, query])

  useEffect(() => {
    const closeOutside = (event: MouseEvent) => {
      if (!searchWrapRef.current?.contains(event.target as Node)) setSuggestionsOpen(false)
    }
    document.addEventListener('mousedown', closeOutside)
    return () => document.removeEventListener('mousedown', closeOutside)
  }, [])

  useEffect(() => {
    setActiveSuggestion(-1)
  }, [query])

  const saveHistory = (value: string) => {
    const trimmed = value.trim()
    if (!trimmed) return
    const next = [trimmed, ...history.filter((item) => item.toLowerCase() !== trimmed.toLowerCase())].slice(0, 10)
    setHistory(next)
    localStorage.setItem(historyKey, JSON.stringify(next))
  }

  const visibleProducts = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase()
    return products.filter((product) =>
      selectedMarketplaces.includes(product.marketplace)
      && (!normalizedQuery || product.name.toLowerCase().includes(normalizedQuery)),
    )
  }, [query, selectedMarketplaces])

  const toggleMarketplace = (marketplace: Marketplace) => {
    setSelectedMarketplaces((current) =>
      current.includes(marketplace)
        ? current.filter((item) => item !== marketplace)
        : [...current, marketplace],
    )
  }

  const openSearch = (marketplace: Marketplace) => {
    if (!hasQuery) return
    saveHistory(query.trim())
    window.open(searchUrls[marketplace](query.trim()), '_blank', 'noopener,noreferrer')
  }

  const openSelected = () => {
    if (!hasQuery) return
    saveHistory(query.trim())

    selectedMarketplaces.forEach((marketplace) => {
      const link = document.createElement('a')
      link.href = searchUrls[marketplace](query.trim())
      link.target = '_blank'
      link.rel = 'noopener noreferrer'
      document.body.appendChild(link)
      link.click()
      link.remove()
    })
  }

  const handleSearchKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Escape') {
      setSuggestionsOpen(false)
      setActiveSuggestion(-1)
      return
    }
    if (event.key === 'ArrowDown') {
      event.preventDefault()
      setSuggestionsOpen(true)
      setActiveSuggestion((current) => suggestions.length ? (current + 1) % suggestions.length : -1)
      return
    }
    if (event.key === 'ArrowUp') {
      event.preventDefault()
      setSuggestionsOpen(true)
      setActiveSuggestion((current) => suggestions.length ? (current <= 0 ? suggestions.length - 1 : current - 1) : -1)
      return
    }
    if (event.key === 'Enter') {
      event.preventDefault()
      const chosen = activeSuggestion >= 0 ? suggestions[activeSuggestion] : query.trim()
      if (!chosen) return
      setQuery(chosen)
      saveHistory(chosen)
      setSuggestionsOpen(false)
      setActiveSuggestion(-1)
    }
  }

  const externalLabel: Record<Marketplace, string> = {
    Wildberries: 'Искать на Wildberries',
    Ozon: 'Искать на Ozon',
    'Яндекс Маркет': 'Искать на Яндекс Маркете',
    DNS: 'Искать в DNS',
  }

  return (
    <div className="app">
      <header className="topbar">
        <a className="brand" href="/" aria-label="Маркет-поиск на главную">
          <span className="brand-mark">М</span>
          Маркет-поиск
        </a>
      </header>

      <main>
        <section className="hero">
          <div>
            <p className="eyebrow">Сравнение предложений</p>
            <h1>Найдите товар по лучшей цене</h1>
            <p className="subtitle">Выберите площадки и сравните тестовые предложения</p>
          </div>

          <div className="search-wrap" ref={searchWrapRef}>
            <form className="search" onSubmit={(event) => event.preventDefault()}>
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                onFocus={() => setSuggestionsOpen(true)}
                onKeyDown={handleSearchKeyDown}
                placeholder="Что хотите найти?"
                aria-label="Поиск товаров"
                role="combobox"
                aria-expanded={suggestionsOpen}
                aria-controls="search-suggestions"
                aria-autocomplete="list"
              />
              <button type="submit">Найти</button>
            </form>
            {suggestionsOpen && suggestions.length > 0 && (
              <div className="search-suggestions" id="search-suggestions" role="listbox">
                {suggestions.map((suggestion, index) => (
                  <button
                    type="button"
                    role="option"
                    aria-selected={activeSuggestion === index}
                    className={activeSuggestion === index ? 'active' : ''}
                    key={suggestion}
                    onMouseDown={(event) => event.preventDefault()}
                    onClick={() => {
                      setQuery(suggestion)
                      setSuggestionsOpen(false)
                      setActiveSuggestion(-1)
                    }}
                  >
                    {suggestion}
                  </button>
                ))}
              </div>
            )}

            <div className="external-searches">
              {marketplaces.map((marketplace) => (
                <button
                  type="button"
                  key={marketplace}
                  onClick={() => openSearch(marketplace)}
                  disabled={!hasQuery}
                >
                  {externalLabel[marketplace]}
                </button>
              ))}
              <button type="button" onClick={openSelected} disabled={!hasQuery || selectedMarketplaces.length === 0}>
                Открыть все выбранные маркетплейсы
              </button>
            </div>
          </div>

          <div className="marketplaces" aria-label="Площадки">
            {marketplaces.map((marketplace) => {
              const active = selectedMarketplaces.includes(marketplace)
              return (
                <button
                  type="button"
                  key={marketplace}
                  className={`marketplace-button ${marketplaceClass[marketplace]} ${active ? 'active' : ''}`}
                  aria-pressed={active}
                  onClick={() => toggleMarketplace(marketplace)}
                >
                  <span className="marketplace-dot" />
                  {marketplace}
                </button>
              )
            })}
          </div>
        </section>

        <section className="catalog">
          <div className="catalog-heading">
            <h2>Товары</h2>
            <span>{visibleProducts.length} предложений</span>
          </div>

          <div className="product-grid">
            {visibleProducts.map((product) => (
              <article className="product-card" key={product.id}>
                <div className="product-image" style={{ backgroundColor: product.color }}>
                  <span>{product.emoji}</span>
                  <b className={`product-market ${marketplaceClass[product.marketplace]}`}>
                    {product.marketplace}
                  </b>
                  <i className="example-badge">пример</i>
                </div>
                <div className="product-info">
                  <h3>{product.name}</h3>
                  <strong>{formatPrice(product.price)}</strong>
                </div>
              </article>
            ))}
          </div>
        </section>
      </main>
    </div>
  )
}

export default App
