# POCI Feature Roadmap

## Prioritas Tinggi (Core Loop Enhancement)

### 1. Combo Streak System
- Setiap play yang dapet hand rank >= Pair = streak +1
- Streak 3+ = bonus mult (+0.5 per streak level)
- Streak reset kalau main High Card atau energy habis
- UI: streak counter di score panel, fire icon kalau streak aktif
- Bikin game lebih thrilling — player mikir "jangan sampai streak putus"

### 2. Relics / Passive Items
- Item permanen selama 1 run (beda dari sticker yang per-Play)
- Dapat dari: beat boss tertentu, achievement, atau beli di shop ($8-12)
- Contoh:
  - **Lucky Coin** — +1 coin tiap kali hand rank Pair+
  - **Shield Charm** — 1x immune dari gagal ante
  - **Double Down** — x1.1 mult kalau main tepat 5 kartu
  - **Curse Immunity** — kartu curse gak penalty kalau dimainkan
- Max 3 relics per run, bikin decision-making lebih deep

### 3. Card Rarity System
- Setiap draw, 20% chance kartu jadi **Rare** (border ungu + glow)
- Rare cards: +3 chip flat per kartu itu
- 5% chance kartu jadi **Legendary** (border emas + sparkle)
- Legendary cards: +5 chip + +0.5 mult
- Bikin setiap draw ada excitement — "adakah legendary di hand ini?"

---

## Prioritas Menengah (Content & Depth)

### 4. Achievement System
- Unlock conditions + reward stickers/effects baru
- Contoh:
  - "Full House Pertama" — unlock Sticker baru
  - "Clear Ante 8 tanpa gagal" — unlock card back design
  - "Main 10x High Card" — unlock meme sticker
  - "100 Pair dalam 1 run" — unlock cat sticker variant
- Achievement persist di localStorage, bikin replay value naik

### 5. Mini Events (Random Events per Ante)
- Tiap awal ante, 30% chance muncul event acak:
  - **Mystery Box** — pilih 1 dari 3 sticker gratis (tapi 1 slot terkunci sementara)
  - **Curse Trade** — semua curse dihapus, tapi -2 energy untuk ante ini
  - **Lucky Draw** — draw 2 kartu bonus, tapi semuanya cursed
  - **Shop Discount** — semua item di shop -50%, tapi cuma 1 item
  - **Energy Surge** — +4 energy untuk ante ini, tapi hands berikutnya cost +1
- Bikin game unpredictable dan seru

### 6. Sticker Synergy / Combo
- Kalau punya 2+ sticker dari category sama = bonus
  - 2x Scaling stickers → bonus +1 mult permanen
  - 2x Conditional stickers → semua conditional efek +50%
  - 2x Economy stickers → +1 interest di akhir ante
- Bikin player mikir soal sticker composition, bukan cuma beli random

---

## Prioritas Rendah (Nice to Have)

### 7. Daily Challenge Mode
- 1 seed acak per hari, semua player dapet run yang sama
- Leaderboard global (score tertinggi)
- Bonus reward kalau clear daily challenge
- Bikin competitive element tanpa perlu real-time multiplayer

### 8. Card Enchanting
- Di shop, bisa combine 2 sticker untuk buat sticker baru
- Contoh: Kucing Oren + Bintang = sticker baru "Bintang Kucing" (+1 mult + +5 chip)
- Bikin theorycrafting dan replay value

### 9. Visual Polish: Card Animations
- Card flip animation waktu draw
- Particle effect waktu play hand bagus
- Screen shake lebih dramatis waktu gagal
- Confetti waktu clear ante
- Bikin game lebih juicy dan satisfying

### 10. Sound Design Upgrade
- Sound effects berbeda per hand rank (Pair sound vs Full House sound)
- Music layers yang dinamis (lebih intense di ante tinggi)
- Sticker activation sound
- Coin collect sound

---

## Ide Eksperimental

### 11. Multiplayer (Turn-Based)
- Kirim "challenge run" ke teman
- Turn-based: giliran milih hand, skor dikumpulin
- Siapa duluan capai target menang
- Pakai WebSocket atau Firebase realtime

### 12. Modding Support
- Bisa tambah custom stickers via JSON
- Bisa bikin custom bosses
- Share mod ke komunitas
- Bikin game punya longevity jangka panjang

### 13. New Game+
- Setelah clear Ante 8, bisa mulai lagi dengan harder difficulty
- Semua target x1.5, curse lebih sering, boss efek lebih keras
- Tapi unlocks tetap persist
- Bikin hardcore mode untuk veteran players
