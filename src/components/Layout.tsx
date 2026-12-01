import { Outlet } from 'react-router-dom'
import { Header } from './Header'

// Render ichida new Date() chaqirmaslik uchun yil modul darajasida olinadi (react/purity)
const CURRENT_YEAR = new Date().getFullYear()

export function Layout() {
  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-6 sm:px-6 lg:px-8">
        <Outlet />
      </main>
      <footer className="border-t border-slate-200 bg-white py-4 text-center text-xs text-slate-500">
        © {CURRENT_YEAR} Evently
      </footer>
    </div>
  )
}
