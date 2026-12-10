import { useState } from 'react'
import { Link } from 'react-router-dom'
import clsx from 'clsx'
import { useOfficeCourses } from '../api/officeCourses.queries'
import { useAccess } from '@/shared/auth/useAccess'
import {
  COURSE_PUBLIC_STATE_LABEL,
  COURSE_STATUS_LABEL,
  courseDatesText,
  coursePriceText,
  type OfficeCourseStatus,
} from '@/shared/lib/officeCourses'
import { courseImageSrc } from '@/shared/lib/officeCourses'
import { BackToHomeLink } from '@/shared/ui/BackToHomeLink'
import { PageHeader } from '@/shared/ui/PageHeader'
import { Card } from '@/shared/ui/Card'
import { Button } from '@/shared/ui/Button'
import { FilterChips } from '@/shared/ui/FilterChips'
import { EmptyState } from '@/shared/ui/EmptyState'
import { LoadingState } from '@/shared/ui/LoadingState'
import { Pagination } from '@/shared/ui/Pagination'

const PAGE_SIZE = 20
const STATUS_TONE: Record<OfficeCourseStatus, string> = {
  Draft: 'bg-surface-muted text-content-secondary',
  Published: 'bg-success/10 text-success',
  Cancelled: 'bg-danger/10 text-danger',
}

/** "كورسات المكتب" (El-Kedseen, 2026-12-10): every course of the office, drafts included. مسئول
 * الكورسات / مدير الخدمة add and edit them; أبونا only looks. */
export default function OfficeCoursesPage() {
  const { hasPermission } = useAccess()
  const canManage = hasPermission('officecourses.manage')
  const [status, setStatus] = useState<OfficeCourseStatus | undefined>(undefined)
  const [pageIndex, setPageIndex] = useState(0)
  const { data, isLoading } = useOfficeCourses({ status, pageIndex, pageSize: PAGE_SIZE })

  return (
    <div className="mx-auto flex max-w-4xl flex-col gap-6 px-4 py-8 sm:px-6">
      <BackToHomeLink />
      <PageHeader
        title="كورسات المكتب"
        action={
          canManage && (
            <Link to="/office/courses/new">
              <Button>كورس جديد</Button>
            </Link>
          )
        }
      />
      <p className="-mt-3 text-sm text-content-secondary">
        الكورس المنشور بيظهر للكل في قسم "الكورسات"، وبيوصل إشعار بيه لكل الباحثين عن عمل المتوافق عليهم أول مرة يتنشر.
      </p>

      <FilterChips<OfficeCourseStatus | 'all'>
        options={[
          { value: 'all', label: 'الكل' },
          { value: 'Published', label: 'منشور' },
          { value: 'Draft', label: 'مسودة' },
          { value: 'Cancelled', label: 'اتلغى' },
        ]}
        value={status ?? 'all'}
        onChange={(v) => {
          setStatus(v === 'all' ? undefined : v)
          setPageIndex(0)
        }}
      />

      {isLoading && <LoadingState />}
      {!isLoading && data && data.items.length === 0 && (
        <EmptyState message={canManage ? 'لسه مفيش كورسات — دوس "كورس جديد" ونزّل أول كورس.' : 'لسه مفيش كورسات.'} />
      )}
      {data && data.items.length > 0 && (
        <div className="flex flex-col gap-3">
          {data.items.map((c) => {
            const cover = courseImageSrc(c.coverImageUrl)
            return (
              <Link key={c.id} to={`/office/courses/${c.id}`}>
                <Card className="flex items-center gap-4 transition-colors duration-150 hover:border-brand">
                  <div className="h-16 w-24 shrink-0 overflow-hidden rounded-200 bg-brand-soft">
                    {cover && <img src={cover} alt="" className="size-full object-cover" />}
                  </div>
                  <div className="flex min-w-0 flex-1 flex-col gap-1">
                    <p className="truncate font-semibold text-content-primary">{c.title}</p>
                    <p className="text-xs text-content-tertiary">
                      {[courseDatesText(c), coursePriceText(c), c.status === 'Published' ? COURSE_PUBLIC_STATE_LABEL[c.publicState] : null]
                        .filter(Boolean)
                        .join(' · ')}
                    </p>
                  </div>
                  <span className={clsx('shrink-0 rounded-full px-2.5 py-1 text-xs font-bold', STATUS_TONE[c.status])}>
                    {COURSE_STATUS_LABEL[c.status]}
                  </span>
                </Card>
              </Link>
            )
          })}
        </div>
      )}
      {data && <Pagination pageIndex={pageIndex} totalPages={data.pagination.totalPages} onChange={setPageIndex} />}
    </div>
  )
}
