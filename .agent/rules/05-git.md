# Git qoidalari

- Har checkbox bajarilgach, shu checkbox uchun alohida commit qil.
- Commit xabari PLAN.md dagi checkbox formatida: `feat:`, `chore:`, `test:` va h.k. + o'zbekcha qisqa tavsif.
- Faqat shu vazifaga tegishli fayllarni qo'sh: `git add <aniq fayllar>`. `git add .` va `git add -A` ishlatma.
- Commit'dan oldin tekshir: `git status` da `.env`, `.venv/`, `db.sqlite3`, token yoki parol bor fayl bo'lmasin. Bo'lsa, commit qilma va menga ayt.
- Commit'dan oldin ruff va (2-kundan keyin) pytest o'tgan bo'lsin. O'tmasa, commit qilma.
- Faqat joriy feature branch'ga commit va push qil. `main` ga to'g'ridan-to'g'ri commit, merge yoki push qilma.
- Hech qachon `--force`, `reset --hard`, `branch -D`, `clean -f` ishlatma.
- Guruh tugagach `git push` qil. Push xato bersa, sababini ayt, qayta urinma.
- Oxirida qaysi commit'lar yaratilganini ro'yxat qil.