import { useRef, useState, type FormEvent } from 'react'
import clsx from 'clsx'
import { ApiError } from '@/shared/api/types'
import { useFilePreview } from '@/shared/hooks/useFilePreview'
import { formatDate } from '@/shared/lib/arabicDates'
import { formatNumber } from '@/shared/lib/formatNumber'
import { Card } from '@/shared/ui/Card'
import { Button } from '@/shared/ui/Button'
import { TextInput } from '@/shared/ui/TextInput'
import { FilePreviewModal } from '@/shared/ui/FilePreviewModal'
import { useToast } from '@/shared/ui/useToast'
import { useCoursePayments, useDeleteCoursePayment, useRecordCoursePayment } from '../api/officeCourses.queries'

function money(amount: number) {
  return `${formatNumber(amount)} جنيه`
}

function todayIso() {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

/**
 * "مدفوعات الكورس" (El-Kedseen, 2026-12-10): محاسب الكورسات records every payment received for the
 * course (registration and payment happen outside the platform) and any refund. The money shows in
 * "الحسابات المالية" and the reports; a refund is red and deducted. View-only without .record.
 */
export function CoursePaymentsCard({ courseId, canRecord }: { courseId: string; canRecord: boolean }) {
  const toast = useToast()
  const { data, isLoading } = useCoursePayments(courseId, true)
  const record = useRecordCoursePayment(courseId)
  const remove = useDeleteCoursePayment(courseId)
  const preview = useFilePreview()
  const fileInput = useRef<HTMLInputElement>(null)

  const [open, setOpen] = useState(false)
  const [isRefund, setIsRefund] = useState(false)
  const [payerName, setPayerName] = useState('')
  const [payerPhone, setPayerPhone] = useState('')
  const [amount, setAmount] = useState('')
  const [paidOn, setPaidOn] = useState(todayIso)
  const [notes, setNotes] = useState('')
  const [receipt, setReceipt] = useState<File | null>(null)

  function reset() {
    setPayerName('')
    setPayerPhone('')
    setAmount('')
    setPaidOn(todayIso())
    setNotes('')
    setReceipt(null)
    if (fileInput.current) fileInput.current.value = ''
  }

  function submit(e: FormEvent) {
    e.preventDefault()
    record.mutate(
      {
        payerName: payerName.trim(),
        payerPhone: payerPhone.trim() || undefined,
        amount: Number(amount),
        isRefund,
        paidOn: paidOn || undefined,
        notes: notes.trim() || undefined,
        receipt: receipt ?? undefined,
      },
      {
        onSuccess: () => {
          toast.success(isRefund ? 'الاسترداد اتسجل.' : 'الدفعة اتسجلت.')
          reset()
          setOpen(false)
        },
      },
    )
  }

  const valid = payerName.trim().length > 0 && Number(amount) > 0

  return (
    <Card className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-base font-bold text-content-primary">مدفوعات الكورس</h2>
          <p className="text-xs text-content-tertiary">الفلوس اللي دخلت من الكورس، وبتظهر في الحسابات المالية والتقارير.</p>
        </div>
        {canRecord && !open && (
          <div className="flex gap-2">
            <Button size="sm" onClick={() => { setIsRefund(false); setOpen(true) }}>تسجيل دفعة</Button>
            <Button size="sm" variant="secondary" onClick={() => { setIsRefund(true); setOpen(true) }}>تسجيل استرداد</Button>
          </div>
        )}
      </div>

      {data && (
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {[
            { label: 'عدد الدفعات', value: formatNumber(data.paymentsCount) },
            { label: 'الداخل', value: money(data.totalPaid) },
            { label: 'المسترد', value: money(data.totalRefunded), danger: true },
            { label: 'الصافي', value: money(data.net), strong: true },
          ].map((t) => (
            <div key={t.label} className="rounded-200 bg-surface-muted p-3">
              <p className="text-xs text-content-tertiary">{t.label}</p>
              <p className={clsx('text-sm font-bold', t.danger ? 'text-danger' : t.strong ? 'text-brand' : 'text-content-primary')}>{t.value}</p>
            </div>
          ))}
        </div>
      )}

      {open && (
        <form onSubmit={submit} className={clsx('flex flex-col gap-3 rounded-200 border p-3', isRefund ? 'border-danger/30 bg-danger/5' : 'border-brand/20 bg-brand-softer')}>
          <p className={clsx('text-sm font-bold', isRefund ? 'text-danger' : 'text-brand')}>{isRefund ? 'تسجيل استرداد' : 'تسجيل دفعة'}</p>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <TextInput id="payerName" label={isRefund ? 'اسم اللي استرد' : 'اسم اللي دفع'} value={payerName} onChange={(e) => setPayerName(e.target.value)} />
            <TextInput id="payerPhone" type="tel" dir="ltr" label="رقم التليفون (اختياري)" value={payerPhone} onChange={(e) => setPayerPhone(e.target.value)} />
            <TextInput id="amount" type="number" inputMode="decimal" min={0} label="المبلغ بالجنيه" value={amount} onChange={(e) => setAmount(e.target.value)} />
            <TextInput id="paidOn" type="date" max={todayIso()} label="التاريخ" value={paidOn} onChange={(e) => setPaidOn(e.target.value)} />
          </div>
          <TextInput id="notes" label="ملاحظات (اختياري)" value={notes} onChange={(e) => setNotes(e.target.value)} />
          <div className="flex flex-wrap items-center gap-2">
            <input
              ref={fileInput}
              type="file"
              accept="image/jpeg,image/png,image/webp,application/pdf"
              className="hidden"
              onChange={(e) => setReceipt(e.target.files?.[0] ?? null)}
            />
            <Button type="button" size="sm" variant="secondary" onClick={() => fileInput.current?.click()}>
              {receipt ? 'تغيير الإيصال' : isRefund ? 'صورة التحويل (اختياري)' : 'صورة الإيصال (اختياري)'}
            </Button>
            {receipt && <span className="text-xs text-content-secondary">{receipt.name}</span>}
          </div>
          {record.error instanceof ApiError && <p className="text-sm text-danger">{record.error.messages[0]}</p>}
          <div className="flex gap-2">
            <Button type="submit" size="sm" variant={isRefund ? 'danger' : 'primary'} disabled={!valid || record.isPending} loading={record.isPending} loadingText="جارِ الحفظ...">
              حفظ
            </Button>
            <Button type="button" size="sm" variant="ghost" onClick={() => { reset(); setOpen(false); record.reset() }}>
              إلغاء
            </Button>
          </div>
        </form>
      )}

      {isLoading && <p className="text-sm text-content-tertiary">جارِ التحميل...</p>}
      {data && data.items.length === 0 && <p className="rounded-200 bg-surface-muted p-4 text-center text-sm text-content-tertiary">لسه مفيش مدفوعات متسجلة.</p>}
      {data && data.items.length > 0 && (
        <ul className="flex flex-col divide-y divide-border-primary/60">
          {data.items.map((p) => (
            <li key={p.id} className="flex flex-wrap items-center justify-between gap-2 py-2.5">
              <div className="flex min-w-0 flex-col">
                <span className="text-sm font-semibold text-content-primary">
                  {p.payerName}
                  {p.payerPhone && <bdi dir="ltr" className="ms-2 text-xs font-normal text-content-tertiary">{p.payerPhone}</bdi>}
                </span>
                <span className="text-xs text-content-tertiary">
                  {formatDate(p.paidAt)} · سجّلها {p.recordedByName || '—'}
                  {p.notes && ` · ${p.notes}`}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <span className={clsx('text-sm font-bold whitespace-nowrap', p.isRefund ? 'text-danger' : 'text-content-primary')}>
                  {p.isRefund ? '− ' : ''}{money(p.amount)}
                </span>
                {p.receiptUrl && (
                  <Button size="sm" variant="ghost" onClick={() => void preview.open(p.receiptUrl!)}>
                    {p.isRefund ? 'التحويل' : 'الإيصال'}
                  </Button>
                )}
                {canRecord && (
                  <Button
                    size="sm"
                    variant="ghost"
                    className="text-danger"
                    disabled={remove.isPending}
                    onClick={() => {
                      if (window.confirm('تمسح التسجيل ده؟ هيتشال من الحسابات والتقارير.'))
                        remove.mutate(p.id, { onError: (e) => toast.error(e instanceof ApiError ? (e.messages[0] ?? '') : '') })
                    }}
                  >
                    مسح
                  </Button>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}

      {preview.error && <p className="text-sm text-danger">{preview.error}</p>}
      {preview.preview && <FilePreviewModal preview={preview.preview} onClose={preview.close} />}
    </Card>
  )
}
