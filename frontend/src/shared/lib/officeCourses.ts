import { formatDate } from '@/shared/lib/arabicDates'
import { formatNumber } from '@/shared/lib/formatNumber'
import { env } from '@/shared/config/env'

/**
 * El-Kedseen, 2026-12-10 (product owner): the office's courses — a public "الكورسات" section
 * everyone sees (visitors too). Registration happens outside the platform: a contact phone (call +
 * WhatsApp) and/or a registration form link. Mirrors the backend's OfficeCourseDto. Shared by the
 * public pages, the home page and the office's own screens.
 */
export type OfficeCourseMode = 'Online' | 'Onsite' | 'Hybrid'
export type OfficeCourseStatus = 'Draft' | 'Published' | 'Cancelled'
export type OfficeCoursePublicState = 'Open' | 'RegistrationClosed' | 'Running' | 'Ended' | 'Cancelled' | 'Draft'

export type OfficeCourse = {
  id: string
  title: string
  categoryId: string | null
  categoryName: string | null
  summary: string | null
  description: string | null
  whatYouLearn: string | null
  targetAudience: string | null
  requirements: string | null
  instructorName: string | null
  instructorBio: string | null
  mode: OfficeCourseMode
  location: string | null
  startDate: string | null
  endDate: string | null
  scheduleText: string | null
  durationText: string | null
  registrationDeadline: string | null
  price: number | null
  priceNote: string | null
  seats: number | null
  hasCertificate: boolean
  contactPhone: string | null
  registrationUrl: string | null
  status: OfficeCourseStatus
  publicState: OfficeCoursePublicState
  publishedAt: string | null
  coverImageUrl: string | null
  images: { id: string; url: string }[]
}

export type SaveOfficeCoursePayload = {
  title: string
  categoryId?: string
  summary?: string
  description?: string
  whatYouLearn?: string
  targetAudience?: string
  requirements?: string
  instructorName?: string
  instructorBio?: string
  mode: OfficeCourseMode
  location?: string
  startDate?: string
  endDate?: string
  scheduleText?: string
  durationText?: string
  registrationDeadline?: string
  price?: number
  priceNote?: string
  seats?: number
  hasCertificate: boolean
  contactPhone?: string
  registrationUrl?: string
}

export const COURSE_MODES: OfficeCourseMode[] = ['Onsite', 'Online', 'Hybrid']

export const COURSE_MODE_LABEL: Record<OfficeCourseMode, string> = {
  Onsite: 'حضوري',
  Online: 'أونلاين',
  Hybrid: 'حضوري وأونلاين',
}

export const COURSE_STATUS_LABEL: Record<OfficeCourseStatus, string> = {
  Draft: 'مسودة',
  Published: 'منشور',
  Cancelled: 'اتلغى',
}

export const COURSE_PUBLIC_STATE_LABEL: Record<OfficeCoursePublicState, string> = {
  Open: 'التسجيل مفتوح',
  RegistrationClosed: 'التسجيل اتقفل',
  Running: 'شغال دلوقتي',
  Ended: 'خلص',
  Cancelled: 'اتلغى',
  Draft: 'مسودة',
}

export const COURSE_PUBLIC_STATE_TONE: Record<OfficeCoursePublicState, string> = {
  Open: 'bg-success/10 text-success',
  RegistrationClosed: 'bg-warning/10 text-warning',
  Running: 'bg-brand-soft text-brand',
  Ended: 'bg-surface-muted text-content-secondary',
  Cancelled: 'bg-danger/10 text-danger',
  Draft: 'bg-surface-muted text-content-secondary',
}

export function coursePriceText(course: Pick<OfficeCourse, 'price'>): string {
  return course.price && course.price > 0 ? `${formatNumber(course.price)} جنيه` : 'مجاني'
}

export function courseDatesText(course: Pick<OfficeCourse, 'startDate' | 'endDate'>): string | null {
  if (course.startDate && course.endDate && course.startDate !== course.endDate)
    return `من ${formatDate(course.startDate)} لـ ${formatDate(course.endDate)}`
  if (course.startDate) return `يبدأ ${formatDate(course.startDate)}`
  return null
}

/** Egyptian mobile → wa.me number: "01012345678" / "+201012345678" → "201012345678". */
export function whatsAppLink(phone: string, text?: string): string {
  let digits = phone.replace(/\D/g, '')
  if (digits.startsWith('00')) digits = digits.slice(2)
  if (digits.startsWith('0')) digits = `20${digits.slice(1)}`
  return `https://wa.me/${digits}${text ? `?text=${encodeURIComponent(text)}` : ''}`
}

/** The API serves the course photos — prefix its base URL. */
export function courseImageSrc(url: string | null | undefined): string | null {
  return url ? `${env.apiBaseUrl}${url}` : null
}

export function telLink(phone: string): string {
  return `tel:${phone.replace(/[^\d+]/g, '')}`
}
