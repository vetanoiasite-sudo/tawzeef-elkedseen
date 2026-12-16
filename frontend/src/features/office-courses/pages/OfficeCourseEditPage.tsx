import { Link, useNavigate, useParams } from 'react-router-dom'
import clsx from 'clsx'
import { ApiError } from '@/shared/api/types'
import { useAccess } from '@/shared/auth/useAccess'
import { useToast } from '@/shared/ui/useToast'
import { COURSE_PUBLIC_STATE_LABEL, COURSE_STATUS_LABEL } from '@/shared/lib/officeCourses'
import { Card } from '@/shared/ui/Card'
import { Button } from '@/shared/ui/Button'
import { PageHeader } from '@/shared/ui/PageHeader'
import { LoadingState } from '@/shared/ui/LoadingState'
import { QueryErrorState } from '@/shared/ui/QueryErrorState'
import { CourseForm } from '../components/CourseForm'
import { CourseImagesCard } from '../components/CourseImagesCard'
import { CoursePaymentsCard } from '../components/CoursePaymentsCard'
import {
  useCreateOfficeCourse,
  useDeleteOfficeCourse,
  useOfficeCourse,
  useOfficeCourseAction,
  useUpdateOfficeCourse,
} from '../api/officeCourses.queries'

function errorMessage(error: unknown): string | undefined {
  return error instanceof ApiError ? error.messages[0] : undefined
}

/**
 * Add / edit one course (El-Kedseen, 2026-12-10). A new course is saved as a draft first, then
 * photos are added and it's published. Publishing shows it to everyone in "الكورسات" and — the
 * first time only — notifies every approved job seeker. أبونا sees it read-only.
 */
export default function OfficeCourseEditPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const toast = useToast()
  const { hasPermission } = useAccess()
  const canManage = hasPermission('officecourses.manage')

  const { data: course, isLoading, error } = useOfficeCourse(id)
  const create = useCreateOfficeCourse()
  const update = useUpdateOfficeCourse(id ?? '')
  const action = useOfficeCourseAction(id ?? '')
  const remove = useDeleteOfficeCourse()

  if (id && error) return <QueryErrorState error={error} backTo="/office/courses" />
  if (id && (isLoading || !course)) return <LoadingState />

  function runAction(kind: 'publish' | 'unpublish' | 'cancel', done: string) {
    action.mutate(kind, {
      onSuccess: () => toast.success(done),
      onError: (e) => toast.error(errorMessage(e) ?? 'حصلت مشكلة، حاول تاني.'),
    })
  }

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-5 px-4 py-8 sm:px-6">
      <Link to="/office/courses" className="text-sm font-medium text-primary hover:underline">
        كورسات المكتب
      </Link>
      <PageHeader title={course ? course.title : 'كورس جديد'} />

      {course && (
        <Card className="flex flex-col gap-3">
          <div className="flex flex-wrap items-center gap-2 text-sm">
            <span
              className={clsx(
                'rounded-full px-2.5 py-1 text-xs font-bold',
                course.status === 'Published' ? 'bg-success/10 text-success' : course.status === 'Cancelled' ? 'bg-danger/10 text-danger' : 'bg-surface-muted text-content-secondary',
              )}
            >
              {COURSE_STATUS_LABEL[course.status]}
            </span>
            {course.status === 'Published' && <span className="text-content-tertiary">{COURSE_PUBLIC_STATE_LABEL[course.publicState]}</span>}
            {course.status !== 'Draft' && (
              <Link to={`/courses/${course.id}`} className="ms-auto text-sm font-medium text-primary hover:underline">
                شوف صفحة الكورس زي ما الناس شايفاها
              </Link>
            )}
          </div>
          {canManage && (
            <div className="flex flex-wrap gap-2">
              {course.status !== 'Published' && (
                <Button
                  disabled={action.isPending}
                  onClick={() =>
                    runAction('publish', course.publishedAt ? 'الكورس اتنشر تاني.' : 'الكورس اتنشر — والإشعار هيوصل للباحثين خلال دقيقة.')
                  }
                >
                  {course.status === 'Cancelled' ? 'رجّعه ونشره' : 'نشر الكورس'}
                </Button>
              )}
              {course.status === 'Published' && (
                <Button variant="secondary" disabled={action.isPending} onClick={() => runAction('unpublish', 'الكورس اتشال من القسم ورجع مسودة.')}>
                  إيقاف النشر
                </Button>
              )}
              {/* 2026-12-16: a draft can be cancelled too — a course with money on it can't be deleted. */}
              {course.status !== 'Cancelled' && (
                <Button
                  variant="danger"
                  disabled={action.isPending}
                  onClick={() => {
                    if (window.confirm('تلغي الكورس؟ هيفضل يفتح بعلامة "اتلغى" بس مش هيظهر في القايمة.'))
                      runAction('cancel', 'الكورس اتلغى.')
                  }}
                >
                  إلغاء الكورس
                </Button>
              )}
              <Button
                variant="ghost"
                className="text-danger"
                disabled={remove.isPending}
                onClick={() => {
                  if (window.confirm('تمسح الكورس نهائيًا من القسم والشاشة دي؟'))
                    remove.mutate(course.id, {
                      onSuccess: () => {
                        toast.success('الكورس اتمسح.')
                        void navigate('/office/courses', { replace: true })
                      },
                      onError: (e) => toast.error(errorMessage(e) ?? 'حصلت مشكلة، حاول تاني.'),
                    })
                }}
              >
                مسح
              </Button>
            </div>
          )}
        </Card>
      )}

      {course && hasPermission('officecoursepayments.view') && (
        <CoursePaymentsCard courseId={course.id} canRecord={hasPermission('officecoursepayments.record')} />
      )}

      {course && <CourseImagesCard course={course} readOnly={!canManage} />}
      {!course && canManage && (
        <p className="rounded-200 bg-brand-soft p-3 text-sm text-brand">
          احفظ الكورس الأول كمسودة، وبعدها تقدر تضيف الصور وتنشره.
        </p>
      )}

      <CourseForm
        key={course?.id ?? 'new'}
        course={course}
        readOnly={!canManage}
        isSaving={create.isPending || update.isPending}
        error={errorMessage(course ? update.error : create.error)}
        onSubmit={(payload) =>
          course
            ? update.mutate(payload, { onSuccess: () => toast.success('اتحفظت التعديلات.') })
            : create.mutate(payload, {
                onSuccess: (created) => {
                  toast.success('الكورس اتحفظ كمسودة — ضيف الصور وانشره.')
                  void navigate(`/office/courses/${created.id}`, { replace: true })
                },
              })
        }
      />
    </div>
  )
}
