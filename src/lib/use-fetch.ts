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
 * Bila `url` berganti (mis. orang tua memilih anak lain), hasilnya langsung kembali ke keadaan memuat,
 * jadi data milik alamat sebelumnya tidak pernah tampil, tanpa perlu membuat ulang komponennya.
 */
export function useFetch<T>(url: string) {
  const [state, setState] = useState<FetchState<T> & { url: string }>({ data: null, error: false, loading: true, url })
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    let cancelled = false
    fetch(url)
      .then(async (response) => {
        if (!response.ok) throw new Error(`HTTP ${response.status}`)
        return (await response.json()) as T
      })
      .then((data) => {
        if (!cancelled) setState({ data, error: false, loading: false, url })
      })
      .catch(() => {
        if (!cancelled) setState({ data: null, error: true, loading: false, url })
      })
    return () => {
      cancelled = true
    }
  }, [url, attempt])

  const reload = useCallback(() => {
    setState((prev) => ({ ...prev, error: false, loading: true }))
    setAttempt((n) => n + 1)
  }, [])

  if (state.url !== url) return { data: null, error: false, loading: true, reload }
  return { data: state.data, error: state.error, loading: state.loading, reload }
}

/** Waktu saat halaman dimuat, untuk menghitung sisa tenggat tanpa memanggil Date.now() saat render. */
export function useNow() {
  const [now] = useState(() => Date.now())
  return now
}
