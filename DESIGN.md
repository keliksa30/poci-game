# POCI - Pouch of Cuteness - Design System & UI Architecture
> Cozy Tier-Based Card Battle Roguelike. Web + PWA. Mobile Portrait First.

## Vision
Cozy, pastel, chibi. Feel: Animal Crossing x Pokemon TCG x Slay the Spire Cozy.
Emosi: hangat, gemas, taktis, adiktif. Bukan casino gelap.
Target: pemain casual, 2-3 menit per stair run, dopamine dari combo BROKEN & strategi tier.

## Color Palette
- Primary: #FF8FA3 (Peach Pink - tombol Play, CTA)
- Secondary: #FFD6A5 (Creamy Peach - card highlight, selected glow)
- Tertiary: #A8E6CF (Mint - success, score gain, player badges)
- Neutral Base: #FFF7ED (Warm Cream - background app)
- Neutral Surface: #FFFFFF (kartu, sheet, modals)
- Neutral Text: #5C4A3D (Cocoa Brown - headline & body)
- Neutral Muted: #9CA3AF (gray untuk disabled)
- Accent Amber: #FFD93D (Star Yellow - coin, timer warning, lucky star)
- Danger Red: #E11D48 (indikator critical timer & status)

## Typography
- Headline: Nunito Sans (rounded, friendly, 700-900) - Judul, Bos, Modal
- Body: Plus Jakarta Sans (500, 700) - Label, deskripsi sticker, dialog
- Mono: JetBrains Mono (700, 800) - Angka kartu, skor, koin, timer

## Tiers & Card Aesthetics
- 🧸 **Toy (High Tier):** Accent `#d7de04`, Icon `smart_toy`
- 🍙 **Food (Mid Tier):** Accent `#fe8f96`, Icon `restaurant`
- 🍩 **Snack (Low Tier):** Accent `#5ed7f4`, Icon `cookie`
- ⭐ **Lucky (Angka 8):** Amber gold badge with star icon. Saat di-draw langsung menambah poin sejumlah nilai kartu di meja!
- 💀 **Badluck (Angka 0):** Purple dark badge with disruptor icon. Reset meja bebas!
- 🔥 **Deret Urut 3, 4, 5+ (Straight):** Urutan 3, 4, atau 5+ angka (misal 1-2-3, 2-3-4-5) langsung mengalahkan kartu tier & angka berapapun di meja!
- 💥 **4+ Kartu Angka Sama:** 4 atau lebih kartu angka sama langsung mengalahkan kartu tier & angka berapapun di meja!
- ⚡ **3 Kartu Angka Sama:** Bisa mengalahkan angka berapapun di meja jika memiliki minimal 1 kartu Toy (Tier 3 tertinggi) atau kartu bertier lebih tinggi dari meja (Toy/Food > Snack).
- 🃏 **Syarat Meja Standar (Single/Pair):** Tier kartumu $\ge$ Meja & Angka kartumu $\ge$ Meja (misal Snack 3 bisa ditimpa oleh Snack 3, Food 3, atau Toy 3).
- 🛑 **Batas Kartu Tangan (Maks 5 Kartu):** Baik pemain maupun Bos hanya boleh memegang maksimal 5 kartu di tangan. Jika jumlah kartu mencapai 6 saat draw, pemain/bos harus membuang 1 kartu ke tempat sampah.
- ⏳ **Shot-Clock / Waktu Giliran (Anti-Stall):** Giliran pemain dibatasi 8 detik (jika 3 detik diam, muncul hitung mundur 5 detik). Jika waktu habis, skor dikurangi 5 poin dan giliran otomatis dioper ke Bos!

## Components
1. **Header Nav:** Stair level, Coin counter, Shop trigger, Panduan help button.
2. **Boss Avatar & Speech Box:** Chibi SVG mascot dengan bubble dialog dinamis.
3. **Sticker Shelf:** 5 slot sticker build pasif.
4. **Table Arena:**
   - Real-time Countdown Timer Bar.
   - Table Reference Card (Acuan Meja) dengan penjelasan aturan tier.
   - Drawer Pile dengan counter sisa kartu (30 kartu deck).
5. **Player Tray:**
   - Hand cards dengan multi-select animasi naik.
   - Live Combo Inspector (menampilkan nama kombo, validasi aturan meja, dan estimasi poin).
   - Tombol Keluarkan Kartu & Ambil Kartu.
6. **Popups & Modals:**
   - Cinematic Combo SVG Banner pop-up.
   - Victory Modal dengan konversi Poin ke Koin.
   - Defeat / Instant Loss & Instant Win Modals.
   - Sticker Shop Modal & Help Modal.
