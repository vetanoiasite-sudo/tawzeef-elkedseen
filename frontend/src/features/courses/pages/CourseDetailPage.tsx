import { useState, type ReactNode } from 'react'
import { Link, useParams } from 'react-router-dom'
import clsx from 'clsx'
import { usePublicCourse } from '../api/courses.queries'
import {
  COURSE_MODE_LABEL,
  COURSE_PUBLIC_STATE_LABEL,
  COURSE_PUBLIC_STATE_TONE,
  courseDatesText,
  coursePriceText,
  telLink,
  whatsAppLink,
} from '@/shared/lib/officeCourses'
import { formatDate } from '@/shared/lib/arabicDates'
import { formatNumber } from '@/shared/lib/formatNumber'
import { courseImageSrc } from '@/shared/lib/officeCourses'
import { Card } from '@/shared/ui/Card'
import { LoadingState } from '@/shared/ui/LoadingState'
import { QueryErrorState } from '@/shared/ui/QueryErrorState'

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <Card className="flex flex-col gap-2">
      <h2 className="text-base font-bold text-content-primary">{title}</h2>
      <div className="text-sm leading-7 whitespace-pre-line text-content-secondary">{children}</div>
    </Card>
  )
}

function Fact({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-3 border-b border-border-primary/60 py-2 text-sm last:border-b-0">
      <span className="text-content-tertiary">{label}</span>
      <span className="text-end font-semibold text-content-primary">{value}</span>
    </div>
  )
}

/**
 * One course (El-Kedseen, 2026-12-10) — photos, everything about it, and how to register: call or
 * WhatsApp the office's number and/or open the registration form. Open to everyone.
 */
export default function CourseDetailPage() {
  const { id = '' } = useParams<{ id: string }>()
  const { data: course, isLoading, error } = usePublicCourse(id)
  const [active, setActive] = useState(0)

  if (error) return <QueryErrorState error={error} backTo="/courses" />
  if (isLoading || !course) return <LoadingState />

  const images = course.images.map((i) => courseImageSrc(i.url)!).filter(Boolean)
  const main = images[Math.min(active, images.length - 1)]
  const dates = courseDatesText(course)
  const canRegister = course.publicState === 'Open' || course.publicState === 'Running'
  const whatsAppText = `أهلاً، عايز أعرف تفاصيل وأسجل في كورس "${course.title}".`

  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-8 sm:px-6">
      <Link to="/courses" className="text-sm font-medium text-primary hover:underline">
        كل الكورسات
      </Link>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_340px]">
        <div className="flex flex-col gap-5">
          {images.length > 0 && (
            <div className="flex flex-col gap-2">
              <div className="aspect-[16/9] w-full overflow-hidden rounded-300 bg-brand-soft">
                <img src={main} alt={course.title} className="size-full object-cover" />
              </div>
              {images.length > 1 && (
                <div className="flex gap-2 overflow-x-auto pb-1">
                  {images.map((src, i) => (
                    <button
                      key={src}
                      type="button"
                      onClick={() => setActive(i)}
                      aria-label={`صورة ${i + 1}`}
                      className={clsx(
                        'h-16 w-24 shrink-0 overflow-hidden rounded-200 border-2 transition-colors',
                        i === active ? 'border-brand' : 'border-transparent opacity-80 hover:opacity-100',
                      )}
                    >
                      <img src={src} alt="" className="size-full object-cover" />
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          <div className="flex flex-col gap-2">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className={clsx('rounded-full px-2.5 py-1 font-bold', COURSE_PUBLIC_STATE_TONE[course.publicState])}>
                {COURSE_PUBLIC_STATE_LABEL[course.publicState]}
              </span>
              <span className="rounded-full bg-brand-soft px-2.5 py-1 font-semibold text-brand">{COURSE_MODE_LABEL[course.mode]}</span>
              {course.categoryName && <span className="rounded-full bg-surface-muted px-2.5 py-1 text-content-secondary">{course.categoryName}</span>}
            </div>
            <h1 className="text-2xl font-extrabold text-content-primary sm:text-3xl">{course.title}</h1>
            {course.summary && <p className="text-base text-content-secondary">{course.summary}</p>}
          </div>

          {course.description && <Section title="عن الكورس">{course.description}</Section>}
          {course.whatYouLearn && <Section title="هتتعلم إيه">{course.whatYouLearn}</Section>}
          {course.targetAudience && <Section title="الكورس ده لمين">{course.targetAudience}</Section>}
          {course.requirements && <Section title="الشروط المطلوبة">{course.requirements}</Section>}
          {(course.instructorName || course.instructorBio) && (
            <Section title="المحاضر">
              {course.instructorName && <p className="font-semibold text-content-primary">{course.instructorName}</p>}
              {course.instructorBio}
            </Section>
          )}
        </div>

        <aside className="flex flex-col gap-4 lg:sticky lg:top-20 lg:self-start">
          <Card className="flex flex-col gap-1">
            <p className="text-2xl font-extrabold text-brand">{coursePriceText(course)}</p>
            {course.priceNote && <p className="text-sm text-content-secondary">{course.priceNote}</p>}
            <div className="mt-2">
              {dates && <Fact label="المواعيد" value={dates} />}
              {course.scheduleText && <Fact label="الأيام والساعات" value={course.scheduleText} />}
              {course.durationText && <Fact label="المدة" value={course.durationText} />}
              <Fact label="طريقة الحضور" value={COURSE_MODE_LABEL[course.mode]} />
              {course.location && course.mode !== 'Online' && <Fact label="المكان" value={course.location} />}
              {course.seats != null && <Fact label="عدد الأماكن" value={formatNumber(course.seats)} />}
              {course.registrationDeadline && <Fact label="آخر ميعاد للتسجيل" value={formatDate(course.registrationDeadline)} />}
              <Fact label="شهادة" value={course.hasCertificate ? 'أيوه' : 'لأ'} />
            </div>
          </Card>

          <Card className="flex flex-col gap-3">
            <h2 className="text-base font-bold text-content-primary">التسجيل والتواصل</h2>
            {!canRegister && (
              <p className="rounded-200 bg-surface-muted p-3 text-sm text-content-secondary">
                {course.publicState === 'Cancelled'
                  ? 'الكورس ده اتلغى.'
                  : course.publicState === 'Ended'
                    ? 'الكورس ده خلص.'
                    : 'التسجيل في الكورس ده اتقفل.'}
              </p>
            )}
            {canRegister && course.registrationUrl && (
              <a
                href={course.registrationUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex h-11 items-center justify-center rounded-200 bg-brand px-4 text-sm font-bold text-white transition-colors hover:bg-brand-hover"
              >
                سجّل من فورم التسجيل
              </a>
            )}
            {course.contactPhone && (
              <>
                <div className="grid grid-cols-2 gap-2">
                  <a
                    href={telLink(course.contactPhone)}
                    className="flex h-11 items-center justify-center gap-2 rounded-200 border border-border-primary text-sm font-bold text-content-primary transition-colors hover:border-brand hover:text-brand"
                  >
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden>
                      <path d="M5 4h4l2 5-2.5 1.5a11 11 0 005 5L15 13l5 2v4a2 2 0 01-2 2A16 16 0 013 6a2 2 0 012-2" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
                    </svg>
                    اتصل
                  </a>
                  <a
                    href={whatsAppLink(course.contactPhone, whatsAppText)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex h-11 items-center justify-center gap-2 rounded-200 bg-[#25D366] text-sm font-bold text-white transition-opacity hover:opacity-90"
                  >
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
                      <path d="M12 2a10 10 0 00-8.6 15.1L2 22l5-1.3A10 10 0 1012 2zm0 18.2a8.2 8.2 0 01-4.2-1.1l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1112 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8s-.4-.1-.6.1-.6.8-.8 1-.3.2-.5.1a6.7 6.7 0 01-3.3-2.9c-.3-.4.2-.4.7-1.3a.4.4 0 000-.4l-.8-1.9c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 00-.7.3 2.9 2.9 0 00-.9 2.2 5.1 5.1 0 001.1 2.7 11.6 11.6 0 004.4 3.9c1.6.7 2.3.8 3.1.6a2.6 2.6 0 001.7-1.2 2.1 2.1 0 00.2-1.2c-.1-.1-.3-.2-.6-.3z" />
                    </svg>
                    واتساب
                  </a>
                </div>
                <p className="text-center text-sm text-content-tertiary" dir="ltr">
                  {course.contactPhone}
                </p>
              </>
            )}
          </Card>
        </aside>
      </div>
    </div>
  )
}
