interface SpinnerProps {
  size?: 'sm' | 'md' | 'lg'
  label?: string
  centered?: boolean
  className?: string
}

const SIZE_CLASSES = {
  sm: 'h-4 w-4 border-2',
  md: 'h-6 w-6 border-2',
  lg: 'h-10 w-10 border-[3px]',
} as const

export function Spinner({ size = 'md', label, centered = false, className = '' }: SpinnerProps) {
  const wrapperClass = centered
    ? 'flex flex-col items-center justify-center gap-3 py-12'
    : 'inline-flex items-center gap-2'

  return (
    <div role="status" aria-live="polite" className={`${wrapperClass} ${className}`.trim()}>
      <span
        aria-hidden="true"
        className={`animate-spin rounded-full border-slate-200 border-t-blue-600 ${SIZE_CLASSES[size]}`}
      />
      {label ? (
        <span className="text-sm text-slate-600">{label}</span>
      ) : (
        <span className="sr-only">Yuklanmoqda...</span>
      )}
    </div>
  )
}
