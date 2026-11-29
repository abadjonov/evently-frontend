# Backend bilan ishlash

- Backend shartnomasi: docs/api/schema.yml. Endpoint, maydon va status kodlarni FAQAT shu fayldan ol. O'ylab topma.
- Shartnomada yo'q narsa kerak bo'lsa, menga ayt. Backend'ni aylanib o'tma va soxta endpoint yozma.
- Barcha endpointlar /api/v1/ bilan boshlanadi.
- Auth: JWT. Header: `Authorization: Bearer <access>`. access tugasa refresh orqali yangila. Refresh ham tugasa, login sahifaga yo'naltir.
- Ro'yxatlar paginatsiyali: {count, next, previous, results}.
- Biznes xatolar: status 400, {"detail": "...", "code": "..."}. Foydalanuvchiga `detail` ni ko'rsat, mantiq uchun `code` ni ishlat.
- Field validation xatolari DRF formatida: {"field": ["xabar"]}. Har maydon yonida ko'rsat.
- 401: token yo'q/eskirgan. 403: huquq yo'q. 404: topilmadi. Har birini alohida ko'rsat.
- Sanalar ISO formatida (+05:00). Ko'rsatishda mahalliy formatla.
- Admin/user bo'yicha tugmalarni yashirish qulaylik uchun. Haqiqiy himoya backend'da, shunga tayanma.
- Token va sirlarni konsolga chiqarma va repoga yozma.