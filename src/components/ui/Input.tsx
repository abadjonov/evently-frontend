import { useId, type InputHTMLAttributes } from 'react'

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string
  // DRF maydon xatolari massiv (string[]) ko'rinishida, mijoz validatsiyasi esa string bo'lishi mumkin
  error?: string | string[]
  hint?: string
}

export function Input({ label, error, hint, id, className = '', ...rest }: InputProps) {
  const generatedId = useId()
  const inputId = id ?? generatedId
  const errors = Array.isArray(error) ? error.filter(Boolean) : error ? [error] : []
  const hasError = errors.length > 0
  const messageId = `${inputId}-message`

  return (
    <div className="space-y-1.5">
      <label htmlFor={inputId} className="block text-sm font-medium text-slate-700">
        {label}
      </label>
      <input
        id={inputId}
        aria-invalid={hasError || undefined}
        aria-describedby={hasError || hint ? messageId : undefined}
        className={[
          'block w-full min-w-0 rounded-lg border bg-white px-3 py-2 text-sm text-slate-900 shadow-xs transition-colors',
          'placeholder:text-slate-400 focus:outline-none focus:ring-2',
          'disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-500',
          hasError
            ? 'border-red-500 focus:border-red-500 focus:ring-red-200'
            : 'border-slate-300 focus:border-blue-500 focus:ring-blue-200',
          className,
        ]
          .filter(Boolean)
          .join(' ')}
        {...rest}
      />
      {hasError ? (
        <div id={messageId} className="space-y-0.5 text-sm text-red-600">
          {errors.map((text, index) => (
            <p key={index}>{text}</p>
          ))}
        </div>
      ) : (
        hint && (
          <p id={messageId} className="text-xs text-slate-500">
            {hint}
          </p>
        )
      )}
    </div>
  )
}
