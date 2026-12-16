const YOUTUBE_ID = /^[A-Za-z0-9_-]{11}$/
/** Alamat embed untuk playlist dan siaran kanal: panjangnya juga 11 huruf, tetapi bukan id video. */
const NOT_A_VIDEO = ['videoseries', 'live_stream']

/** Detik mulai dari `t=90`, `t=1m30s`, atau `start=90`. 0 bila kosong atau tidak dikenali. */
function startSeconds(value: string | null) {
  if (!value) return 0
  if (/^\d+$/.test(value)) return Number(value)
  const match = /^(?:(\d+)h)?(?:(\d+)m)?(?:(\d+)s)?$/.exec(value)
  if (!match) return 0
  return Number(match[1] ?? 0) * 3600 + Number(match[2] ?? 0) * 60 + Number(match[3] ?? 0)
}

/**
 * Alamat pemutar YouTube untuk tautan video materi (KT-09: video lewat tautan), atau null bila tautannya bukan satu
 * video YouTube. Memakai youtube-nocookie.com supaya YouTube tidak memasang cookie sebelum video diputar.
 */
export function youtubeEmbedUrl(link: string): string | null {
  let url: URL
  try {
    url = new URL(link)
  } catch {
    return null
  }
  if (url.protocol !== 'https:' && url.protocol !== 'http:') return null
  const host = url.hostname.toLowerCase().replace(/^(www|m)\./, '')
  const [, first = '', second = ''] = url.pathname.split('/')

  let id: string | null = null
  if (host === 'youtu.be') id = first
  else if (host === 'youtube.com' || host === 'youtube-nocookie.com') {
    if (first === 'watch') id = url.searchParams.get('v')
    else if (['embed', 'shorts', 'live'].includes(first)) id = second
  }
  if (!id || !YOUTUBE_ID.test(id) || NOT_A_VIDEO.includes(id)) return null

  const start = startSeconds(url.searchParams.get('t') ?? url.searchParams.get('start'))
  return `https://www.youtube-nocookie.com/embed/${id}${start > 0 ? `?start=${start}` : ''}`
}
