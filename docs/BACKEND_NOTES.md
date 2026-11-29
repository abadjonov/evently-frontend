5. Rollar va funksiyalar
Tizimda ikkita rol bor: Admin va Oddiy foydalanuvchi (User).

5.1. Admin
#	Funksiya	Izoh
A1	Tadbir yaratish	Faqat admin
A2	Tadbirni tahrirlash	Nomi, tavsifi, turi, sanasi, joyi, joylar soni
A3	Tadbirni o‘chirish	
A4	Tadbir sanasi va joyini belgilash	start_at, end_at, location
A5	Qatnashuvchilar ro‘yxatini ko‘rish	Faqat faol ro‘yxatdan o‘tganlar
A6	Tadbirni yopish	Yopilgan tadbirga hech kim yozila olmaydi
5.2. Oddiy foydalanuvchi
#	Funksiya	Izoh
U1	Ro‘yxatdan o‘tish (sign up)	Email + parol
U2	Login	JWT token oladi
U3	Tadbirlar ro‘yxatini ko‘rish	Pagination, filter, qidiruv
U4	Tadbir haqida batafsil ma’lumot	Bo‘sh joylar soni bilan
U5	Tadbirga yozilish	Biznes qoidalarga bo‘ysunadi
U6	O‘zi yozilgan tadbirlarni ko‘rish	
U7	Tadbirdan chiqish (ro‘yxatdan chiqish)	Tadbir boshlanmagan bo‘lsa
U8	Telegram hisobini bog‘lash	Xabarnomalar olish uchun
5.3. Telegram bot
#	Funksiya	Kimga
T1	Yangi ro‘yxatdan o‘tish haqida xabar	Foydalanuvchiga (tasdiq) va adminlarga (yangi qatnashuvchi)
T2	Tadbir boshlanishidan oldin eslatma	Tadbirga yozilgan foydalanuvchilarga
Eslatma: Tizimga ochiq API orqali ro‘yxatdan o‘tgan har bir foydalanuvchi oddiy foydalanuvchi bo‘ladi. Admin faqat createsuperuser yoki Django Admin panel orqali yaratiladi. API orqali o‘zini admin qilib qo‘yish imkoniyati bo‘lmasligi shart.

6. Majburiy biznes qoidalari
Bu qoidalar — loyihaning yuragi. Ularning har biri backend'da tekshirilishi va test bilan qoplanishi kerak.

#	Qoida	Qanday tekshiriladi
BR-1	Bir foydalanuvchi bir tadbirga faqat bir marta yozila oladi	DB darajasida UniqueConstraint + serializer/service'da tekshiruv
BR-2	Tadbir qatnashuvchilari soni cheklangan bo‘lishi mumkin	capacity = null → cheklanmagan; capacity = 30 → 30 tadan ortiq faol yozilish bo‘lmaydi
BR-3	Tugagan (boshlanib ketgan) tadbirga yozilish mumkin emas	start_at <= hozir bo‘lsa — rad etiladi
BR-4	Faqat admin tadbir yarata, tahrirlay va o‘chira oladi	Permission class
BR-5	Yopilgan tadbirga yozilish mumkin emas	status = closed bo‘lsa — rad etiladi
BR-6	Tadbir boshlangandan keyin undan chiqib bo‘lmaydi	start_at <= hozir bo‘lsa — rad etiladi
BR-7	end_at har doim start_at dan keyin bo‘lishi kerak	Serializer validation
BR-8	Yangi tadbir o‘tgan sanaga yaratilmaydi	Serializer validation
BR-9	capacity ni hozirgi faol qatnashuvchilar sonidan kamaytirib bo‘lmaydi	Update paytida tekshiruv
BR-10	Foydalanuvchi faqat o‘zining ro‘yxatdan o‘tishlarini ko‘radi	Queryset request.user bo‘yicha filtrlanadi
Tadbirga yozilish algoritmi
Foydalanuvchi POST /api/v1/events/{id}/register/ yuboradi
│
├── Tadbir mavjudmi?                         yo‘q → 404
├── Tadbir yopilganmi? (status = closed)     ha  → 400 "Tadbir yopilgan"
├── Tadbir boshlanib ketganmi?               ha  → 400 "Tadbir allaqachon boshlangan"
├── Foydalanuvchi allaqachon yozilganmi?     ha  → 400 "Siz bu tadbirga allaqachon yozilgansiz"
├── Joy qolganmi? (capacity cheklangan bo‘lsa) yo‘q → 400 "Bo‘sh joy qolmagan"
│
└── Hammasi joyida → Registration yaratiladi (yoki bekor qilingani qayta faollashtiriladi)
                     → 201 Created
                     → Telegram xabarnoma yuboriladi (T1)

10. Validation va xatolar
10.1. HTTP status kodlari
Kod	Qachon
200 OK	Muvaffaqiyatli o‘qish / yangilash
201 Created	Yangi obyekt yaratildi
204 No Content	Muvaffaqiyatli o‘chirildi
400 Bad Request	Validation yoki biznes qoida buzildi
401 Unauthorized	Token yo‘q yoki yaroqsiz
403 Forbidden	Token bor, lekin huquq yetarli emas
404 Not Found	Obyekt topilmadi
10.2. Biznes xatolar uchun yagona format
Frontend xatolarni oson ko‘rsata olishi uchun biznes xatolar bir xil formatda qaytarilsin:

{
  "detail": "Inson o‘qiy oladigan xabar",
  "code": "mashina_oqiy_oladigan_kod"
}
code	detail (misol)
event_closed	Tadbir yopilgan.
event_started	Tadbir allaqachon boshlangan.
already_registered	Siz bu tadbirga allaqachon yozilgansiz.
event_full	Bo‘sh joy qolmagan.
not_registered	Siz bu tadbirga yozilmagansiz.
capacity_too_low	Joylar soni hozirgi qatnashuvchilar sonidan kam bo‘lishi mumkin emas.
Field validation xatolari DRF'ning standart formatida qolishi mumkin:

{
  "end_at": ["Tugash vaqti boshlanish vaqtidan keyin bo‘lishi kerak."]
}
10.3. Validation qoidalari ro‘yxati
Foydalanuvchi:

email — unikal, to‘g‘ri formatda.
password — kamida 8 belgi, Django'ning validate_password orqali tekshiriladi.
password va password_confirm mos kelishi kerak.
phone_number — berilgan bo‘lsa, +998XXXXXXXXX formatida.
role — API orqali o‘zgartirib bo‘lmaydi (read_only).
Tadbir:

title — bo‘sh bo‘lmasligi kerak, maksimal 200 belgi.
start_at — yaratishda kelajakdagi vaqt bo‘lishi kerak.
end_at > start_at.
capacity — null yoki musbat butun son (>= 1).
Tahrirlashda capacity faol qatnashuvchilar sonidan kam bo‘lmasligi kerak.
status, created_by — oddiy PATCH orqali o‘zgartirilmaydi (read_only), yopish uchun alohida endpoint bor.

11. Ruxsatlar (permissions) jadvali
Amal	Mehmon (login qilmagan)	User	Admin
Ro‘yxatdan o‘tish / login	✅	—	—
Tadbirlar ro‘yxati va batafsil	✅	✅	✅
Tadbir yaratish / tahrirlash / o‘chirish	❌ 401	❌ 403	✅
Tadbirni yopish	❌ 401	❌ 403	✅
Qatnashuvchilar ro‘yxati	❌ 401	❌ 403	✅
Tadbirga yozilish / chiqish	❌ 401	✅	✅
O‘z ro‘yxatdan o‘tishlarini ko‘rish	❌ 401	✅ (faqat o‘ziniki)	✅ (faqat o‘ziniki)
Telegram bog‘lash	❌ 401	✅	✅
Tavsiya: apps/users/permissions.py faylida o‘z permission class'laringizni yozing:

class IsAdmin(BasePermission):
    """Faqat role='admin' bo‘lgan foydalanuvchilarga ruxsat beradi."""

class IsAdminOrReadOnly(BasePermission):
    """GET, HEAD, OPTIONS — hammaga; qolgan metodlar — faqat adminga."""