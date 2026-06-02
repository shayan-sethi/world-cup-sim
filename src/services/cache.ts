export interface CacheEnvelope<T> {
  savedAt: number
  ttlMs: number
  value: T
}

export function loadCached<T>(key: string): T | null {
  try {
    const raw = localStorage.getItem(key)
    if (!raw) return null
    const env = JSON.parse(raw) as CacheEnvelope<T>
    if (!env || typeof env.savedAt !== 'number' || typeof env.ttlMs !== 'number') return null
    if (Date.now() - env.savedAt > env.ttlMs) return null
    return env.value
  } catch {
    return null
  }
}

export function saveCached<T>(key: string, value: T, ttlMs: number) {
  try {
    const env: CacheEnvelope<T> = { savedAt: Date.now(), ttlMs, value }
    localStorage.setItem(key, JSON.stringify(env))
  } catch {
    // ignore quota / serialization issues
  }
}

