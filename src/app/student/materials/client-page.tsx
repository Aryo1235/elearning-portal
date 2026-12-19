'use client'

import { useState } from 'react'
import { AppShell, PageHeader, SectionTitle, ShellUser } from '@/components/app-shell'
import {
  MaterialDate,
  MaterialDetail,
  MaterialMeta,
  groupBySubject,
  useMaterialDescription,
} from '@/components/material-detail'
import { Button } from '@/components/ui/button'
import { Dialog } from '@/components/ui/dialog'
import { Row, RowList } from '@/components/ui/rows'
import { EmptyState, ErrorState, ListSkeleton } from '@/components/ui/states'
import { fill, useLanguage } from '@/contexts/LanguageContext'
import { subjectIcon } from '@/lib/subject-icon'
import { useFetch } from '@/lib/use-fetch'
import type { Material } from '@/types/api'

export default function StudentMaterialsClient({ user }: { user: ShellUser }) {
  const { dict } = useLanguage()
  const { data, loading, error, reload } = useFetch<Material[]>('/api/student/materials')
  const [selected, setSelected] = useState<Material | null>(null)
  const describe = useMaterialDescription()

  const materials = data ?? []
  const groups = groupBySubject(materials)
  const t = dict.materials

  // Lead berisi fakta dari data: jumlah materi dan jumlah mata pelajaran.
  const lead =
    materials.length > 0
      ? fill(t.studentLead, {
          materials: materials.length === 1 ? t.countOne : fill(t.countMany, { n: materials.length }),
          subjects: groups.length === 1 ? t.subjectCountOne : fill(t.subjectCountMany, { n: groups.length }),
        })
      : t.studentSubtitle

  return (
    <AppShell user={user}>
      <PageHeader title={t.title} lead={lead} />

      {loading ? (
        <ListSkeleton rows={4} />
      ) : error ? (
        <ErrorState onRetry={reload} message={t.loadError} cause={error} />
      ) : materials.length === 0 ? (
        <EmptyState message={t.studentEmpty} />
      ) : (
        <div className="space-y-10 sm:space-y-12">
          {groups.map((group) => {
            const headingId = `subject-${group.key}`
            return (
              <section key={group.key} aria-labelledby={headingId}>
                <SectionTitle id={headingId} icon={subjectIcon(group.name)}>
                  {group.name}
                </SectionTitle>
                <RowList>
                  {group.items.map((material) => (
                    <Row
                      key={material.id}
                      leading={<MaterialDate createdAt={material.createdAt} />}
                      title={material.title}
                      meta={<MaterialMeta material={material} showTeacher />}
                      onClick={() => setSelected(material)}
                      actionLabel={t.open}
                    />
                  ))}
                </RowList>
              </section>
            )
          })}
        </div>
      )}

      <Dialog
        open={selected !== null}
        onClose={() => setSelected(null)}
        size="lg"
        title={selected?.title ?? ''}
        description={selected ? describe(selected, 'student') : undefined}
        footer={
          <Button variant="secondary" onClick={() => setSelected(null)}>
            {dict.common.close}
          </Button>
        }
      >
        {selected && <MaterialDetail material={selected} />}
      </Dialog>
    </AppShell>
  )
}
