import { Link } from 'react-router-dom'

export function NotFoundPage() {
  return (
    <section className="mx-auto max-w-md py-12 text-center">
      <p className="text-6xl font-bold text-blue-600">404</p>
      <h1 className="mt-3 text-2xl font-bold text-slate-900">Sahifa topilmadi</h1>
      <p className="mt-2 text-sm text-slate-600">
        Siz qidirayotgan sahifa mavjud emas yoki boshqa manzilga ko‘chirilgan.
      </p>
      <div className="mt-6">
        <Link
          to="/"
          className="inline-flex items-center justify-center rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
        >
          Bosh sahifaga qaytish
        </Link>
      </div>
    </section>
  )
}
