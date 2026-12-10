import { useState } from 'react'
import { usePublicCourses } from '../api/courses.queries'
import { useJobCategories } from '@/features/job-categories'
import { COURSE_MODES, COURSE_MODE_LABEL, type OfficeCourseMode } from '@/shared/lib/officeCourses'
import { CourseCard } from '@/shared/ui/CourseCard'
import { FilterChips } from '@/shared/ui/FilterChips'
import { TextInput } from '@/shared/ui/TextInput'
import { Select } from '@/shared/ui/Select'
import { EmptyState } from '@/shared/ui/EmptyState'
import { LoadingState } from '@/shared/ui/LoadingState'
import { Pagination } from '@/shared/ui/Pagination'

const PAGE_SIZE = 12

/**
 * "الكورسات" (El-Kedseen, 2026-12-10): the office's courses, open to everyone — visitors too.
 * Upcoming and running courses first; finished ones only on request. Registering happens outside
 * the platform, from each course's page (call, WhatsApp or the registration form link).
 */
export default function CoursesPage() {
  const [search, setSearch] = useState('')
  const [mode, setMode] = useState<OfficeCourseMode | undefined>(undefined)
  const [categoryId, setCategoryId] = useState('')
  const [includeEnded, setIncludeEnded] = useState(false)
  const [pageIndex, setPageIndex] = useState(0)
  const { data: categories } = useJobCategories()

  const { data, isLoading } = usePublicCourses({
    search: search.trim() || undefined,
    mode,
    categoryId: categoryId || undefined,
    includeEnded,
    pageIndex,
    pageSize: PAGE_SIZE,
  })

  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-8 sm:px-6">
      <section className="flex flex-col gap-2 rounded-300 bg-gradient-to-l from-brand to-[#3B37C8] px-6 py-8 text-white">
        <h1 className="text-2xl font-extrabold sm:text-3xl">كورسات المكتب</h1>
        <p className="max-w-2xl text-sm text-white/85 sm:text-base">
          كورسات وتدريبات بينظمها المكتب علشان تطوّر نفسك وتزوّد فرصك في الشغل. افتح أي كورس واعرف تفاصيله، وسجّل
          بالتليفون أو الواتساب أو من فورم التسجيل.
        </p>
      </section>

      <div className="flex flex-col gap-3">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <TextInput
            id="courseSearch"
            label="دوّر على كورس"
            placeholder="اسم الكورس أو المحاضر"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value)
              setPageIndex(0)
            }}
          />
          <Select
            id="courseCategory"
            label="المجال"
            value={categoryId}
            onChange={(e) => {
              setCategoryId(e.target.value)
              setPageIndex(0)
            }}
          >
            <option value="">كل المجالات</option>
            {(categories ?? []).map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </Select>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <FilterChips<OfficeCourseMode | 'all'>
            options={[{ value: 'all', label: 'الكل' }, ...COURSE_MODES.map((m) => ({ value: m, label: COURSE_MODE_LABEL[m] }))]}
            value={mode ?? 'all'}
            onChange={(v) => {
              setMode(v === 'all' ? undefined : v)
              setPageIndex(0)
            }}
          />
          <label className="flex items-center gap-2 text-sm text-content-secondary">
            <input
              type="checkbox"
              className="size-4 accent-primary"
              checked={includeEnded}
              onChange={(e) => {
                setIncludeEnded(e.target.checked)
                setPageIndex(0)
              }}
            />
            اعرض الكورسات اللي خلصت كمان
          </label>
        </div>
      </div>

      {isLoading && <LoadingState />}
      {!isLoading && data && data.items.length === 0 && (
        <EmptyState message="مفيش كورسات دلوقتي — ارجع تاني قريب." />
      )}
      {data && data.items.length > 0 && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {data.items.map((course) => (
            <CourseCard key={course.id} course={course} to={`/courses/${course.id}`} />
          ))}
        </div>
      )}
      {data && <Pagination pageIndex={pageIndex} totalPages={data.pagination.totalPages} onChange={setPageIndex} />}
    </div>
  )
}
