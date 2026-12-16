'use client'

import { useCallback, useEffect, useState } from 'react'

/** Penyebab data gagal dimuat, supaya halaman bisa menyebutnya (NFR-18). */
export type LoadFailure = 'session' | 'forbidden' | 'missing' | 'server' | 'offline'

function failureOf(status: number): LoadFailure {
  if (status === 401) return 'session'
  if (status === 403) return 'forbidden'
  return status === 404 ? 'missing' : 'server'
}

interface FetchState<T> {
  data: T | null
  error: LoadFailure | null
  loading: boolean
}

/**
 * Mengambil JSON dari API dan menyediakan tiga keadaan yang wajib ditampilkan
 * (memuat, error, data). `reload` dipakai tombol "Coba lagi" dan setelah menyimpan.
 * Bila `url` berganti (mis. orang tua memilih anak lain), hasilnya langsung kembali ke keadaan memuat,
 * jadi data milik alamat sebelumnya tidak pernah tampil, tanpa perlu membuat ulang komponennya.
 */
export function useFetch<T>(url: string) {
  const [state, setState] = useState<FetchState<T> & { url: string }>({ data: null, error: null, loading: true, url })
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    let cancelled = false
    // fetch hanya gagal bila server tidak terjangkau; jawaban yang datang tetapi rusak dianggap galat server.
    const load = async (): Promise<{ data: T | null; error: LoadFailure | null }> => {
      const response = await fetch(url).catch(() => null)
      if (!response) return { data: null, error: 'offline' }
      if (!response.ok) return { data: null, error: failureOf(response.status) }
      try {
        return { data: (await response.json()) as T, error: null }
      } catch {
        return { data: null, error: 'server' }
      }
    }
    void load().then((result) => {
      if (!cancelled) setState({ ...result, loading: false, url })
    })
    return () => {
      cancelled = true
    }
  }, [url, attempt])

  const reload = useCallback(() => {
    setState((prev) => ({ ...prev, error: null, loading: true }))
    setAttempt((n) => n + 1)
  }, [])

  if (state.url !== url) return { data: null, error: null, loading: true, reload }
  return { data: state.data, error: state.error, loading: state.loading, reload }
}

/** Waktu saat halaman dimuat, untuk menghitung sisa tenggat tanpa memanggil Date.now() saat render. */
export function useNow() {
  const [now] = useState(() => Date.now())
  return now
}
