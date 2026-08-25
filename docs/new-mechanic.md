# POCI - Ide & Eksplorasi Mekanik Baru (New Mechanics Proposal)

Dokumen ini merangkum 5 konsep mekanik alternatif untuk **POCI (Pouch of Cuteness)** agar memiliki identitas unik, gameplay hook yang segar, dan tidak terasa seperti kloning langsung dari *Balatro*, sambil tetap mempertahankan format *card game roguelike* yang adiktif, kasual, dan berorientasi combo.

---

## 🔍 Analisis Masalah: Ketergantungan pada Formula Balatro

Saat ini, gameplay POCI memiliki 4 pilar yang identik dengan Balatro:
1. **Pola Kartu:** Menggunakan hirarki kombinasi Poker (*Pair, Two Pair, Deret/Straight, Full House, 4-5 Kembar*).
2. **Formula Skor:** Multiplikasi statis `Chip × Mult = Total Skor`.
3. **Objektif:** Memenuhi target angka buta (*Ante Blind Target Score* 300, 800, 1500, dst.).
4. **Item Pasif:** Sticker yang hanya berfungsi menambah flat Chip / flat Mult / X Mult.

---

## 💡 5 Konsep Mekanik Alternatif

### 🍱 1. Mekanik "Pouch / Bento Grid" (Spasial & Penempatan Sinergi)
> **Identitas Utama:** *Sesuai nama POCI (Pouch of Cuteness / Kantong Lucu).*

* **Konsep Inti:**
  * Pemain memiliki papan **Pouch Grid 3×3** (atau 4×3 kantong bento).
  * Di setiap giliran, kartu dari tangan ditempatkan ke dalam slot grid.
  * Skor & efek dipicu berdasarkan **relasi spasial (posisi & tetangga)**:
    * **Pola Garis (Line / Bingo):** 3 kartu sejenis vertikal/horizontal memicu bonus *Combo Line*.
    * **Efek Tetangga (Adjacency):** Kartu *Snack* di samping *Kucing* memberi poin gembira, kartu *Bintang* di tengah mem-buff 4 kartu di sekelilingnya (atas, bawah, kiri, kanan).
    * **Corner / Perimeter Synergies:** Kartu tertentu memberi bonus jika diletakkan di sudut atau tepi kantong.
* **Peran Sticker/Passive:**
  * *"Sticker Magnet":* Kartu Mainan menarik kartu di baris yang sama.
  * *"Sticker Selimut":* Kartu di sudut bawah mendapatkan x2 poin.
* **Kelebihan:** Sangat visual, memuaskan secara taktil, memiliki elemen *spatial inventory puzzle* yang adiktif ala *Backpack Hero* tapi dalam bentuk kartu.

---

### ⛓️ 2. Mekanik "Combo Chain / Flow Chaining" (Mirip Uno / Golf Solitaire Roguelike)
> **Identitas Utama:** *Gameplay cepat, ritmis, dan memicu dopamine dari kombo beruntun.*

* **Konsep Inti:**
  * Di tengah meja terdapat 1 kartu aktif (*Anchor / Meja*).
  * Pemain dapat memainkan kartu berturut-turut dari tangan ke meja selama memenuhi syarat rantai (*Chain Rule*):
    * **Aturan Angka:** Angka kartu bernilai **±1** dari kartu sebelumnya (contoh: `3 -> 4 -> 5 -> 4 -> 3`).
    * **Aturan Tipe:** Tipe kartu sama (*Snack -> Snack -> Snack*).
    * **Aturan Khusus / Wild:** Kartu angka `9` bisa melompat ke `1`, kartu Bintang adalah kartu *Wild*.
  * Setiap kartu yang berhasil disambung meningkatkan **Chain Multiplier**:
    * Chain 1: x1
    * Chain 2: x1.5
    * Chain 3: x2.2
    * Chain 5+: x4 + *Star Burst Effect!*
* **Peran Sticker/Passive:**
  * *"Sticker Pelangi":* Mengizinkan lompatan angka ganjil-genap.
  * *"Sticker Hamster Turbo":* Jika rantai mencapai 4 kartu, tarik 2 kartu gratis dari dek.
* **Kelebihan:** Tidak perlu menghafal formula poker; mudah dipahami pemain kasual dalam 5 detik tapi memiliki kedalaman taktik tinggi.

---

### 🍳 3. Mekanik "Recipe Crafting & Merge" (Sintesis & Fusi Kartu)
> **Identitas Utama:** *Fokus pada eksplorasi resep dan menciptakan item legendaris.*

* **Konsep Inti:**
  * Kartu tidak hanya dimainkan untuk skor, tetapi dapat **digabungkan (*merge/fuse*)** di tangan atau di meja masak:
    * `Snack 1 (Tepung)` + `Snack 1 (Gula)` = `Snack 2 (Donat Manis)`.
    * `Mainan (Kain)` + `Bintang (Sihir)` = `Boneka Hidup Bintang`.
  * Setiap ronde memiliki **Target Pesanan / Resep Legendaris** yang harus diselesaikan untuk melewati ronde.
* **Peran Sticker/Passive:**
  * *"Sticker Blender":* Menggabungkan 3 kartu sekaligus melipatgandakan efek fusi.
  * *"Sticker Kulkas":* Simpan 1 kartu hasil fusi untuk ronde berikutnya.
* **Kelebihan:** Sensasi *progression* terasa nyata karena kartu di dek benar-benar berevolusi menjadi wujud baru yang lebih lucu dan kuat.

---

### 🐰 4. Mekanik "Customer Mood / Tamagotchi Care" (Objektif Berubah Tiap Ronde)
> **Identitas Utama:** *Memberi 'jiwa' dan variasi tantangan pada setiap ronde.*

* **Konsep Inti:**
  * Menghilangkan target angka abstrak (skor 300, 800, dll.).
  * Setiap ronde adalah **Tamu Hewan Chibi** dengan preferensi unik dan meteran **Joy / Kebahagiaan (0 - 100%)**:
    * **Capybara Santai:** Senang dengan kartu bernilai genap; marah jika pemain melakukan *Discard*.
    * **Kucing Rewel:** Hanya mau makan *Snack* setelah diberi *Mainan*, alergi kartu bernilai 1-3.
    * **Kelinci Pesta:** Ingin kombo cepat 4 kartu sebelum timer/hand habis.
  * Menang ronde = Mengisi *Joy Meter* tamu sampai penuh sebelum kehabisan *Action Hand*.
* **Peran Sticker/Passive:**
  * *"Sticker Catnip":* Tamu bertipe Kucing langsung mulai dengan 25% Joy.
  * *"Sticker Balon":* Mengabaikan 1 pantangan tamu per ronde.
* **Kelebihan:** Mengubah game dari sekadar "kalkulator angka" menjadi interaksi lucu dengan karakter-karakter gemas.

---

### 🃏 5. Mekanik "Shedding / Cangkulan Roguelike" (Adaptasi Kartu Klasik)
> **Identitas Utama:** *Mengambil mekanik kartu lokal/klasik yang kompetitif dan diubah jadi roguelike solo/PvE.*

* **Konsep Inti:**
  * Tujuannya adalah **menghabiskan kartu di tangan (*Shedding*)** secepat mungkin.
  * Bermain giliran melawan 1-3 hewan AI chibi yang lucu.
  * Pemain harus mengeluarkan kartu yang lebih tinggi atau sewarna/setipe dengan kartu di meja. Jika tidak bisa, pemain terpaksa **"Mencangkul"** (mengambil kartu dari dek).
  * Menang jika tangan pemain habis terlebih dahulu.
* **Peran Sticker/Passive:**
  * *"Sticker Cangkul Emas":* Setiap kali mencangkul, kartu yang ditarik mendapat efek upgrade permanen.
  * *"Sticker Tukar Nasib":* Jika kartu di tangan tinggal 1, buang kartu tersebut secara otomatis.
* **Kelebihan:** Ritme bermain tegang tapi santai, sangat familiar bagi pemain Indonesia yang menyukai Cangkulan/Capsa/Uno.

---

## 🏆 Rekomendasi Kombinasi Ideal untuk POCI

Kombinasi yang paling pas untuk memaksimalkan tema **Pouch of Cuteness**:

$$\text{Pouch Grid (Mekanik 1)} + \text{Customer Mood (Mekanik 4)}$$

* **Loop Permainan:**
  1. Tamu hewan datang ke toko/pouch kita membawa *Wishlist* (contoh: "Tolong siapkan kantong isi 2 Snack dan 1 Mainan yang bersebelahan!").
  2. Pemain menata kartu di dalam **Pouch Grid 3×3** untuk memenuhi pesanan dan memicu reaksi kombo tetangga.
  3. Pemain mendapatkan koin, membeli sticker baru, dan merapikan dek untuk tamu-tamu berikutnya.

---

## 🛠️ Langkah Selanjutnya (Jika Hendak Diimplementasikan)
1. **Fase 1 (Design Decision):** Memilih 1 konsep mekanik utama dari daftar di atas.
2. **Fase 2 (Core Engine Refactor):** Menyesuaikan `src/game/deck.js` & scoring evaluation sesuai aturan baru.
3. **Fase 3 (UI / GameBoard Update):** Mengubah komponen meja permainan (misal: merender Grid 3x3 atau Meja Chain).
4. **Fase 4 (Sticker & Relic Rework):** Merancang ulang efek sticker agar bersinergi dengan mekanik baru.
