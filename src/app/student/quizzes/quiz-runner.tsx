'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, Clock } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Dialog } from '@/components/ui/dialog'
import { FormMessage } from '@/components/ui/field'
import { Score } from '@/components/ui/score'
import { StatusText } from '@/components/ui/status'
import { fill, useLanguage } from '@/contexts/LanguageContext'
import { formatCountdown } from '@/lib/format'
import { cn } from '@/lib/utils'
import type { QuizResult, QuizSaved, QuizStart, StudentQuiz } from '@/types/api'

const pad = (n: number) => (n < 10 ? `0${n}` : String(n))
const SAVE_RETRY_MS = 5000

type Phase = 'loading' | 'error' | 'answering' | 'confirm' | 'submitting' | 'result'
type ErrorKind = 'start' | 'invalid' | 'submitted' | 'expired' | 'session' | 'unavailable' | 'rejected'
type Answers = Record<string, string>

/** Pilihan yang belum dikonfirmasi server: id soal ke { a: id opsi, t: waktu dipilih menurut jam server }. */
type Pending = Record<string, { a: string; t: number }>

/**
 * Pilihan jawaban disimpan di server setiap dipilih (dinilai bila waktu habis sebelum dikirim, KT-20 a).
 * Perangkat menyimpan salinan plus daftar pilihan yang belum dikonfirmasi server; hanya daftar itu yang
 * dikirim ulang, supaya salinan lama di perangkat tidak menimpa pilihan yang lebih baru dari perangkat lain.
 */
const storageKey = (submissionId: string) => `quiz-answers:${submissionId}`

function readPending(attempt: QuizStart): Pending {
  try {
    const raw = window.localStorage.getItem(storageKey(attempt.submissionId))
    if (!raw) return {}
    const saved = (JSON.parse(raw) as { pending?: Record<string, { a?: unknown; t?: unknown }> }).pending ?? {}
    const valid: Pending = {}
    for (const question of attempt.questions) {
      const entry = saved[question.id]
      if (
        entry &&
        typeof entry.a === 'string' &&
        typeof entry.t === 'number' &&
        question.answers.some((answer) => answer.id === entry.a)
      ) {
        valid[question.id] = { a: entry.a, t: entry.t }
      }
    }
    return valid
  } catch {
    return {}
  }
}

function writeLocal(submissionId: string, copy: { answers: Answers; pending: Pending } | null) {
  try {
    if (copy) window.localStorage.setItem(storageKey(submissionId), JSON.stringify(copy))
    else window.localStorage.removeItem(storageKey(submissionId))
  } catch {
    // Penyimpanan perangkat penuh atau diblokir: jawaban tetap ada di memori dan di server.
  }
}

const withPending = (saved: Answers, pending: Pending): Answers => ({
  ...saved,
  ...Object.fromEntries(Object.entries(pending).map(([questionId, pick]) => [questionId, pick.a])),
})

async function errorCode(response: Response): Promise<string | undefined> {
  try {
    return ((await response.json()) as { code?: string }).code
  } catch {
    return undefined
  }
}

/**
 * Galat yang tidak akan hilang bila dicoba lagi (sesi habis, kuis dinonaktifkan, sudah dikirim, dst.).
 * null berarti galat server 5xx: aman dicoba lagi, pilihan siswa tetap tersimpan.
 */
async function permanentError(response: Response): Promise<ErrorKind | null> {
  if (response.status >= 500) return null
  if (response.status === 401 || response.status === 403) return 'session'
  if (response.status === 404) return 'unavailable'
  if (response.status === 422) return 'invalid'
  if (response.status === 409) {
    const code = await errorCode(response)
    return code === 'submitted' ? 'submitted' : code === 'expired' ? 'expired' : 'start'
  }
  return 'rejected'
}

/**
 * Pengerjaan satu kuis (FR-SIS-06, FR-SIS-07, KT-20 a): mulai di server, hitung mundur dari
 * waktu server, kirim otomatis saat waktu habis, lalu tampilkan nilai dan ketuntasan KKM.
 */
export function QuizRunner({
  quiz,
  onClose,
}: {
  quiz: StudentQuiz
  /** pending selesai setelah permintaan mulai kuis selesai, supaya daftar dimuat ulang sesudahnya. */
  onClose: (pending: Promise<unknown>) => void
}) {
  const { dict } = useLanguage()
  const t = dict.quizzes
  const [phase, setPhase] = useState<Phase>('loading')
  const [errorKind, setErrorKind] = useState<ErrorKind>('start')
  const [attempt, setAttempt] = useState<QuizStart | null>(null)
  const [answers, setAnswers] = useState<Answers>({})
  const [index, setIndex] = useState(0)
  const [result, setResult] = useState<QuizResult | null>(null)
  const [submitFailed, setSubmitFailed] = useState(false)
  const [timedOut, setTimedOut] = useState(false)
  const [now, setNow] = useState(() => Date.now())
  const [startKey, setStartKey] = useState(0)
  // Selisih jam server dan jam perangkat, supaya hitung mundur tidak tertipu jam perangkat yang salah.
  const offsetRef = useRef(0)
  const sendingRef = useRef(false)
  const questionRef = useRef<HTMLDivElement>(null)
  const bodyRef = useRef<HTMLDivElement>(null)
  const startRef = useRef<Promise<unknown>>(Promise.resolve())
  const answersRef = useRef<Answers>({})
  const phaseRef = useRef<Phase>('loading')
  // Antrean simpan: paling banyak satu permintaan berjalan; yang dikirim hanya pilihan yang belum dikonfirmasi.
  const pendingRef = useRef<Pending>({})
  const savingRef = useRef(false)
  const saveStoppedRef = useRef(false)
  const unmountedRef = useRef(false)
  const retryRef = useRef<number | undefined>(undefined)
  const [saveFailed, setSaveFailed] = useState(false)

  useEffect(() => {
    phaseRef.current = phase
  }, [phase])

  useEffect(() => {
    unmountedRef.current = false
    return () => {
      unmountedRef.current = true
    }
  }, [])

  const stopSaving = useCallback((submissionId: string) => {
    saveStoppedRef.current = true
    pendingRef.current = {}
    window.clearTimeout(retryRef.current)
    writeLocal(submissionId, null)
  }, [])

  // Galat permanen saat menyimpan (kuis sudah dinilai, dinonaktifkan, sesi habis) langsung ditampilkan.
  const showSaveError = useCallback(
    (kind: ErrorKind, submissionId: string) => {
      if (kind === 'submitted' || kind === 'expired') stopSaving(submissionId)
      else saveStoppedRef.current = true
      if (kind === 'rejected') return
      if (phaseRef.current !== 'answering' && phaseRef.current !== 'confirm') return
      setErrorKind(kind)
      setPhase('error')
    },
    [stopSaving],
  )

  const savePicks = useCallback(
    (picks: Pending, keepalive: boolean) =>
      fetch(`/api/quizzes/${quiz.id}/answers`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          picks: Object.entries(picks).map(([questionId, pick]) => ({ questionId, answerId: pick.a, at: pick.t })),
        }),
        keepalive,
      }),
    [quiz.id],
  )

  const runSaves = useCallback(
    async (submissionId: string) => {
      if (savingRef.current) return
      savingRef.current = true
      try {
        while (!saveStoppedRef.current && !unmountedRef.current) {
          const batch = pendingRef.current
          if (Object.keys(batch).length === 0) break
          let saved: QuizSaved | null = null
          try {
            const response = await savePicks(batch, true)
            if (response.ok) saved = (await response.json()) as QuizSaved
            else {
              const kind = await permanentError(response)
              if (kind) {
                showSaveError(kind, submissionId)
                return
              }
            }
          } catch {
            // Jaringan putus: dicoba lagi di bawah.
          }
          if (unmountedRef.current || saveStoppedRef.current) return
          if (!saved) {
            setSaveFailed(true)
            window.clearTimeout(retryRef.current)
            retryRef.current = window.setTimeout(() => void runSaves(submissionId), SAVE_RETRY_MS)
            return
          }
          // Yang sudah dikonfirmasi dilepas, kecuali soal itu dipilih ulang selama permintaan berjalan.
          const pending = { ...pendingRef.current }
          for (const [questionId, pick] of Object.entries(batch)) {
            if (pending[questionId]?.t === pick.t) delete pending[questionId]
          }
          pendingRef.current = pending
          const merged = withPending(saved.savedAnswers, pending)
          answersRef.current = merged
          setAnswers(merged)
          writeLocal(submissionId, { answers: merged, pending })
          setSaveFailed(false)
        }
      } finally {
        savingRef.current = false
      }
    },
    [savePicks, showSaveError],
  )

  const queueSave = useCallback(
    (submissionId: string) => {
      window.clearTimeout(retryRef.current)
      void runSaves(submissionId)
    },
    [runSaves],
  )

  // Begitu koneksi kembali, pilihan yang belum tersimpan langsung dikirim. Saat dialog ditutup, pilihan
  // yang belum terkirim dikirim sekali lagi (keepalive), tanpa antrean coba ulang yang tertinggal.
  useEffect(() => {
    if (!attempt) return
    const submissionId = attempt.submissionId
    const retryNow = () => {
      if (Object.keys(pendingRef.current).length > 0) queueSave(submissionId)
    }
    window.addEventListener('online', retryNow)
    return () => {
      window.removeEventListener('online', retryNow)
      window.clearTimeout(retryRef.current)
      if (!saveStoppedRef.current && Object.keys(pendingRef.current).length > 0) {
        savePicks(pendingRef.current, true).catch(() => {})
      }
    }
  }, [attempt, queueSave, savePicks])

  useEffect(() => {
    let cancelled = false
    startRef.current = fetch(`/api/quizzes/${quiz.id}/start`, { method: 'POST' })
      .then(async (response) => {
        if (cancelled) return
        if (response.ok) {
          const data = (await response.json()) as QuizStart
          if (cancelled) return
          offsetRef.current = new Date(data.serverNow).getTime() - Date.now()
          // Server memegang pilihan yang sudah terkirim. Perangkat hanya menambahkan pilihan yang belum
          // dikonfirmasi; server memutuskan per soal mana yang lebih baru.
          const pending = readPending(data)
          const merged = withPending(data.savedAnswers, pending)
          pendingRef.current = pending
          saveStoppedRef.current = false
          answersRef.current = merged
          setAttempt(data)
          setAnswers(merged)
          if (Object.keys(pending).length > 0) queueSave(data.submissionId)
          setIndex(0)
          setNow(Date.now())
          setPhase('answering')
          return
        }
        const kind = await permanentError(response)
        if (cancelled) return
        setErrorKind(kind ?? 'start')
        setPhase('error')
      })
      .catch(() => {
        if (cancelled) return
        setErrorKind('start')
        setPhase('error')
      })
    return () => {
      cancelled = true
    }
  }, [quiz.id, startKey, queueSave])

  const deadline = attempt?.deadline ? new Date(attempt.deadline).getTime() : null
  const remaining = deadline === null ? null : deadline - (now + offsetRef.current)
  const timerRunning = deadline !== null && (phase === 'answering' || phase === 'confirm' || phase === 'submitting')

  useEffect(() => {
    if (!timerRunning) return
    const id = window.setInterval(() => setNow(Date.now()), 1000)
    return () => window.clearInterval(id)
  }, [timerRunning])

  const submit = useCallback(async () => {
    if (!attempt || sendingRef.current) return
    sendingRef.current = true
    setSubmitFailed(false)
    setPhase('submitting')
    try {
      const response = await fetch(`/api/quizzes/${quiz.id}/submit`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ answers }),
      })
      if (response.ok) {
        setResult((await response.json()) as QuizResult)
        stopSaving(attempt.submissionId)
        setPhase('result')
        return
      }
      const kind = await permanentError(response)
      if (kind) {
        setErrorKind(kind)
        if (kind === 'submitted' || kind === 'expired') stopSaving(attempt.submissionId)
        setPhase('error')
        return
      }
      throw new Error(`HTTP ${response.status}`)
    } catch {
      // Gagal jaringan atau server: pilihan tetap tersimpan, siswa bisa mencoba kirim lagi.
      setSubmitFailed(true)
      setPhase('confirm')
    } finally {
      sendingRef.current = false
    }
  }, [answers, attempt, quiz.id, stopSaving])

  // Waktu habis: kirim otomatis sekali. Server masih menerima sampai 60 detik setelah batas waktu.
  useEffect(() => {
    if (remaining === null || remaining > 0 || timedOut) return
    if (phase !== 'answering' && phase !== 'confirm') return
    setTimedOut(true)
    void submit()
  }, [phase, remaining, submit, timedOut])

  const choose = (questionId: string, answerId: string) => {
    if (!attempt) return
    const next = { ...answersRef.current, [questionId]: answerId }
    pendingRef.current = { ...pendingRef.current, [questionId]: { a: answerId, t: Date.now() + offsetRef.current } }
    answersRef.current = next
    setAnswers(next)
    writeLocal(attempt.submissionId, { answers: next, pending: pendingRef.current })
    queueSave(attempt.submissionId)
  }

  const questions = attempt?.questions ?? []
  const total = questions.length
  const question = questions[index]
  const isLast = index === total - 1
  const answeredCount = questions.filter((q) => answers[q.id]).length
  const unanswered = total - answeredCount

  const goTo = (next: number) => {
    setIndex(Math.min(Math.max(0, next), total - 1))
    requestAnimationFrame(() => questionRef.current?.focus())
  }

  const busy = phase === 'submitting'
  const close = () => {
    if (!busy) onClose(startRef.current)
  }

  // Setiap pergantian layar memindahkan fokus ke isi layar baru, supaya pengguna papan ketik
  // dan pembaca layar tidak tertinggal di tombol yang sudah hilang.
  const previousPhase = useRef<Phase>('loading')
  useEffect(() => {
    if (previousPhase.current === phase) return
    previousPhase.current = phase
    if (phase === 'submitting' || phase === 'loading') return
    requestAnimationFrame(() => (phase === 'answering' ? questionRef.current : bodyRef.current)?.focus())
  }, [phase])

  // Peringatan untuk pembaca layar hanya pada 5 menit dan 1 menit terakhir, bukan setiap detik.
  const minutesLeft = remaining === null ? null : Math.ceil(remaining / 60000)
  const warning =
    minutesLeft !== null && remaining !== null && remaining > 0 && (minutesLeft === 5 || minutesLeft === 1)
      ? fill(t.timeWarning, { n: minutesLeft })
      : ''
  const timerTone = remaining === null ? 'text-ink' : remaining <= 60000 ? 'text-danger' : remaining <= 300000 ? 'text-due' : 'text-ink'

  const description =
    phase === 'answering' || phase === 'confirm' || phase === 'submitting'
      ? fill(t.answered, { a: answeredCount, n: total })
      : undefined

  const errorMessage = {
    start: t.startError,
    invalid: t.invalidQuiz,
    submitted: t.alreadySubmitted,
    expired: t.expiredError,
    session: t.sessionExpired,
    unavailable: t.unavailable,
    rejected: t.rejected,
  }[errorKind]

  let body: React.ReactNode = null
  let footer: React.ReactNode = null

  if (phase === 'loading') {
    body = (
      <p role="status" className="text-base leading-[26px] text-muted">
        {t.starting}
      </p>
    )
  } else if (phase === 'error') {
    body = <FormMessage>{errorMessage}</FormMessage>
    footer = (
      <div key="error" className="flex w-full flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <Button variant="secondary" onClick={close}>
          {dict.common.close}
        </Button>
        {errorKind === 'start' && (
          <Button
            variant="primary"
            onClick={() => {
              setPhase('loading')
              setStartKey((n) => n + 1)
            }}
          >
            {dict.common.retry}
          </Button>
        )}
      </div>
    )
  } else if (phase === 'result' && result) {
    body = (
      <div role="status">
        <p className="text-base leading-[26px] text-muted">{t.resultLead}</p>
        <Score value={result.score} max={100} size="focus" className="mt-2" />
        <p className="mt-4 text-lg leading-[26px] font-medium text-ink">
          {fill(t.resultCorrect, { c: result.correct, n: result.total })}
        </p>
        <p className="mt-2">
          <StatusText tone={result.passed ? 'ink' : 'danger'}>
            {result.passed ? dict.grades.passed : dict.grades.notPassed}
          </StatusText>
          <span aria-hidden="true" className="text-sm text-muted">
            {' · '}
          </span>
          <span className="text-sm leading-[22px] text-muted">{fill(dict.grades.kkm, { n: result.kkm })}</span>
        </p>
        <p className="mt-6 text-sm leading-[22px] text-muted">{dict.grades.autoGraded}</p>
      </div>
    )
    footer = (
      <div key="result" className="flex w-full justify-end">
        <Button variant="primary" onClick={close} className="w-full sm:w-auto">
          {dict.common.close}
        </Button>
      </div>
    )
  } else if ((phase === 'confirm' || phase === 'submitting') && !timedOut) {
    body = (
      <div className="space-y-4">
        <p className="max-w-[60ch] text-lg leading-[26px] font-medium text-ink">
          {unanswered > 0 ? fill(t.confirmUnanswered, { n: unanswered }) : t.confirmSubmit}
        </p>
        {unanswered > 0 && (
          // Penanda soal yang belum dijawab (FR-SIS-05 d); tiap nomor membuka soalnya.
          <div>
            <p id="quiz-unanswered" className="text-sm leading-[22px] text-muted">
              {t.unansweredList}
            </p>
            <ul aria-labelledby="quiz-unanswered" className="mt-2 flex flex-wrap gap-2">
              {questions.map((q, i) =>
                answers[q.id] ? null : (
                  <li key={q.id}>
                    <Button
                      variant="secondary"
                      disabled={busy}
                      aria-label={fill(t.goToQuestion, { n: i + 1 })}
                      onClick={() => {
                        setPhase('answering')
                        goTo(i)
                      }}
                      className="w-11 px-0 font-bold tabular-nums"
                    >
                      {pad(i + 1)}
                    </Button>
                  </li>
                ),
              )}
            </ul>
          </div>
        )}
        {submitFailed && <FormMessage>{t.submitError}</FormMessage>}
        {saveFailed && !submitFailed && <FormMessage>{t.saveError}</FormMessage>}
      </div>
    )
    footer = (
      <div key="confirm" className="flex w-full flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <Button variant="secondary" disabled={busy} onClick={() => setPhase('answering')}>
          {t.backToQuestions}
        </Button>
        <Button variant="primary" disabled={busy} onClick={() => void submit()}>
          {busy ? t.submitting : t.submitNow}
        </Button>
      </div>
    )
  } else if (timedOut && (phase === 'confirm' || phase === 'submitting')) {
    // Waktu habis: tidak ada jalan kembali ke soal, hanya kirim ulang bila pengiriman otomatis gagal.
    body = (
      <div className="space-y-4">
        <FormMessage tone="info">{t.timeUp}</FormMessage>
        {submitFailed && <FormMessage>{t.submitError}</FormMessage>}
      </div>
    )
    footer = (
      <div key="timeup" className="flex w-full justify-end">
        <Button variant="primary" disabled={busy} onClick={() => void submit()} className="w-full sm:w-auto">
          {busy ? t.submitting : t.submitNow}
        </Button>
      </div>
    )
  } else if (phase === 'answering' && question) {
    body = (
      // Tinggi minimum supaya dialog dan tombol soal tidak melompat saat berpindah soal di layar lebar.
      <div ref={questionRef} tabIndex={-1} className="outline-none sm:min-h-[400px]">
        {index === 0 && quiz.description && (
          <p className="mb-6 max-w-[60ch] text-base leading-[26px] whitespace-pre-wrap text-ink">{quiz.description}</p>
        )}
        <fieldset>
          <legend className="w-full">
            <span className="flex items-baseline justify-between gap-4">
              <span className="flex items-baseline gap-0.5 font-bold tabular-nums">
                <span aria-hidden="true" className="text-[28px] leading-7 font-extrabold tracking-[-0.02em] text-ink">
                  {pad(index + 1)}
                </span>
                <span aria-hidden="true" className="text-base text-muted">
                  /{pad(total)}
                </span>
                <span className="sr-only">{fill(t.questionOf, { i: index + 1, n: total })}</span>
              </span>
              {remaining !== null && (
                <span
                  className={cn(
                    'inline-flex items-center gap-1.5 rounded-[10px] bg-surface px-3 py-1.5 text-base font-extrabold tabular-nums',
                    timerTone,
                  )}
                >
                  <Clock className="size-[18px] shrink-0" strokeWidth={2} aria-hidden="true" />
                  <span className="sr-only">{fill(t.timeLeft, { t: formatCountdown(remaining) })}</span>
                  <span aria-hidden="true">{formatCountdown(remaining)}</span>
                </span>
              )}
            </span>
            <span className="mt-4 block text-lg leading-[26px] font-bold tracking-[-0.01em] whitespace-pre-wrap text-ink sm:text-xl sm:leading-7">
              {question.questionText}
            </span>
          </legend>
          <div className="mt-6 space-y-2">
            {question.answers.map((answer, i) => {
              const checked = answers[question.id] === answer.id
              return (
                <label
                  key={answer.id}
                  className={cn(
                    'flex min-h-14 cursor-pointer items-center gap-3 rounded-[12px] border px-3 py-2.5 transition-colors duration-150 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-ink',
                    checked ? 'border-ink bg-ink-tint' : 'border-line bg-card hover:bg-paper',
                  )}
                >
                  <input
                    type="radio"
                    name={`question-${question.id}`}
                    value={answer.id}
                    checked={checked}
                    onChange={() => choose(question.id, answer.id)}
                    className="sr-only"
                  />
                  {/* Huruf pilihan di petak kecil; petak menjadi teal pekat saat dipilih, jadi radio asli disembunyikan. */}
                  <span
                    aria-hidden="true"
                    className={cn(
                      'flex size-9 shrink-0 items-center justify-center rounded-[10px] text-[15px] font-extrabold transition-colors duration-150',
                      checked ? 'bg-ink text-paper' : 'bg-ink-tint text-ink',
                    )}
                  >
                    {String.fromCharCode(65 + i)}
                  </span>
                  <span className={cn('min-w-0 text-base leading-[26px] text-ink', checked && 'font-bold')}>
                    {answer.answerText}
                  </span>
                </label>
              )
            })}
          </div>
        </fieldset>
        {saveFailed && (
          <div className="mt-6">
            <FormMessage>{t.saveError}</FormMessage>
          </div>
        )}
        {index === 0 && deadline !== null && (
          <p className="mt-6 max-w-[60ch] text-sm leading-[22px] text-muted">{t.exitNotice}</p>
        )}
      </div>
    )
    footer = (
      <div key="answering" className="flex w-full flex-col gap-3 sm:flex-row sm:items-center">
        <Button variant="link" onClick={close} className="order-last self-center sm:order-first sm:mr-auto">
          {t.exit}
        </Button>
        <div className="flex gap-3">
          <Button
            variant="secondary"
            disabled={index === 0}
            onClick={() => goTo(index - 1)}
            className="w-11 shrink-0 px-0 sm:w-auto sm:px-6"
          >
            <ArrowLeft className="size-5" strokeWidth={1.75} aria-hidden="true" />
            <span className="sr-only sm:not-sr-only">{t.prev}</span>
          </Button>
          {isLast ? (
            <Button variant="primary" onClick={() => setPhase('confirm')} className="flex-1 sm:flex-none">
              {t.submit}
            </Button>
          ) : (
            <Button variant="primary" onClick={() => goTo(index + 1)} className="flex-1 sm:flex-none">
              {t.next}
              <ArrowRight className="size-5" strokeWidth={1.75} aria-hidden="true" />
            </Button>
          )}
        </div>
      </div>
    )
  }

  return (
    <Dialog open onClose={close} size="lg" title={quiz.title} description={description} footer={footer}>
      <div ref={bodyRef} tabIndex={-1} className="outline-none">
        {body}
      </div>
      <p aria-live="polite" className="sr-only">
        {warning}
      </p>
    </Dialog>
  )
}
