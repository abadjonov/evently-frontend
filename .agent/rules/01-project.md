# Evently Frontend

Evently tadbirlar platformasining frontend qismi. Backend tayyor (alohida repo) va o'zgartirilmaydi.
Vazifa matni: docs/TASK.md. Ish rejasi: PLAN.md.

## Stack
- React + Vite + TypeScript
- Marshrutlash: react-router-dom
- Stil: Tailwind CSS v4 (`@tailwindcss/vite`), mobile-first
- HTTP: axios (interceptor orqali avtomatik refresh)
- State: React Context (`AuthContext`, `ToastContext`)
- Testlar: Vitest + React Testing Library + jsdom
- Lint: oxlint

## Papkalar
- src/api/: backend bilan ishlash (hamma so'rovlar shu yerda)
- src/pages/: sahifalar (har marshrutga bitta)
- src/components/: qayta ishlatiladigan UI komponentlari
- src/hooks/: umumiy hook'lar
- src/utils/: yordamchi funksiyalar
- src/types/: schema.yml asosidagi TypeScript tiplari
- src/context/: React Context'lar
- src/test/: testlar uchun umumiy sozlash
