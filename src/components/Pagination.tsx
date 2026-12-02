import { Button } from './ui/Button'

interface PaginationProps {
  count: number
  page: number
  // Backend schema.yml bo'yicha har sahifada 10 tadan element qaytaradi
  pageSize?: number
  next: string | null
  previous: string | null
  onPageChange: (page: number) => void
}

export function Pagination({
  count,
  page,
  pageSize = 10,
  next,
  previous,
  onPageChange,
}: PaginationProps) {
  const totalPages = Math.max(1, Math.ceil(count / pageSize))

  if (totalPages <= 1 && !next && !previous) {
    return null
  }

  return (
    <nav
      aria-label="Sahifalash"
      className="flex flex-col items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3 sm:flex-row"
    >
      <p className="text-sm text-slate-600">
        Jami <span className="font-medium text-slate-900">{count}</span> ta · Sahifa{' '}
        <span className="font-medium text-slate-900">{page}</span> / {totalPages}
      </p>

      <div className="flex items-center gap-2">
        <Button
          variant="secondary"
          size="sm"
          disabled={!previous || page <= 1}
          onClick={() => onPageChange(page - 1)}
        >
          ← Oldingi
        </Button>
        <Button
          variant="secondary"
          size="sm"
          disabled={!next}
          onClick={() => onPageChange(page + 1)}
        >
          Keyingi →
        </Button>
      </div>
    </nav>
  )
}
