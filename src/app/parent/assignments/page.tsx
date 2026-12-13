import { requireParent } from '@/lib/auth-utils'
import ParentAssignmentsClient from './client-page'

export default async function ParentAssignmentsPage({
  searchParams,
}: {
  searchParams: Promise<{ child?: string | string[] }>
}) {
  const user = await requireParent()
  // ?child=<id> memilih anak bila orang tua punya lebih dari satu anak (KT-23 a).
  const { child } = await searchParams
  return (
    <ParentAssignmentsClient
      user={{ name: user.name, role: user.role }}
      childId={typeof child === 'string' ? child : undefined}
    />
  )
}
