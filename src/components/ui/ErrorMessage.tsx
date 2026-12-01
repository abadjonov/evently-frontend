import { Button } from './Button'

interface ErrorMessageProps {
  message: string
  title?: string
  onRetry?: () => void
  className?: string
}

export function ErrorMessage({ message, title, onRetry, className = '' }: ErrorMessageProps) {
  return (
    <div
      role="alert"
      className={`rounded-xl border border-red-200 bg-red-50 p-4 text-red-800 ${className}`.trim()}
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          {title && <p className="text-sm font-semibold">{title}</p>}
          <p className="text-sm">{message}</p>
        </div>
        {onRetry && (
          <Button variant="secondary" size="sm" onClick={onRetry} className="shrink-0">
            Qayta urinish
          </Button>
        )}
      </div>
    </div>
  )
}
