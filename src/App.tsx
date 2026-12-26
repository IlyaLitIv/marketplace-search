import { useEffect, useMemo, useRef, useState } from 'react'
import type { KeyboardEvent } from 'react'
import type { Marketplace } from './data/searchProducts'
import './App.css'

const marketplaces: Marketplace[] = ['Wildberries', 'Ozon', 'Яндекс Маркет', 'DNS']
const popularQueries = [
  'Наушники',
  'Смартфон',
  'Кроссовки',
  'Кофемашина',
  'Ноутбук',
  'Чайник',
]

const searchUrls: Record<Marketplace, (query: string) => string> = {
  Wildberries: (query) => `https://www.wildberries.ru/catalog/0/search.aspx?search=${encodeURIComponent(query)}`,
  Ozon: (query) => `https://www.ozon.ru/search/?text=${encodeURIComponent(query)}`,
  'Яндекс Маркет': (query) => `https://market.yandex.ru/search?text=${encodeURIComponent(query)}`,
  DNS: (query) => `https://www.dns-shop.ru/search/?q=${encodeURIComponent(query)}`,
}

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

function readQueryFromUrl() {
  return new URLSearchParams(window.location.search).get('q') ?? ''
}

function App() {
  const [query, setQuery] = useState(readQueryFromUrl)
  const [selectedMarketplaces, setSelectedMarketplaces] = useState<Marketplace[]>(marketplaces)
  const [history, setHistory] = useState<string[]>(readHistory)
  const [suggestionsOpen, setSuggestionsOpen] = useState(false)
  const [activeSuggestion, setActiveSuggestion] = useState(-1)
  const [blockedMarketplaces, setBlockedMarketplaces] = useState<Marketplace[]>([])
  const searchWrapRef = useRef<HTMLDivElement>(null)
  const hasQuery = query.trim().length > 0
  const canSearch = hasQuery && selectedMarketplaces.length > 0

  const suggestions = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase()
    const sources = [...history, ...popularQueries]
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

  useEffect(() => {
    const url = new URL(window.location.href)
    const trimmedQuery = query.trim()
    if (trimmedQuery) url.searchParams.set('q', trimmedQuery)
    else url.searchParams.delete('q')
    window.history.replaceState({}, '', `${url.pathname}${url.search}${url.hash}`)
  }, [query])

  useEffect(() => {
    const syncQueryFromUrl = () => setQuery(readQueryFromUrl())
    window.addEventListener('popstate', syncQueryFromUrl)
    return () => window.removeEventListener('popstate', syncQueryFromUrl)
  }, [])

  const saveHistory = (value: string) => {
    const trimmed = value.trim()
    if (!trimmed) return
    const next = [trimmed, ...history.filter((item) => item.toLowerCase() !== trimmed.toLowerCase())].slice(0, 10)
    setHistory(next)
    localStorage.setItem(historyKey, JSON.stringify(next))
  }

  const toggleMarketplace = (marketplace: Marketplace) => {
    setSelectedMarketplaces((current) =>
      current.includes(marketplace)
        ? current.filter((item) => item !== marketplace)
        : [...current, marketplace],
    )
  }

  const openSelected = (searchQuery = query) => {
    const trimmedQuery = searchQuery.trim()
    if (!trimmedQuery || selectedMarketplaces.length === 0) return

    saveHistory(trimmedQuery)
    setBlockedMarketplaces([])
    const blocked: Marketplace[] = []

    selectedMarketplaces.forEach((marketplace) => {
      const openedWindow = window.open(searchUrls[marketplace](trimmedQuery), '_blank')
      if (openedWindow) {
        try {
          openedWindow.opener = null
        } catch {
          // Cross-origin navigation can restrict opener access in some browsers.
        }
      } else {
        blocked.push(marketplace)
      }
    })

    if (blocked.length > 0) setBlockedMarketplaces(blocked)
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
      openSelected(chosen)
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
            <p className="subtitle">Выберите площадки и продолжите поиск на их сайтах</p>
          </div>

          <div className="search-wrap" ref={searchWrapRef}>
            <form className="search" onSubmit={(event) => {
              event.preventDefault()
              openSelected()
            }}>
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
              <button type="submit" disabled={!canSearch}>Найти</button>
            </form>
            {!canSearch && (
              <p className="search-requirement" role="status">
                {!hasQuery && selectedMarketplaces.length === 0
                  ? 'Введите запрос и выберите хотя бы одну площадку.'
                  : !hasQuery
                    ? 'Введите запрос для поиска.'
                    : 'Выберите хотя бы одну площадку.'}
              </p>
            )}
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
                <a
                  key={marketplace}
                  href={hasQuery ? searchUrls[marketplace](query.trim()) : undefined}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-disabled={!hasQuery}
                  className={!hasQuery ? 'disabled' : ''}
                  onClick={(event) => {
                    if (!hasQuery) {
                      event.preventDefault()
                      return
                    }
                    saveHistory(query.trim())
                  }}
                  onAuxClick={(event) => {
                    if (event.button === 1 && hasQuery) saveHistory(query.trim())
                  }}
                >
                  {externalLabel[marketplace]}
                </a>
              ))}
              <button type="button" onClick={() => openSelected()} disabled={!canSearch}>
                Открыть все выбранные маркетплейсы
              </button>
            </div>
            {blockedMarketplaces.length > 0 && (
              <div className="popup-warning" role="alert">
                <p>Браузер заблокировал часть вкладок. Разрешите всплывающие окна для этого сайта:</p>
                <div>
                  {blockedMarketplaces.map((marketplace) => (
                    <a
                      key={marketplace}
                      href={searchUrls[marketplace](query.trim())}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      Открыть {externalLabel[marketplace].replace('Искать ', '')}
                    </a>
                  ))}
                </div>
              </div>
            )}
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

        <p className="disclaimer">Сервис не связан с маркетплейсами Wildberries, Ozon, Яндекс Маркет или DNS.</p>
      </main>
    </div>
  )
}

export default App
