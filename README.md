# Evently Frontend

Evently tadbirlar platformasining frontend qismi: mehmonlar tadbirlarni ko'radi, foydalanuvchilar ularga yoziladi, adminlar tadbirlarni boshqaradi.

**Stack:** React, Vite, TypeScript, Tailwind CSS v4, react-router-dom, axios, Vitest + React Testing Library.

## Talablar

- Node.js 20 yoki undan yangi (`node -v` bilan tekshiring)
- npm (Node bilan birga keladi)
- Lokalda ishlab turgan Evently backend (masalan `http://127.0.0.1:8000`, CORS sozlangan bo'lishi kerak)

## O'rnatish

```powershell
git clone <repo-manzili>
cd evently-frontend
npm install
```

## Sozlash

`.env.example` dan nusxa olib, `.env` fayl yarating:

```powershell
Copy-Item .env.example .env
```

| O'zgaruvchi | Tavsif | Misol |
|---|---|---|
| `VITE_API_URL` | Backend manzili (faqat host, `/api/v1` kodda qo'shiladi) | `http://127.0.0.1:8000` |

> `.env` repoga commit qilinmaydi.

## Ishga tushirish

```powershell
npm run dev
```

Brauzerda terminalda ko'rsatilgan manzilni oching (odatda `http://localhost:5173`).

## Buyruqlar

| Buyruq | Vazifasi |
|---|---|
| `npm run dev` | Dev server (o'zgarishlar darhol ko'rinadi) |
| `npm run build` | Tiplarni tekshirish va production build (`dist/`) |
| `npm run preview` | Tayyor build'ni lokalda ko'rish |
| `npm run lint` | Kodni oxlint bilan tekshirish |
| `npm test` | Testlarni bir marta ishga tushirish |
| `npm run test:watch` | Testlarni kuzatish rejimida ishga tushirish |

> **Windows:** PowerShell `npm.ps1 cannot be loaded because running scripts is disabled` xatosini bersa, `npm` o'rniga `npm.cmd` yozing (masalan `npm.cmd run dev`).
