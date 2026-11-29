---
description: Oxirgi o'zgarishlarni tekshirish (kodni o'zgartirmaydi)
---
1. `git diff` ni o'qi.
2. Tekshir:
   - docs/api/schema.yml ga mos kelmaydigan so'rovlar (manzil, metod, maydon nomlari)
   - yuklanish (loading), xato va bo'sh holatlar ko'rsatilganmi
   - 401, 403, 404 va 400 xatolari to'g'ri qayta ishlanganmi
   - token yoki sirlar kodga, konsolga yoki repoga tushib qolmaganmi
   - backend manzili kodga qattiq yozilmaganmi (.env dan o'qilganmi)
   - API so'rovlari komponent ichida emas, src/api/ dami
   - .agent/rules ga zid joylar
   - ishlatilmaydigan kod va kutubxonalar
3. Har topilmani fayl nomi va qator bilan, muhimligi bo'yicha tartiblab yoz.
4. Kodni o'zgartirma. Faqat hisobot ber.