import { requireParent } from '@/lib/auth-utils'
import ParentDashboardClient from './client-page'

export default async function ParentDashboard({ searchParams }: { searchParams: Promise<{ child?: string | string[] }> }) {
  const user = await requireParent()
  // ?child=<id> memilih anak bila orang tua punya lebih dari satu anak (KT-23 a).
  const { child } = await searchParams
  return (
    <ParentDashboardClient
      user={{ name: user.name, role: user.role }}
      childId={typeof child === 'string' ? child : undefined}
    />
  )
}
