import { useState, useEffect, useCallback, useRef } from "react"

interface SWROptions<T> {
  key: string
  fetcher: () => Promise<T>
  ttlMs?: number
}

interface SWRResult<T> {
  data: T | null
  isLoading: boolean
  isValidating: boolean
  error: string | null
  /**
   * Fetches fresh data. Resolves to the fresh data, or null when the fetch
   * failed or was superseded by a newer revalidate call.
   */
  revalidate: () => Promise<T | null>
}

interface CacheEntry<T> {
  data: T
  cachedAt: number
  expiresAt: number
}

function getCacheKey(key: string): string {
  return `swr_${key}`
}

export function getFromCache<T>(key: string): T | null {
  if (typeof window === "undefined") return null
  try {
    const raw = localStorage.getItem(getCacheKey(key))
    if (!raw) return null
    const entry: CacheEntry<T> = JSON.parse(raw)
    if (Date.now() > entry.expiresAt) {
      localStorage.removeItem(getCacheKey(key))
      return null
    }
    return entry.data
  } catch {
    return null
  }
}

export function setToCache<T>(key: string, data: T, ttlMs: number): void {
  if (typeof window === "undefined") return
  try {
    // 同じprefixの古いキャッシュを削除する
    // 例: key="today_logs_2026-08-05" のとき prefix="today_logs" となり、
    //     "swr_today_logs_*"（自分自身を除く）を削除する。
    // これにより日付をサフィックスに持つキーが古い日付のまま蓄積しない。
    // 注意: prefix はアンダースコア区切りの最後のセグメントを除いたもの。
    //   "today_logs_2026-08-05" → ["today","logs","2026-08-05"] → prefix="today_logs"
    //   "persistent_todos"      → ["persistent","todos"]        → prefix="persistent"
    //   "scheduled_todos_today" → ["scheduled","todos","today"] → prefix="scheduled_todos"
    const keyParts = key.split("_")
    if (keyParts.length > 1) {
      const prefix = keyParts.slice(0, -1).join("_")
      Object.keys(localStorage)
        .filter((k) => k.startsWith(`swr_${prefix}_`) && k !== `swr_${key}`)
        .forEach((k) => localStorage.removeItem(k))
    }

    const entry: CacheEntry<T> = {
      data,
      cachedAt: Date.now(),
      expiresAt: Date.now() + ttlMs,
    }
    localStorage.setItem(getCacheKey(key), JSON.stringify(entry))
  } catch {
    // localStorage が使えない場合は無視
  }
}

export function invalidateSWRCache(key: string): void {
  if (typeof window === "undefined") return
  try {
    localStorage.removeItem(getCacheKey(key))
  } catch {
    // 無視
  }
}

export function invalidateSWRCachePrefix(prefix: string): void {
  if (typeof window === "undefined") return
  try {
    const keys = Object.keys(localStorage).filter((k) =>
      k.startsWith(`swr_${prefix}`)
    )
    keys.forEach((k) => localStorage.removeItem(k))
  } catch {
    // 無視
  }
}

export function useStaleWhileRevalidate<T>({
  key,
  fetcher,
  ttlMs = 30 * 60 * 1000,
}: SWROptions<T>): SWRResult<T> {
  const initialCached = getFromCache<T>(key)
  const [data, setData] = useState<T | null>(initialCached)
  const [isLoading, setIsLoading] = useState<boolean>(initialCached === null)
  const [isValidating, setIsValidating] = useState<boolean>(false)
  const [error, setError] = useState<string | null>(null)

  // fetcher を ref で保持して revalidate の依存から除外
  const fetcherRef = useRef(fetcher)
  useEffect(() => {
    fetcherRef.current = fetcher
  }, [fetcher])

  // 最後に開始した revalidate の番号。並行して走った revalidate のうち、
  // 遅れて返ってきた古い応答で新しいデータを上書きしないために使う。
  const latestRequestIdRef = useRef(0)

  const revalidate = useCallback(async (): Promise<T | null> => {
    const requestId = ++latestRequestIdRef.current
    const isLatest = (): boolean => requestId === latestRequestIdRef.current
    setIsValidating(true)
    try {
      const fresh = await fetcherRef.current()
      if (!isLatest()) return null
      setData(fresh)
      setToCache(key, fresh, ttlMs)
      setError(null)
      return fresh
    } catch {
      if (isLatest()) setError("データの取得に失敗しました")
      return null
    } finally {
      if (isLatest()) {
        setIsValidating(false)
        setIsLoading(false)
      }
    }
  }, [key, ttlMs])

  // key が変わったときにキャッシュ状態をリセット
  useEffect(() => {
    const cached = getFromCache<T>(key)
    setData(cached)
    setIsLoading(cached === null)
    setError(null)
  }, [key])

  // マウント時・key 変更時に自動 revalidate
  useEffect(() => {
    revalidate()
  }, [revalidate])

  return { data, isLoading, isValidating, error, revalidate }
}
