import AuthErrorClient from './client-page'

/** Halaman galat NextAuth (authOptions.pages.error). Kode galat datang lewat ?error=. */
export default async function AuthErrorPage({ searchParams }: { searchParams: Promise<{ error?: string | string[] }> }) {
  const { error } = await searchParams
  return <AuthErrorClient code={Array.isArray(error) ? error[0] : error} />
}
