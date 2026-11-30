// import.meta.env da qaysi o'zgaruvchilar borligini TypeScript'ga aytamiz
interface ImportMetaEnv {
  readonly VITE_API_URL: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
