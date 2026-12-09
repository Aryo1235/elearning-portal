'use client'

import { useCallback, useEffect, useState } from 'react'

interface FetchState<T> {
  data: T | null
  error: boolean
  loading: boolean
}

/**
 * Mengambil JSON dari API dan menyediakan tiga keadaan yang wajib ditampilkan
 * (memuat, error, data). `reload` dipakai tombol "Coba lagi" dan setelah menyimpan.
 */
export function useFetch<T>(url: string) {
  const [state, setState] = useState<FetchState<T>>({ data: null, error: false, loading: true })
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    let cancelled = false
    fetch(url)
      .then(async (response) => {
        if (!response.ok) throw new Error(`HTTP ${response.status}`)
        return (await response.json()) as T
      })
      .then((data) => {
        if (!cancelled) setState({ data, error: false, loading: false })
      })
      .catch(() => {
        if (!cancelled) setState({ data: null, error: true, loading: false })
      })
    return () => {
      cancelled = true
    }
  }, [url, attempt])

  const reload = useCallback(() => {
    setState((prev) => ({ ...prev, error: false, loading: true }))
    setAttempt((n) => n + 1)
  }, [])

  return { ...state, reload }
}

/** Waktu saat halaman dimuat, untuk menghitung sisa tenggat tanpa memanggil Date.now() saat render. */
export function useNow() {
  const [now] = useState(() => Date.now())
  return now
}
