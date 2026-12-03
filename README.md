# Evently Frontend

Evently tadbirlar platformasining frontend qismi. Tayyor Django REST Framework backend'i (`docs/api/schema.yml`) bilan ishlaydi: mehmonlar tadbirlarni ko'radi, foydalanuvchilar ularga yoziladi va Telegram bog'laydi, adminlar tadbirlarni va qatnashuvchilarni boshqaradi.

**Stack:** React 19, Vite, TypeScript, Tailwind CSS v4, react-router-dom, axios, Vitest + React Testing Library, oxlint.

## Rollar va imkoniyatlar

- **Mehmon:** tadbirlar ro'yxati (qidiruv, turi/holati/kelgusi bo'yicha filtr, saralash, paginatsiya), tadbir tafsiloti, ro'yxatdan o'tish, tizimga kirish.
- **Oddiy foydalanuvchi (`user`):** tadbirga yozilish va ro'yxatdan chiqish, "Mening tadbirlarim" (faol/bekor qilingan filtri), profilni tahrirlash (`first_name`, `last_name`, `phone_number`), Telegram bot orqali xabarnomalarni bog'lash.
- **Admin (`admin`):** foydalanuvchi imkoniyatlaridan tashqari tadbir yaratish, tahrirlash (`PATCH`), yopish, o'chirish va faol qatnashuvchilar ro'yxatini ko'rish.

> Ochiq ro'yxatdan o'tish orqali har doim `user` roli beriladi. Admin hisobi backend'da (`createsuperuser` yoki Django Admin) yaratiladi. Interfeysda tugmalarni yashirish qulaylik uchun — haqiqiy ruxsat tekshiruvi backend'da (`401`/`403`).

## Sahifalar va marshrutlar

| Marshrut | Sahifa | Kim uchun | Backend endpointlari |
|---|---|---|---|
| `/` | Tadbirlar ro'yxati | Hamma | `GET /api/v1/events/` |
| `/events/:id` | Tadbir tafsiloti (+ yozilish/chiqish, admin amallari) | Hamma | `GET /events/{id}/`, `POST /events/{id}/register/`, `POST /events/{id}/unregister/`, `POST /events/{id}/close/`, `DELETE /events/{id}/` |
| `/login` | Tizimga kirish | Mehmon | `POST /api/v1/auth/login/`, `GET /api/v1/auth/me/` |
| `/register` | Ro'yxatdan o'tish | Mehmon | `POST /api/v1/auth/register/` |
| `/my-events` | Mening tadbirlarim | User / Admin | `GET /api/v1/me/registrations/`, `POST /api/v1/events/{id}/unregister/` |
| `/profile` | Profil va Telegram bog'lash | User / Admin | `GET/PATCH /api/v1/auth/me/`, `POST /api/v1/telegram/link/` |
| `/admin/events` | Admin: tadbirlar jadvali | Admin | `GET /api/v1/events/`, `POST /events/{id}/close/`, `DELETE /events/{id}/` |
| `/admin/events/new` | Yangi tadbir yaratish | Admin | `POST /api/v1/events/` |
| `/admin/events/:id/edit` | Tadbirni tahrirlash (faqat o'zgargan maydonlar) | Admin | `GET /api/v1/events/{id}/`, `PATCH /api/v1/events/{id}/` |
| `/admin/events/:id/participants` | Qatnashuvchilar ro'yxati | Admin | `GET /api/v1/events/{id}/participants/` |
| `/403`, `*` | Ruxsat yo'q / Sahifa topilmadi | Hamma | — |

## Auth va xatolarni qayta ishlash

- **JWT:** `access` va `refresh` tokenlar `localStorage` da saqlanadi. `access` tugasa axios interceptor'i `POST /api/v1/auth/token/refresh/` orqali yangilab so'rovni qayta yuboradi (parallel so'rovlar bitta refresh'ni kutadi); `refresh` ham eskirgan bo'lsa tokenlar tozalanib `/login?next=...` ga yo'naltiriladi.
- **Xatolar:** barcha javoblar `src/api/errors.ts` (`parseApiError`) orqali bir tipga keltiriladi:
  - `400` biznes xato (`{ detail, code }`) — `detail` foydalanuvchiga ko'rsatiladi (`event_closed`, `event_started`, `already_registered`, `event_full`, `not_registered`, `capacity_too_low`).
  - `400` DRF validatsiya (`{ field: [...] }`) — har maydon ostida chiqadi (`non_field_errors` esa forma tepasida).
  - `401`, `403`, `404`, `5xx` va tarmoq xatolari alohida, o'zbekcha xabarlar bilan ko'rsatiladi.

## Talablar

- Node.js 20 yoki undan yangi (`node -v` bilan tekshiring)
- npm (Node bilan birga keladi)
- Lokalda ishlab turgan Evently backend (masalan `http://127.0.0.1:8000`, CORS sozlangan)

## O'rnatish va sozlash

```powershell
git clone https://github.com/abadjonov/evently-frontend.git
cd evently-frontend
npm install
Copy-Item .env.example .env
```

`.env` faylidagi muhit o'zgaruvchisi:

| O'zgaruvchi | Tavsif | Misol |
|---|---|---|
| `VITE_API_URL` | Backend manzili (`/api/v1` prefiksi kodda qo'shiladi) | `http://127.0.0.1:8000` |

> `.env` fayli `.gitignore` ga kiritilgan va repoga commit qilinmaydi.

## Ishga tushirish va buyruqlar

```powershell
npm run dev
```

Brauzerda terminalda ko'rsatilgan manzilni oching (odatda `http://localhost:5173`).

| Buyruq | Vazifasi |
|---|---|
| `npm run dev` | Lokal dev server |
| `npm run build` | TypeScript tekshiruvi (`tsc -b`) va production build (`dist/`) |
| `npm run preview` | Tayyor `dist/` build'ni lokalda ko'rish |
| `npm run lint` | Kodni `oxlint` bilan tekshirish |
| `npm test` | Vitest testlarini bir marta ishga tushirish |
| `npm run test:watch` | Testlarni kuzatish rejimida ishga tushirish |

> **Windows:** PowerShell `npm.ps1 cannot be loaded because running scripts is disabled` xatosini bersa, `npm` o'rniga `npm.cmd` yozing (masalan `npm.cmd run dev`).

## Papkalar tuzilmasi

```text
src/
├── api/           # Axios klienti, refresh interceptor, xato parseri va endpoint funksiyalari
├── components/    # Header, Layout, EventCard, EventFilters, EventForm, Pagination, guard'lar
│   └── ui/        # Qayta ishlatiladigan tugma, input, modal, spinner, xato va bo'sh holatlar
├── context/       # AuthContext/AuthProvider va ToastContext/ToastProvider
├── hooks/         # useAuth, useToast, useDebounce
├── pages/         # Har bir marshrut uchun sahifa komponentlari
├── test/          # Vitest + RTL sozlamalari
├── types/         # docs/api/schema.yml asosidagi TypeScript tiplari
└── utils/         # Sana formatlash/o'girish, validatsiya, URL query, yozilish holati, tokenlar
```
