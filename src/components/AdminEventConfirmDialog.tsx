import { ConfirmDialog } from './ui/ConfirmDialog'

interface AdminEventConfirmDialogProps {
  action: 'close' | 'delete' | null
  eventTitle: string
  isLoading: boolean
  onConfirm: () => void
  onCancel: () => void
}

// AdminEventsPage va EventAdminActions da yopish/o'chirish tasdiqlash matni takrorlanmasligi uchun umumiy komponent
export function AdminEventConfirmDialog({
  action,
  eventTitle,
  isLoading,
  onConfirm,
  onCancel,
}: AdminEventConfirmDialogProps) {
  const isClose = action === 'close'

  return (
    <ConfirmDialog
      isOpen={action !== null}
      title={isClose ? 'Tadbirni yopish' : 'Tadbirni o‘chirish'}
      description={
        isClose
          ? `«${eventTitle}» tadbirini yopmoqchimisiz? Yopilgan tadbirga yangi qatnashuvchilar yozila olmaydi.`
          : `«${eventTitle}» tadbirini butunlay o‘chirmoqchimisiz? Bu amalni ortga qaytarib bo‘lmaydi.`
      }
      confirmLabel={isClose ? 'Yopish' : 'O‘chirish'}
      variant={isClose ? 'primary' : 'danger'}
      isLoading={isLoading}
      onConfirm={onConfirm}
      onCancel={onCancel}
    />
  )
}
