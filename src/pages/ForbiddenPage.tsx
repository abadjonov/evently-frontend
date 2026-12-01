import { Link } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'

export function ForbiddenPage() {
  const { isAuthenticated } = useAuth()

  return (
    <section className="mx-auto max-w-md py-12 text-center">
      <p className="text-6xl font-bold text-red-600">403</p>
      <h1 className="mt-3 text-2xl font-bold text-slate-900">Ruxsat yo‘q</h1>
      <p className="mt-2 text-sm text-slate-600">
        Bu sahifani ko‘rish yoki amalni bajarish uchun sizda yetarli huquq yo‘q.
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Link
          to="/"
          className="inline-flex items-center justify-center rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
        >
          Bosh sahifaga qaytish
        </Link>
        {!isAuthenticated && (
          <Link
            to="/login"
            className="inline-flex items-center justify-center rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Tizimga kirish
          </Link>
        )}
      </div>
    </section>
  )
}
