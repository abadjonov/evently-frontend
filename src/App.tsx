import { Route, Routes } from 'react-router-dom'
import { Layout } from './components/Layout'
import { AdminEventCreatePage } from './pages/AdminEventCreatePage'
import { AdminEventEditPage } from './pages/AdminEventEditPage'
import { AdminEventsPage } from './pages/AdminEventsPage'
import { AdminParticipantsPage } from './pages/AdminParticipantsPage'
import { EventDetailPage } from './pages/EventDetailPage'
import { EventsPage } from './pages/EventsPage'
import { ForbiddenPage } from './pages/ForbiddenPage'
import { LoginPage } from './pages/LoginPage'
import { MyEventsPage } from './pages/MyEventsPage'
import { NotFoundPage } from './pages/NotFoundPage'
import { ProfilePage } from './pages/ProfilePage'
import { RegisterPage } from './pages/RegisterPage'

function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<EventsPage />} />
        <Route path="/events/:id" element={<EventDetailPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/my-events" element={<MyEventsPage />} />
        <Route path="/profile" element={<ProfilePage />} />
        <Route path="/admin/events" element={<AdminEventsPage />} />
        <Route path="/admin/events/new" element={<AdminEventCreatePage />} />
        <Route path="/admin/events/:id/edit" element={<AdminEventEditPage />} />
        <Route path="/admin/events/:id/participants" element={<AdminParticipantsPage />} />
        <Route path="/403" element={<ForbiddenPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  )
}

export default App
