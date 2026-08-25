# POCI (Pouch of Cuteness) - Tier Card Battle & Stair Boss Roguelike

> **Game Design Document (GDD) & Spesifikasi Mekanik Baru**  
> *Transformasi Menjadi Tier-Based Turn Card Battle Roguelike dengan Core Combo, 0 Badluck & 8 Lucky, Sticker Build, dan Boss Stairs.*

---

## 🎴 1. Visi & Konsep Utama

POCI adalah cozy card battle roguelike bertema hewan chibi dan makanan lucu. Pemain berhadapan dengan bos hewan berjenjang (**Stairs**) dengan tujuan mengumpulkan poin setinggi-tingginya, mengosongkan kartu di tangan, dan mengalahkan bos sebelum waktu habis.

### Tiga Tipe Kartu & Urutan Tier:
- 🧸 **Toy (High Tier):** Kartu terkuat. Hanya bisa ditimpa oleh kartu Toy dengan angka lebih tinggi.
- 🍙 **Food (Mid Tier):** Kartu penengah. Bisa menimpa Snack, dan hanya bisa ditimpa oleh Toy.
- 🍩 **Snack (Low Tier):** Kartu dasar. Paling mudah ditimpa oleh Food atau Toy dengan angka lebih tinggi.

### Angka Kartu (0 – 9):
- **Total Deck:** 30 kartu eksak (3 tipe $\times$ 10 angka dari 0 sampai 9).
- **Angka 0 (Badluck 💀):** Kartu pengacau kombo lawan, penalti poin, dan efek *burn*.
- **Angka 8 (Lucky ⭐):** Kartu keberuntungan untuk skip giliran, tukar kartu lawan, dan instan win.

---

## 🕹️ 2. Core Loop & Aturan Meja (Table Reference)

1. **Awal Permainan:**
   - Pemain dan Bos masing-masing mendapat **3 kartu**.
   - **1 kartu** ditaruh terbuka di meja sebagai kartu acuan (**Table Card**).
   - **23 kartu** tersisa masuk ke **Drawer** (Draw Pile).
2. **Aturan Menimpa Kartu Meja:**
   - Meja = **Snack (Low):** Boleh dilawan dengan **Food (Mid)** atau **Toy (High)** dengan angka lebih tinggi.
   - Meja = **Food (Mid):** Hanya boleh dilawan dengan **Toy (High)** dengan angka lebih tinggi.
   - Meja = **Toy (High):** Hanya boleh dilawan dengan sesama **Toy (High)** dengan angka lebih tinggi.
3. **Drawer & Sisa Kartu:**
   - Jika tidak memiliki kartu yang memenuhi syarat meja, pemain/bos wajib mengambil 1 kartu dari Drawer.
   - Jika Drawer habis, permainan dilanjutkan dengan sisa kartu di tangan.
4. **Kondisi Menang / Kalah Ronde:**
   - **Menang Cepat:** Pemain yang kartunya habis duluan menang!
   - **Menang Waktu:** Saat timer habis, pemain dengan poin terbesar menang!
   - **🏆 Instant Win:** Memiliki 4 kartu angka 8 di tangan langsung menang!
   - **💀 Instant Defeat:** Jika sisa kartu di tangan adalah angka 0 semua, pemain otomatis kalah!
5. **Ekonomi Koin:**
   - Konversi Poin ke Koin: $\text{Coin} = \lfloor\text{Poin} / 10\rfloor$ (cth: 100 poin $\rightarrow$ 10 koin).

---

## ⚡ 3. Sistem Core Kombo

| Nama Kombo | Syarat Kartu | Efek & Pengganda Poin |
| :--- | :--- | :--- |
| ⚡ **Dopamine** | 3 kartu angka sama dengan 3 tipe lengkap (**Toy + Food + Snack**) | **Buff giliran depan:** Poin digandakan **×5**! |
| 🎭 **Funnytricks** | 2 kartu angka sama dengan tipe berbeda (Pair) | Poin digandakan **×2** |
| 🚀 **Fundrenaline** | 3+ kartu angka sama (Triple / Quad) | Poin digandakan **×3** |
| 🥇 **Gold Marbles** | Straight (min. 3 kartu berurutan) dengan **tipe yang sama** | Poin digandakan **×2** |
| 🔮 **Marbles** | Straight (min. 3 kartu berurutan) dengan tipe berbeda | Poin dasar + **Bonus nilai kartu tertinggi** (cth: 4-5-6 $\rightarrow$ +6 bonus) |
| ✨ **Magnificent** | Straight (min. 3 kartu berurutan) dengan tipe berbeda | **Buff:** Kebal kartu Badluck (0) selama 3× draw berikutnya |

---

## 💀 4. Mekanik Khusus: 0 (Badluck) & 8 (Lucky)

### ⭐ Kartu 8 (Lucky):
- **Lucky Straight (ada angka 8 di deret, cth: 6-7-8 atau 7-8-9):** Berhak menukar 1 kartu lawan secara tertutup (dijamin aman dari kartu 0).
- **2× Kartu 8:** Giliran lawan di-skip 1×.
- **3× Kartu 8:** Lawan dipaksa ambil 2 kartu dari Drawer + giliran diskip!
- **4× Kartu 8 di tangan:** 🏆 **INSTANT WIN!**

### 💀 Kartu 0 (Badluck):
- **1× Kartu 0 (Disruptor):** Menghancurkan buff aktif/kombo lawan (cth: membatalkan buff Dopamine lawan).
- **2+ Kartu 0:** Lawan kehilangan poin sebesar `(Jumlah Kartu 0) × 10` (2 kartu = -20 poin, 3 kartu = -30 poin), dan kartu meja dianggap **"Burned" (Hangus)**.
- **Sisa kartu di tangan hanya angka 0 semua:** 💀 **INSTANT DEFEAT!**

---

## 🏷️ 5. Katalog Build Sticker (Shop)

| ID | Nama Stiker | Harga | Efek Pasif |
| :--- | :--- | :---: | :--- |
| `bento` | **Bento Master** | 100 Coin | 20% kesempatan mendapat bonus +5 s.d. +20 poin acak setiap bermain kartu. |
| `dietchaos` | **Dietchaos** | 200 Coin | 30% kesempatan lawan mendapatkan kartu Badluck (0) saat draw. |
| `sweettooth` | **Sweettooth** | 400 Coin | 10% kesempatan kamu mendapatkan kartu Lucky (8) saat draw. |
| `infinite` | **Infinite** | 800 Coin | 20% kesempatan poin yang didapat digandakan 2×! |
| `toybox` | **Toybox** | 600 Coin | 30% kesempatan kartu yang diambil dari drawer adalah kartu Toy (High Tier). |

---

## 🐾 6. Daftar Bos Stairs (9 Stairs + Endless)

| Stair | Karakter Bos | Hewan & Gelar | Timer Ronde |
| :---: | :--- | :--- | :---: |
| **1** | **Sloaine** (`sloaine.svg`) | Kukang Santai | **60s** |
| **2** | **Mico** (`mico.svg`) | Rakun Rakus | **55s** |
| **3** | **Prince Paw** (`prince_paw.svg`) | Kucing Rewel | **50s** |
| **4** | **Foxance** (`foxance.svg`) | Rubah Hoki | **45s** |
| **5** | **Gummy** (`gummy.svg`) | Koki Beruang | **45s** |
| **6** | **Ralphen** (`ralphen.svg`) | Gagak Jahil | **40s** |
| **7** | **Shibarashi** (`shibarashi.svg`) | Shiba Turbo | **35s** |
| **8** | **Owly** (`owly.svg`) | Burung Hantu Bijak | **35s** |
| **9** | **Capyrez** (`capyrez.svg`) | Sang Raja Capybara (Final Boss) | **30s** |
| **10+**| **Teamons** (`teamons.svg`) | Sang Penjaga Abadi (Endless) | **25s** |

---

## 🧗 7. Sistem 10 Stages per Bos & Modifiers Unik

Setiap bos menara (Stair 1 s.d. 9 + Endless) memiliki **10 Stage berjenjang** dengan tantangan/modifier dinamis:

1. **Stage 1 (Pemanasan Kebun):** Ronde normal tanpa modifier khusus.
2. **Stage 2 (Sugar Rush 🍩):** Semua kartu tipe Snack (Low Tier) menghasilkan Poin Dasar 2× lipat!
3. **Stage 3 (Kantong Sempit 🎒):** Batas kartu di tangan hanya 4 kartu (wajib buang jika 5).
4. **Stage 4 (Badluck Storm 💀):** Kartu 0 Badluck memberi penalti -15 poin per kartu!
5. **Stage 5 (Benteng Mainan 🧸 - Mini Boss):** Bos memulai dengan 1 kartu Toy ekstra di tangan.
6. **Stage 6 (Jam Kilat ⚡):** Ronde kilat berdurasi hanya 22 detik!
7. **Stage 7 (Langit Gelap 🌌):** Kartu Lucky 8 kehilangan efek skip giliran (hanya poin).
8. **Stage 8 (Demam Deret 🥇):** Deret urut (Straight 3+) mendapat tambahan Multiplier +2×!
9. **Stage 9 (Benturan Cermin 🪞):** Bermain kartu Toy memaksa kartu meja berubah menjadi Toy.
10. **Stage 10 (Pertarungan Puncak 👑):** Waktu 25s, Bos agresif, Hadiah +50% Koin & **Membuka Mode Arcade untuk Bos tersebut!**

### ⚠️ High Stakes Roguelike Penalty:
Jika pemain kalah di suatu stage (waktu habis / bos habis kartu duluan / kutukan 0), **1 STIKER AKTIF PEMAIN AKAN RUSAK/HILANG (Pecah Jadi Debu Bintang)**!

---

## 🎰 8. Mode Arcade (Balatro Style Target Score Chaser)

- **Cara Membuka:** Berhasil mengalahkan Stage 10 dari suatu Stair Boss.
- **Mekanik:** Pemain mengejar Target Poin (Small Blind, Big Blind, Boss Blind, Cosmic Blinds) dengan batasan jumlah Main Kartu (Plays) dan Buang Kartu (Discards).
- **High Scores:** Skor tertinggi dicatat dan disimpan per masing-masing bos.

---

## 🐾 9. Squishy Paw Slam & Pastel Shockwave Juicing

- Animasi tepukan cakar chibi empuk (*Chibi Paw*) dengan gelombang kejut pastel (*pastel shockwave rings*).
- Penghitungan skor bertahap (*Tally breakdown*): Poin Dasar $\rightarrow$ Multiplier $\rightarrow$ Bonus Modifier & Stiker $\rightarrow$ Grand Total Slam dengan partikel bintang!
