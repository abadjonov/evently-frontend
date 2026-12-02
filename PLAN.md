# Evently Frontend — Ish rejasi

Manbalar: [docs/TASK.md](docs/TASK.md), [docs/BACKEND_NOTES.md](docs/BACKEND_NOTES.md), [docs/api/schema.yml](docs/api/schema.yml), [.agent/rules](.agent/rules).

## Qabul qilingan qarorlar

| Mavzu | Qaror |
|---|---|
| Stack | React + Vite + TypeScript |
| Marshrutlash | react-router-dom |
| Stil | Tailwind CSS (mobile-first, `sm`/`md`/`lg` breakpointlar) |
| HTTP | axios (interceptor orqali avtomatik refresh) |
| State | React Context (`AuthContext`, `ToastContext`). Formalar uchun `useState`, sanalar uchun `Intl` |
| Testlar | Vitest + React Testing Library + jsdom |
| Tokenlar | `access` va `refresh` — `localStorage` |
| Interfeys tili | Faqat o'zbekcha (lotin) |
| Backend | Lokalda ishlaydi (masalan `http://127.0.0.1:8000`), CORS sozlangan. Manzil faqat `.env` → `VITE_API_URL` |
| Deploy | Yo'q, faqat lokal ishga tushiriladi |

> **Tasdiqlash kerak:** kutubxonalar haqidagi savolga javob bo'lmadi. Reja eng kam kutubxonalar bilan tuzildi:
> `react-router-dom`, `axios`, `tailwindcss`, `vitest`, `@testing-library/react`, `@testing-library/jest-dom`, `@testing-library/user-event`, `jsdom`.
> react-query va react-hook-form **ishlatilmaydi**. O'zgartirmoqchi bo'lsangiz, 1-kun boshlanishidan oldin ayting.

## Ish tartibi (har bir checkbox uchun)

1. Bitta checkbox = bitta commit. Commit xabari checkbox matnining o'zi bo'ladi (`feat:`, `fix:`, `chore:`, `docs:`, `test:`, `style:`, `refactor:`).
2. Commit'dan oldin `npm run lint`, `npm run build` va (2-kundan boshlab) `npm test` o'tishi kerak.
3. Faqat shu vazifaning fayllari qo'shiladi: `git add <aniq fayllar>`. `.env` va tokenlar commit qilinmaydi.
4. PLAN.md dagi checkbox shu vazifaning commit'ida `[x]` qilib belgilanadi.
5. Kun oxirida `git push -u origin <branch>`, keyin GitHub'da PR ochiladi va uni **siz** `main` ga merge qilasiz. Keyingi kun branch'i yangilangan `main` dan ochiladi:
   `git switch main` → `git pull` → `git switch -c day-0X-...`
6. `main` ga to'g'ridan-to'g'ri commit qilinmaydi (0-kun bundan mustasno, uni siz o'zingiz qilasiz).

```mermaid
flowchart LR
  M0["main (0-kun, docs)"] --> D1[day-01-setup] -->|PR| M1[main]
  M1 --> D2[day-02-api-auth] -->|PR| M2[main]
  M2 --> D3[day-03-auth-pages] -->|PR| M3[main]
  M3 --> D4[day-04-events] -->|PR| M4[main]
  M4 --> D5[day-05-user] -->|PR| M5[main]
  M5 --> D6[day-06-admin] -->|PR| M6[main]
  M6 --> D7[day-07-polish] -->|PR| M7[main]
```

## Sahifalar va marshrutlar

| Marshrut | Sahifa | Kim uchun | Endpointlar |
|---|---|---|---|
| `/` | Tadbirlar ro'yxati | Hamma | `GET /api/v1/events/` |
| `/events/:id` | Tadbir tafsiloti (+ yozilish/chiqish, admin tugmalari) | Hamma | `GET /events/{id}/`, `POST /events/{id}/register/`, `POST /events/{id}/unregister/` |
| `/login` | Login | Mehmon | `POST /auth/login/` |
| `/register` | Ro'yxatdan o'tish | Mehmon | `POST /auth/register/` |
| `/my-events` | Mening tadbirlarim | User/Admin | `GET /me/registrations/`, `POST /events/{id}/unregister/` |
| `/profile` | Profil + Telegram bog'lash | User/Admin | `GET/PATCH /auth/me/`, `POST /telegram/link/` |
| `/admin/events` | Admin: tadbirlar jadvali | Admin | `GET /events/`, `POST /events/{id}/close/`, `DELETE /events/{id}/` |
| `/admin/events/new` | Tadbir yaratish | Admin | `POST /events/` |
| `/admin/events/:id/edit` | Tadbirni tahrirlash | Admin | `GET /events/{id}/`, `PATCH /events/{id}/` |
| `/admin/events/:id/participants` | Qatnashuvchilar | Admin | `GET /events/{id}/participants/` |
| `/403`, `*` | Ruxsat yo'q / Topilmadi | Hamma | — |

Ishlatilmaydi: `POST /api/v1/telegram/confirm/` (u faqat bot uchun, `X-Bot-Secret` talab qiladi).

## Xatolarni ko'rsatish qoidasi

| Holat | Frontend nima qiladi |
|---|---|
| 400 + `{detail, code}` | `detail` foydalanuvchiga ko'rsatiladi, `code` mantiq uchun ishlatiladi (masalan, `already_registered` bo'lsa tafsilot qayta yuklanadi) |
| 400 + `{field: [..]}` | Xabar har bir maydon yonida chiqadi. `non_field_errors` yoki `detail` bo'lsa, forma tepasida chiqadi |
| 401 | Refresh bilan yangilab, so'rov qayta yuboriladi. Refresh ham tugagan bo'lsa → tokenlar o'chiriladi va `/login?next=...` ga yo'naltiriladi |
| 403 | "Bu amal uchun ruxsatingiz yo'q" xabari yoki `/403` sahifasi |
| 404 | "Tadbir topilmadi" holati (sahifa ichida) |
| Tarmoq xatosi | "Server bilan aloqa yo'q" xabari + "Qayta urinish" tugmasi |

Biznes kodlar: `event_closed`, `event_started`, `already_registered`, `event_full`, `not_registered`, `capacity_too_low`.

## Sxemadagi e'tiborga olinadigan joylar

- `/auth/me/` javobida Telegram holati yo'q. Shuning uchun profilda "Telegram bog'lash" tugmasi doim turadi va yonida "qayta bog'lash ham mumkin" degan izoh bo'ladi.
- Logout uchun endpoint yo'q. Logout faqat tokenlarni `localStorage` dan o'chiradi.
- `TokenRefresh` javobida faqat yangi `access` keladi, `refresh` o'zgarmaydi.
- `capacity`: sxemada `minimum: 0`, lekin BACKEND_NOTES bo'yicha `null` yoki `>= 1`. Formada bo'sh qoldirish = cheklanmagan (`null`), aks holda `>= 1`.
- `status` (open/closed) PATCH orqali o'zgarmaydi, yopish uchun faqat `POST /events/{id}/close/`. Tadbirni qayta ochish uchun endpoint yo'q.
- Sanalar ISO formatida `+05:00` bilan yuboriladi (`datetime-local` → ISO). Ko'rsatishda `Intl.DateTimeFormat('uz')` ishlatiladi.
- Ro'yxatlar 10 tadan paginatsiyali (`{count, next, previous, results}`). Sahifa raqami `?page=` orqali.
- Rolga qarab tugmalarni yashirish faqat qulaylik uchun, haqiqiy himoya backend'da. 403 baribir qayta ishlanadi.

---

## 0-kun — `main` (buni siz qo'lda qilasiz)

- [x] docs: loyiha topshirig'i, backend shartnomasi, agent qoidalari va ish rejasini qo'shish

> Commit'ga `docs/`, `.agent/` va `PLAN.md` kiradi. `.agents/` (rtk plagini) lokal vosita, uni commit qilish yoki `.gitignore` ga qo'shishni o'zingiz hal qilasiz.

## 1-kun — `day-01-setup`: loyiha poydevori

- [x] chore: Vite + React + TypeScript loyihasini yaratish
- [x] chore: Tailwind CSS ni ulash va asosiy stillarni sozlash
- [x] chore: react-router-dom va axios kutubxonalarini o'rnatish
- [x] chore: Vitest, React Testing Library va jsdom ni sozlash, `npm test` skripti va namuna test
- [x] chore: `.env.example` (`VITE_API_URL`) qo'shish va `.env` ni `.gitignore` ga kiritish
- [x] chore: papkalar tuzilmasini yaratish (`src/api`, `pages`, `components`, `hooks`, `utils`, `types`, `context`)
- [x] docs: `01-project.md` ga stack'ni, `05-git.md` ga ruff/pytest o'rniga lint/build/test ni yozish
- [x] docs: README ga o'rnatish va ishga tushirish yo'riqnomasini yozish

**Kun yakuni:** `npm run dev` bo'sh sahifani ochadi; lint, build va test o'tadi; push va PR qilinadi.

## 2-kun — `day-02-api-auth`: API qatlami va autentifikatsiya

- [x] feat: schema.yml asosida TypeScript tiplari (`EventList`, `EventDetail`, `Me`, `Registration`, `MyRegistration`, `Participant`, `Paginated<T>`, `BusinessError`, enum'lar)
- [x] feat: tokenlarni `localStorage` da saqlash utiliti
- [x] feat: axios klienti (`baseURL` `VITE_API_URL` dan, `Authorization: Bearer` header)
- [x] feat: 401 bo'lganda refresh qiluvchi interceptor (parallel so'rovlar uchun bitta refresh; refresh ham tugasa logout va login'ga yo'naltirish)
- [x] feat: backend xatolarini bir ko'rinishga keltiruvchi parser (biznes, maydon, 401, 403, 404, tarmoq)
- [x] test: xato parseri va token utiliti uchun testlar
- [x] test: refresh interceptor uchun testlar (axios `vi.mock` bilan)
- [x] feat: auth API funksiyalari (`login`, `register`, `getMe`, `updateMe`)
- [x] feat: `AuthContext` (joriy user, `login`, `logout`, `isAdmin`, sahifa ochilganda `/auth/me/` orqali tiklash)

**Kun yakuni:** UI hali yo'q, lekin API qatlami testlar bilan tayyor.

## 3-kun — `day-03-auth-pages`: layout, marshrutlar, login va ro'yxatdan o'tish

- [x] feat: marshrutlar jadvali va sahifa skeletlari
- [x] feat: umumiy UI komponentlari (`Button`, `Input` maydon xatosi bilan, `Spinner`, `ErrorMessage`, `EmptyState`)
- [x] feat: `Layout` va moslashuvchan header (mobil menyu, rolga qarab linklar, logout)
- [x] feat: `ProtectedRoute` (login'ga `next` bilan yo'naltirish) va `AdminRoute` (admin bo'lmasa `/403`)
- [x] feat: 404 va 403 sahifalari
- [x] feat: login sahifasi (xatolarni ko'rsatish, muvaffaqiyatdan keyin `next` ga qaytish)
- [x] feat: ro'yxatdan o'tish sahifasi (`password_confirm`, `+998XXXXXXXXX` ni tekshirish, backend maydon xatolari)
- [x] test: login va ro'yxatdan o'tish formalari uchun testlar

**Kun yakuni:** mehmon ro'yxatdan o'tadi, login qiladi, header'da ismi ko'rinadi, logout ishlaydi.

## 4-kun — `day-04-events`: tadbirlar ro'yxati va tafsiloti

- [x] feat: events API funksiyalari (`getEvents(params)`, `getEvent(id)`)
- [x] feat: sana formatlash va tadbir turi/holati nomlari uchun utilitlar
- [x] test: sana va nom utilitlari uchun testlar
- [x] feat: `EventCard` komponenti (turi, sana, joy, bo'sh joylar, yopilgan/tugagan belgisi)
- [x] feat: `useDebounce` hook'i (qidiruv uchun)
- [x] feat: filter paneli (qidiruv, turi, holati, faqat kelgusi, saralash), qiymatlar URL query'da saqlanadi
- [x] feat: `Pagination` komponenti (`count`, `next`, `previous` asosida)
- [x] feat: tadbirlar ro'yxati sahifasi (yuklanish, xato, bo'sh holatlar)
- [ ] feat: tadbir tafsiloti sahifasi (bo'sh joylar, `capacity = null` → "cheklanmagan", 404 holati)

**Kun yakuni:** mehmon tadbirlarni qidiradi, filtrlaydi, sahifalaydi va tafsilotini ko'radi.

## 5-kun — `day-05-user`: yozilish, mening tadbirlarim, profil, Telegram

- [ ] feat: registrations API funksiyalari (`registerToEvent`, `unregisterFromEvent`, `getMyRegistrations`)
- [ ] feat: `ToastContext` va bildirishnoma komponenti (muvaffaqiyat/xato)
- [ ] feat: yozilish tugmasi holatini aniqlovchi funksiya (mehmon, yozilgan, yopilgan, boshlangan, joy yo'q)
- [ ] test: yozilish tugmasi holati funksiyasi uchun testlar
- [ ] feat: tafsilot sahifasida yozilish/chiqish (biznes xato `detail` ni ko'rsatish, keyin tadbirni qayta yuklash)
- [ ] feat: "Mening tadbirlarim" sahifasi (active/cancelled filtri, paginatsiya, ro'yxatdan chiqish)
- [ ] feat: profil sahifasi (`first_name`, `last_name`, `phone_number` ni tahrirlash, maydon xatolari)
- [ ] feat: Telegram bog'lash bloki (`POST /telegram/link/` → havolani yangi oynada ochish, yo'riqnoma matni)

**Kun yakuni:** user funksiyalari (U1–U8) to'liq ishlaydi.

## 6-kun — `day-06-admin`: admin funksiyalari

- [ ] feat: admin API funksiyalari (`createEvent`, `updateEvent`, `deleteEvent`, `closeEvent`, `getParticipants`)
- [ ] feat: `datetime-local` ↔ ISO (`+05:00`) o'girish utiliti
- [ ] feat: tadbir formasi uchun mijoz tomonidagi validatsiya (title ≤ 200, `end_at > start_at`, yaratishda `start_at` kelajakda, `capacity` bo'sh yoki ≥ 1)
- [ ] test: sana o'girish va forma validatsiyasi uchun testlar
- [ ] feat: `EventForm` komponenti (yaratish va tahrirlash uchun umumiy, backend maydon xatolari bilan)
- [ ] feat: tadbir yaratish sahifasi
- [ ] feat: tadbirni tahrirlash sahifasi (faqat o'zgargan maydonlar PATCH qilinadi, `capacity_too_low` xatosi)
- [ ] feat: `ConfirmDialog` komponenti (o'chirish va yopishni tasdiqlash)
- [ ] feat: admin tadbirlar sahifasi (kompyuterda jadval, mobilda kartochkalar; tahrirlash, yopish, o'chirish, qatnashuvchilar)
- [ ] feat: qatnashuvchilar sahifasi (paginatsiya, bo'sh holat, 403/404)
- [ ] feat: tadbir tafsiloti sahifasida admin tugmalari

**Kun yakuni:** admin funksiyalari (A1–A6) to'liq ishlaydi.

## 7-kun — `day-07-polish`: sayqal, tekshiruv va hujjatlar

- [ ] style: barcha sahifalarni mobil (360px) va kompyuter (1280px) o'lchamlarida tekshirib tuzatish
- [ ] fix: `check-api` workflow bo'yicha `src/api/` ni schema.yml bilan solishtirib, topilgan farqlarni tuzatish
- [ ] fix: barcha sahifalarda 400/401/403/404 va tarmoq xatolarini ko'rsatishni tekshirib tuzatish
- [ ] refactor: 150 qatordan oshgan komponentlarni bo'lish
- [ ] chore: ishlatilmaydigan kod va kutubxonalarni olib tashlash
- [ ] test: yetishmayotgan testlarni qo'shish (yozilish oqimi, `ProtectedRoute`/`AdminRoute`)
- [ ] docs: README ni yakunlash (sahifalar, rollar, env, buyruqlar, papkalar tuzilmasi)

**Kun yakuni:** lint, build va testlar toza; TASK.md dagi barcha talablar bajarilgan.

---

## Yakuniy tekshiruv ro'yxati (TASK.md bo'yicha)

- [ ] Mehmon: tadbirlar ro'yxati, tafsilot, ro'yxatdan o'tish, login
- [ ] User: yozilish/chiqish, mening tadbirlarim, profil, Telegram bog'lash
- [ ] Admin: yaratish/tahrirlash/o'chirish/yopish, qatnashuvchilar
- [ ] Mobil va kompyuterga moslashuvchan dizayn
- [ ] Yuklanish, xato va bo'sh holatlar har sahifada
- [ ] 400/401/403/404 tushunarli ko'rsatiladi

> Bu ro'yxat commit emas, PR'ni merge qilishdan oldin qo'lda tekshirish uchun.
