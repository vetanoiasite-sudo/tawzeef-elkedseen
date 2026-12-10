import { useState, type FormEvent, type ReactNode } from 'react'
import { useJobCategories } from '@/features/job-categories'
import {
  COURSE_MODES,
  COURSE_MODE_LABEL,
  type OfficeCourse,
  type OfficeCourseMode,
  type SaveOfficeCoursePayload,
} from '@/shared/lib/officeCourses'
import { Card } from '@/shared/ui/Card'
import { Button } from '@/shared/ui/Button'
import { Select } from '@/shared/ui/Select'
import { TextArea, TextInput } from '@/shared/ui/TextInput'

type FormState = Record<
  | 'title' | 'categoryId' | 'summary' | 'description' | 'whatYouLearn' | 'targetAudience' | 'requirements'
  | 'instructorName' | 'instructorBio' | 'location' | 'startDate' | 'endDate' | 'scheduleText' | 'durationText'
  | 'registrationDeadline' | 'price' | 'priceNote' | 'seats' | 'contactPhone' | 'registrationUrl',
  string
> & { mode: OfficeCourseMode; hasCertificate: boolean }

function initial(course?: OfficeCourse): FormState {
  return {
    title: course?.title ?? '',
    categoryId: course?.categoryId ?? '',
    summary: course?.summary ?? '',
    description: course?.description ?? '',
    whatYouLearn: course?.whatYouLearn ?? '',
    targetAudience: course?.targetAudience ?? '',
    requirements: course?.requirements ?? '',
    instructorName: course?.instructorName ?? '',
    instructorBio: course?.instructorBio ?? '',
    mode: course?.mode ?? 'Onsite',
    location: course?.location ?? '',
    startDate: course?.startDate ?? '',
    endDate: course?.endDate ?? '',
    scheduleText: course?.scheduleText ?? '',
    durationText: course?.durationText ?? '',
    registrationDeadline: course?.registrationDeadline ?? '',
    price: course?.price != null ? String(course.price) : '',
    priceNote: course?.priceNote ?? '',
    seats: course?.seats != null ? String(course.seats) : '',
    hasCertificate: course?.hasCertificate ?? false,
    contactPhone: course?.contactPhone ?? '',
    registrationUrl: course?.registrationUrl ?? '',
  }
}

function toPayload(f: FormState): SaveOfficeCoursePayload {
  const text = (v: string) => (v.trim() ? v.trim() : undefined)
  return {
    title: f.title.trim(),
    categoryId: f.categoryId || undefined,
    summary: text(f.summary),
    description: text(f.description),
    whatYouLearn: text(f.whatYouLearn),
    targetAudience: text(f.targetAudience),
    requirements: text(f.requirements),
    instructorName: text(f.instructorName),
    instructorBio: text(f.instructorBio),
    mode: f.mode,
    location: f.mode === 'Online' ? undefined : text(f.location),
    startDate: f.startDate || undefined,
    endDate: f.endDate || undefined,
    scheduleText: text(f.scheduleText),
    durationText: text(f.durationText),
    registrationDeadline: f.registrationDeadline || undefined,
    price: f.price.trim() ? Number(f.price) : undefined,
    priceNote: text(f.priceNote),
    seats: f.seats.trim() ? Number(f.seats) : undefined,
    hasCertificate: f.hasCertificate,
    contactPhone: text(f.contactPhone),
    registrationUrl: text(f.registrationUrl),
  }
}

function Group({ title, hint, children }: { title: string; hint?: string; children: ReactNode }) {
  return (
    <Card className="flex flex-col gap-4">
      <div className="flex flex-col gap-0.5">
        <h2 className="text-base font-bold text-content-primary">{title}</h2>
        {hint && <p className="text-xs text-content-tertiary">{hint}</p>}
      </div>
      {children}
    </Card>
  )
}

/** El-Kedseen 2026-12-10: everything a course announcement needs. Read-only for أبونا. */
export function CourseForm({
  course,
  readOnly,
  isSaving,
  error,
  onSubmit,
}: {
  course?: OfficeCourse
  readOnly: boolean
  isSaving: boolean
  error?: string
  onSubmit: (payload: SaveOfficeCoursePayload) => void
}) {
  const { data: categories } = useJobCategories()
  const [f, setF] = useState<FormState>(() => initial(course))
  const set = <K extends keyof FormState>(key: K, value: FormState[K]) => setF((prev) => ({ ...prev, [key]: value }))
  const bind = (key: Exclude<keyof FormState, 'mode' | 'hasCertificate'>) => ({
    value: f[key],
    disabled: readOnly,
    onChange: (e: { target: { value: string } }) => set(key, e.target.value),
  })

  function submit(e: FormEvent) {
    e.preventDefault()
    if (!readOnly) onSubmit(toPayload(f))
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-4">
      <Group title="بيانات الكورس">
        <TextInput id="title" label="اسم الكورس" {...bind('title')} />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Select id="categoryId" label="المجال (اختياري)" {...bind('categoryId')}>
            <option value="">من غير مجال</option>
            {(categories ?? []).map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </Select>
          <TextInput id="durationText" label="المدة" placeholder="مثلاً: 8 محاضرات — 16 ساعة" {...bind('durationText')} />
        </div>
        <TextInput id="summary" label="نبذة قصيرة (بتظهر على كارت الكورس)" {...bind('summary')} />
        <TextArea id="description" rows={5} label="عن الكورس" {...bind('description')} />
        <TextArea id="whatYouLearn" rows={4} label="هتتعلم إيه" placeholder="كل نقطة في سطر" {...bind('whatYouLearn')} />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <TextArea id="targetAudience" rows={3} label="الكورس ده لمين" {...bind('targetAudience')} />
          <TextArea id="requirements" rows={3} label="الشروط المطلوبة" {...bind('requirements')} />
        </div>
      </Group>

      <Group title="المحاضر">
        <TextInput id="instructorName" label="اسم المحاضر" {...bind('instructorName')} />
        <TextArea id="instructorBio" rows={3} label="نبذة عن المحاضر" {...bind('instructorBio')} />
      </Group>

      <Group title="المكان والمواعيد">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Select
            id="mode"
            label="طريقة الحضور"
            value={f.mode}
            disabled={readOnly}
            onChange={(e) => set('mode', e.target.value as OfficeCourseMode)}
          >
            {COURSE_MODES.map((m) => (
              <option key={m} value={m}>
                {COURSE_MODE_LABEL[m]}
              </option>
            ))}
          </Select>
          {f.mode !== 'Online' && <TextInput id="location" label="المكان (العنوان)" {...bind('location')} />}
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <TextInput id="startDate" type="date" label="يبدأ يوم" {...bind('startDate')} />
          <TextInput id="endDate" type="date" label="يخلص يوم" {...bind('endDate')} />
          <TextInput id="registrationDeadline" type="date" label="آخر ميعاد للتسجيل" {...bind('registrationDeadline')} />
        </div>
        <TextInput id="scheduleText" label="الأيام والساعات" placeholder="مثلاً: كل أحد وتلات من 6 لـ 8 مساءً" {...bind('scheduleText')} />
      </Group>

      <Group title="السعر والأماكن">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <TextInput id="price" type="number" inputMode="decimal" min={0} label="السعر بالجنيه (فاضي = مجاني)" {...bind('price')} />
          <TextInput id="seats" type="number" inputMode="numeric" min={1} label="عدد الأماكن (اختياري)" {...bind('seats')} />
        </div>
        <TextInput id="priceNote" label="ملاحظة على السعر" placeholder="مثلاً: خصم للطلبة، أو السعر شامل الشهادة" {...bind('priceNote')} />
        <label className="flex items-center gap-2 text-sm font-medium text-content-primary">
          <input
            type="checkbox"
            className="size-4 accent-primary"
            checked={f.hasCertificate}
            disabled={readOnly}
            onChange={(e) => set('hasCertificate', e.target.checked)}
          />
          في شهادة في آخر الكورس
        </label>
      </Group>

      <Group title="التسجيل والتواصل" hint="لازم واحد منهم على الأقل قبل النشر. الرقم بيظهر عليه زرار اتصال وزرار واتساب.">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <TextInput id="contactPhone" type="tel" dir="ltr" label="رقم التواصل" placeholder="01xxxxxxxxx" {...bind('contactPhone')} />
          <TextInput
            id="registrationUrl"
            type="url"
            dir="ltr"
            label="لينك فورم التسجيل"
            placeholder="https://forms.gle/..."
            {...bind('registrationUrl')}
          />
        </div>
      </Group>

      {error && <p className="text-sm text-danger">{error}</p>}
      {!readOnly && (
        <Button type="submit" className="self-start" disabled={isSaving || !f.title.trim()} loading={isSaving} loadingText="جارِ الحفظ...">
          {course ? 'حفظ التعديلات' : 'حفظ كمسودة'}
        </Button>
      )}
    </form>
  )
}
