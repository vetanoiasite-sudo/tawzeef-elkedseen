import clsx from 'clsx'
import { Link } from 'react-router-dom'
import {
  COURSE_MODE_LABEL,
  COURSE_PUBLIC_STATE_LABEL,
  COURSE_PUBLIC_STATE_TONE,
  courseDatesText,
  coursePriceText,
  courseImageSrc,
  type OfficeCourse,
} from '@/shared/lib/officeCourses'

/** El-Kedseen 2026-12-10: one course on the public list, the home page and the office's list. */
export function CourseCard({ course, to }: { course: OfficeCourse; to: string }) {
  const cover = courseImageSrc(course.coverImageUrl)
  const dates = courseDatesText(course)

  return (
    <Link
      to={to}
      className="group flex flex-col overflow-hidden rounded-200 border border-border-primary bg-surface transition-[border-color,box-shadow,transform] duration-200 hover:-translate-y-0.5 hover:border-brand hover:shadow-[0_8px_24px_rgba(26,35,195,0.10)]"
    >
      <div className="relative aspect-[16/9] w-full overflow-hidden bg-brand-soft">
        {cover ? (
          <img src={cover} alt="" loading="lazy" className="size-full object-cover transition-transform duration-300 group-hover:scale-[1.03]" />
        ) : (
          <div className="flex size-full items-center justify-center text-brand">
            <svg width="48" height="48" viewBox="0 0 24 24" fill="none" aria-hidden>
              <path d="M3 8l9-4 9 4-9 4-9-4z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
              <path d="M7 10v4c0 1.5 2.2 3 5 3s5-1.5 5-3v-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
          </div>
        )}
        <span className={clsx('absolute start-3 top-3 rounded-full px-2.5 py-1 text-xs font-bold shadow-sm', COURSE_PUBLIC_STATE_TONE[course.publicState], 'bg-white/95')}>
          {COURSE_PUBLIC_STATE_LABEL[course.publicState]}
        </span>
      </div>

      <div className="flex flex-1 flex-col gap-2 p-4">
        <div className="flex flex-wrap items-center gap-1.5 text-xs">
          <span className="rounded-full bg-brand-soft px-2 py-0.5 font-semibold text-brand">{COURSE_MODE_LABEL[course.mode]}</span>
          {course.categoryName && <span className="rounded-full bg-surface-muted px-2 py-0.5 text-content-secondary">{course.categoryName}</span>}
          {course.hasCertificate && <span className="rounded-full bg-success/10 px-2 py-0.5 font-semibold text-success">بشهادة</span>}
        </div>
        <h3 className="text-base font-bold text-content-primary group-hover:text-brand">{course.title}</h3>
        {course.summary && <p className="line-clamp-2 text-sm text-content-secondary">{course.summary}</p>}
        <div className="mt-auto flex flex-wrap items-center justify-between gap-2 pt-2 text-sm">
          <span className="text-content-tertiary">{dates ?? (course.scheduleText || '')}</span>
          <span className="font-bold text-brand">{coursePriceText(course)}</span>
        </div>
      </div>
    </Link>
  )
}
