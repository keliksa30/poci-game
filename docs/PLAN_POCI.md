# PLAN - POCI: Pouch of Cuteness (Game Kartu Lucu Adiktif)

> Web + PWA | Mobile Portrait First | Inspirasi Balatro tapi Cozy & Original

## 1. High Concept
Game kartu roguelike cozy. Pemain bikin kombo dari 8 kartu di tangan untuk kejar target skor yang naik tiap Ante. Kuncinya bukan Poker, tapi **Sticker system** yang bisa bikin combo BROKEN dan adiktif. Ilustrasi chibi hewan lucu, bukan kartu remi klasik.

**Pilar:**
- **Mudah dipahami:** Pair/Triple/Deret (30 detik ngerti)
- **Dalam untuk di-rusak:** 15+ sticker dengan sinergi
- **Cozy:** Warna pastel, SFX pop satisfying, tidak ada tekanan waktu
- **Replayable:** Random shop + boss kutukan tiap 3 ante

## 2. Core Loop
```
Draw 8 -> Pilih 2-5 Kartu -> Play (Score = Chip x Mult) 
-> Cek vs Blind Target -> Sisa Hands/Discards -> Shop (Beli Sticker) -> Next Ante (Boss tiap 3)
```
- **Per Run:** 8 Ante, Ante 8 = Boss Final
- **Resource:** Hands (4/run), Discards (4/run), Coins ($)
- **Lose:** Skor tidak capai target sebelum Hands habis
- **Win:** Kalahkan Ante 8

## 3. Detail Mekanik

### 3.1 Deck & Kartu
- **52 Kartu:** 3 Tipe (Snack/Mainan/Bintang) x 9 Angka (1-9) + variasi hewan chibi
  - Snack: Ayam, Donat, Onigiri (warna Peach #FFD6A5)
  - Mainan: Beruang, Robot, Balok (warna Mint #A8E6CF)
  - Bintang: Kelinci, Kucing, Bintang (warna Yellow #FFD93D)
- **Hand Size:** 8 (bisa di-buff sticker)
- **Scoring Table:**
  | Hand | Chip | Mult | Contoh |
  |------|------|------|--------|
  | Pair (2 sama) | 10 | x2 | 5-5 |
  | Two Pair | 20 | x2 | 3-3 + 7-7 |
  | Triple | 30 | x3 | 4-4-4 |
  | Deret 3 | 25 | x2 | 1-2-3 |
  | Deret 4 | 40 | x3 | 2-3-4-5 |
  | Full House Kecil (Pair+Triple = 5 kartu) | 60 | x4 | 2-2 + 6-6-6 |
- **Base Score:** Sum(Chip hand) x Mult hand + Sticker modifiers

### 3.2 Sticker System (Pengganti Joker Balatro) - 5 Slot
Kategori biar combo:
1.  **Scaling:** `Kucing Oren: +5 Mult permanen tiap Pair dimainkan` (makin lama makin broken)
2.  **Economy:** `Hamster Nabung: +1 Coin tiap Discard sisa` 
3.  **Transformer:** `Stiker Pelangi: Ubah 1 kartu Snack jadi Bintang tiap round`
4.  **Retrigger:** `Bebek Kembar: Mainkan ulang kartu angka terkecil 2x`
5.  **Conditional:** `Hantu Imut: Jika total skor genap, x2 Mult`

MVP 12 sticker dulu, nanti 25.

### 3.3 Ekonomi & Shop
- **Dapat Coin:** Sisa Hands (+$1/hand), Bunga ($1 per $5), Sticker ekonomi
- **Shop (muncul tiap menang Ante):** 3 Sticker (harga $3-$7), 1 Pack Kartu (+2 kartu pilihan), Reroll $2
- **Pack Kartu:** Pilih 1 dari 3 kartu baru untuk tebalkan deck

### 3.4 Boss Blind (Tiap Ante 3,6,8)
- `Kucing Ngantuk: Kartu ganjil tidak skor`
- `Kulkas Kosong: Harus ada kartu Snack di hand`
- `Bayi Bos: -1 Hand Size (7 saja)`
- `Tumpukan Mainan: Kartu Mainan x0.5 Chip`
- Preview boss sebelum mulai ante biar bisa strategi.

### 3.5 Balancing Target Score (Contoh Ante 1-8)
- 1: 300, 2: 450, 3: 600 (Boss), 4: 900, 5: 1200, 6: 1500 (Boss), 7: 2000, 8: 3000 (Final Boss x1.5)
- Scaling tested biar sticker scaling terasa.

## 4. Illustrasi Kartu Lucu - Art Direction
- **Style:** Chibi Flat, outline tebal 3px, warna solid pastel, mata besar, ekspresi over-ekspresif (senyum, kaget).
- **Teknik:** SVG inline untuk PWA ringan, fallback emoji dulu untuk MVP. Nanti bisa generate PNG AI 512x512.
- **UX Juice:** Kartu mental (spring), partikel bintang kuning saat score, layar getar near-miss.

## 5. UI/UX - Cozy Mobile

### Wireframe Portrait (375x812)
- **Header (56px):** Pill Ante | Progress Target | Coin
- **Score Area (80px):** `Chip x Mult = Total` (JetBrains Mono 36px), progress bar mint
- **Sticker Bar (Kiri 64px vertical):** 5 slot, drag sticker untuk lihat detail
- **Play Area (flex):** Kartu overlapping fan, selected naik
- **Footer (96px):** Hand 3/4 | Discard 2/4 | Buttons Play/Discard/Sort

### Interaksi
- Tap kartu = select/unselect (max 5), auto-evaluate hand name muncul ("Pair!", "Deret!")
- Drag & Drop + Auto-Sort by angka/tipe
- Long press sticker = tooltip
- Haptic vibration via `navigator.vibrate(20)` saat Play

## 6. Tech Stack - Web + PWA (Executable Langsung)

**Stack:** Vite 8 + React 19 + Tailwind v4 + Framer Motion + Zustand + vite-plugin-pwa

**Alasan:** Sama seperti `gasor` (sudah ada `vite-plugin-pwa` di `/home/ubuntu/gasor/vite.config.js:11`), jadi copy-paste manifest cepat, DOM lebih mudah di-style dari Stitch daripada Canvas.

**PWA Config (akan di `vite.config.js`):**
```js
VitePWA({
  registerType: 'autoUpdate',
  manifest: {
    name: 'POCI - Pouch of Cuteness',
    short_name: 'POCI',
    theme_color: '#FF8FA3',
    background_color: '#FFF7ED',
    display: 'standalone',
    orientation: 'portrait',
    icons: [{src:'/icons/icon-192.png', sizes:'192x192'}, {src:'/icons/icon-512.png', sizes:'512x512', purpose:'maskable'}]
  }
})
```

**Arsitektur Data:**
- `src/game/deck.js` - pure functions: `createDeck(), shuffle(), evaluateHand(cards) => {name, chip, mult}`
- `src/game/stickers.js` - array sticker + `applyStickers(score, stickers, context)`
- `src/game/store.js` - Zustand: `deck, hand, selected, played, coins, ante, stickers, target, handsLeft`
- `src/components/*` - Card.jsx, Hand.jsx, GameBoard.jsx, Shop.jsx

**Storage:** `localStorage` untuk `bestAnte, collection, settings`. Offline first via Workbox.

## 7. Roadmap MVP (Eksekusi Setelah MD Ini)

- **Fase 1 - Scaffold (30m):** `npm create vite@latest poci-game -- --template react` + install deps + copy PWA config + `npm run build` verify lighthouse
- **Fase 2 - Core Logic (60m):** `deck.js` + unit test scoring
- **Fase 3 - UI Playable (90m):** Render Hand + Play/Discard + Skor vs Target
- **Fase 4 - Sticker & Shop (60m):** 6 sticker + shop bottom sheet (dari Stitch export)
- **Fase 5 - Polish & Deploy (30m):** Icons, SFX pop, localStorage, deploy Vercel

## 8. Anti-Plagiarisme Balatro
- Bukan Poker, tapi Pair/Triple/Deret
- Bukan Joker, tapi Sticker (nempel di hewan)
- Bukan Chip/Mult biru-merah, tapi Peach/Mint/Yellow cozy
- Boss bukan nerf hand poker, tapi nerf tipe/angka

## 9. Referensi Stitch
- `DESIGN.md` di root adalah source of truth untuk `stitch_upload_design_md`
- Generate 3 screen di Stitch: GameBoard, Shop, Collection lalu export ke `src/components/`
