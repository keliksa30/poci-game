# 🎴 POCI - Pouch of Cuteness

> **Cozy Tier-Based Card Battle Roguelike**  
> *Animal Crossing × Balatro × Slay the Spire Cozy Vibes*

[![React 19](https://img.shields.io/badge/React-19-61DAFB?logo=react)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-8-646CFF?logo=vite)](https://vitejs.dev/)
[![PWA Ready](https://img.shields.io/badge/PWA-iOS%20%26%20Android-FF8FA3?logo=pwa)](https://web.dev/progressive-web-apps/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

---

## 🌟 Tentang Game

**POCI (Pouch of Cuteness)** adalah game *card battle roguelike* santai bertema chibi, pastel, dan makanan imut. Pemain menantang deretan bos hewan lucu berjenjang (**Stairs Bosses**) dengan taktik menyusun kartu, memicu kombo berlipat ganda, dan memanfaatkan sinergi stiker pasif untuk meraih skor tertinggi!

---

## 🎮 Fitur Utama & Mode Game

- 🏆 **Stair Mode (Story Roguelike):** Taklukkan 9 lantai bos hewan dengan kepribadian unik dan AI taktis (dari *Sloaine sang Kukang Santai* hingga *Endless Bosses*).
- 🕹️ **Arcade Mode:** Mode bebas adiktif untuk menguji skor kombo tanpa batas dengan waktu dinamis.
- 🎨 **Claymorphism Design System (Clay UI):** Tampilan visual tombol, kartu, HUD, dan playmat lembut bergaya 3D clay pastel.
- 🛍️ **Sticker Shelf & Shop:** Kumpulkan stiker pasif (seperti *Sugar Rush*, *Lucky Clover*, *Toy Specialist*) untuk memodifikasi mekanik kartu.
- 📱 **Full PWA & iOS Support:** Pengalaman bermain native di iPhone/iPad (Safari Home Screen) dan Android dengan dukungan offline & safe-area insets.
- 🎵 **Web Audio Sound Effects:** Efek suara procedural retro-cozy untuk draw, play card, kombo, koin, hingga paw slam!

---

## 🎴 Aturan Main (Core Mechanics)

### 1. Tiga Tipe Kartu & Urutan Tier
| Tipe | Tier | Ikon & Warna | Aturan Menimpa Meja |
| :--- | :---: | :---: | :--- |
| 🧸 **Toy** | **High** | Kuning Cerah (`#d7de04`) | Hanya bisa ditimpa oleh sesama **Toy** dengan angka $\ge$ meja. |
| 🍙 **Food** | **Mid** | Merah Muda (`#fe8f96`) | Bisa menimpa **Snack**, dan hanya bisa ditimpa oleh **Toy**. |
| 🍩 **Snack** | **Low** | Biru Pastel (`#5ed7f4`) | Kartu dasar, mudah ditimpa oleh **Food** atau **Toy**. |

### 2. Angka Spesial (0 & 8)
- 💀 **0 (Badluck):** Kartu pengacau! Mereset meja, memberi penalti, atau membakar kartu lawan.
- ⭐ **8 (Lucky):** Kartu hoki! Mengambil nilai poin meja seketika saat di-draw. Mengumpulkan 4 kartu angka 8 di tangan menghasilkan **Instant Win** 🏆!

### 3. Kombo Meja (Core Combo System)
| Nama Kombo | Syarat Kartu | Efek & Multiplier |
| :--- | :--- | :--- |
| ⚡ **Dopamine** | 3 angka sama (Toy + Food + Snack lengkap) | Poin giliran berikutnya dikalikan **×5**! |
| 🎭 **Funnytricks** | 2 angka sama beda tipe (Pair) | Poin dikalikan **×2** |
| 🚀 **Fundrenaline** | 3+ angka sama (Triple / Quad) | Poin dikalikan **×3** |
| 🥇 **Gold Marbles** | Straight (min. 3 berurutan) tipe sama | Poin dikalikan **×2** |
| 🔮 **Marbles** | Straight (min. 3 berurutan) beda tipe | Bonus nilai kartu tertinggi |
| ✨ **Magnificent** | Straight beda tipe | Kebal kartu Badluck (0) selama 3× draw |

---

## 🚀 Panduan Instalasi & Pengembangan Lokal

### Prasyarat
- **Node.js**: versi 18+ (direkomendasikan Node.js LTS)
- **npm** / **pnpm** / **yarn**

### Langkah Instalasi
```bash
# Clone repository
git clone https://github.com/USERNAME/poci-game.git
cd poci-game

# Install dependencies
npm install

# Jalankan server development
npm run dev
```
Akses di browser pada: `http://localhost:5173`

### Perintah Lainnya
```bash
# Build untuk production
npm run build

# Preview build production
npm run preview

# Linter kode
npm run lint
```

---

## 📱 Panduan Install PWA di iOS & Android

### 🍏 iOS (iPhone & iPad Safari)
1. Buka URL game di **Safari**.
2. Tap tombol **Share** (ikon kotak dengan panah ke atas di bagian bawah layar).
3. Gulir ke bawah dan pilih **"Add to Home Screen"** (Tambah ke Layar Utama).
4. Tap **"Add"**. Ikon **POCI** akan muncul di Home Screen dan berjalan *fullscreen* tanpa address bar!

### 🤖 Android (Google Chrome)
1. Buka URL game di **Chrome**.
2. Tap menu titik tiga di kanan atas atau popup banner **"Install POCI"**.
3. Pilih **"Install App"**.

---

## ☁️ Panduan Deploy ke Cloudflare Pages

### Metode 1: Melalui Git Integration (Otomatis & Direkomendasikan)
1. Push repository ini ke **GitHub**.
2. Buka [Cloudflare Dashboard](https://dash.cloudflare.com/) > **Workers & Pages** > **Create application** > **Pages** > **Connect to Git**.
3. Pilih repository `poci-game`.
4. Konfigurasi build setting:
   - **Framework preset**: `Vite`
   - **Build command**: `npm run build`
   - **Build output directory**: `dist`
5. Klik **Save and Deploy**. Setiap push baru ke branch `main` akan otomatis di-deploy!

### Metode 2: Direct Deploy via Wrangler CLI
```bash
# Login ke Cloudflare (jika belum)
npx wrangler login

# Deploy direktori dist ke Cloudflare Pages
npx wrangler pages deploy dist --project-name=poci-game
```

---

## 🛠️ Tech Stack

- **Framework**: [React 19](https://react.dev/) + [Vite 8](https://vitejs.dev/)
- **Animation**: [Framer Motion](https://www.framer.com/motion/)
- **State Management**: [Zustand](https://zustand.docs.pmnd.rs/)
- **Styling**: [Tailwind CSS](https://tailwindcss.com/) + Custom Claymorphism CSS
- **PWA**: [vite-plugin-pwa](https://vite-pwa-org.netlify.app/)
- **Audio**: Web Audio API Procedural Synthesizer

---

## 📄 Lisensi
Didistribusikan di bawah lisensi MIT. Lihat file `LICENSE` untuk detail lebih lanjut.
