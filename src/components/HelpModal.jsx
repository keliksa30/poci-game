import { memo, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import Icon from './Icon.jsx'

export const HelpModal = memo(function HelpModal({ isOpen, onClose }) {
  const [activeTab, setActiveTab] = useState('basics')

  if (!isOpen) return null

  const tabs = [
    { id: 'basics', label: 'Dasar Main', icon: 'school' },
    { id: 'combos', label: 'Resep Kombo', icon: 'auto_awesome' },
    { id: 'specials', label: 'Kartu 0 & 8', icon: 'stars' },
    { id: 'modes', label: 'Mode & Stiker', icon: 'sports_esports' },
  ]

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 select-none"
      style={{
        paddingTop: 'max(env(safe-area-inset-top, 0px), 16px)',
        paddingBottom: 'max(env(safe-area-inset-bottom, 0px), 16px)'
      }}
    >
      <motion.div
        initial={{ scale: 0.9, y: 15 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.9, y: 15 }}
        transition={{ type: 'spring', damping: 25, stiffness: 300 }}
        className="bg-white w-full max-w-[420px] rounded-[32px] p-4 sm:p-5 flex flex-col shadow-2xl border-3 border-[#F3D8C7] max-h-[82vh] text-left"
        style={{
          boxShadow: '0 20px 40px -8px rgba(92, 74, 61, 0.25), inset 0 2px 4px rgba(255, 255, 255, 0.9)'
        }}
      >
        {/* HEADER */}
        <div className="flex justify-between items-center pb-2.5 border-b border-[#F6E6D8]">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-[#FFF1F2] border border-[#FECDD3] flex items-center justify-center text-[#E11D48]">
              <Icon name="menu_book" size={18} />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-black text-[#5C4A3D] leading-none" style={{ fontFamily: 'Nunito Sans' }}>
                Panduan Bermain POCI
              </h2>
              <span className="text-[10px] font-bold text-[#877274]">
                Aturan lengkap, hierarki kartu & resep kombo
              </span>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-[#FFF8F0] border border-[#F3D8C7] flex items-center justify-center text-[#877274] hover:bg-rose-50 active:scale-95 transition-all cursor-pointer"
          >
            <Icon name="close" size={18} />
          </button>
        </div>

        {/* TABS SELECTOR */}
        <div className="grid grid-cols-4 gap-1 p-1 bg-[#FFF7ED] rounded-2xl border border-[#F3D8C7] my-2.5">
          {tabs.map(tab => {
            const isActive = activeTab === tab.id
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`py-1.5 px-1 rounded-xl text-[10px] sm:text-[11px] font-black flex flex-col sm:flex-row items-center justify-center gap-1 transition-all cursor-pointer ${
                  isActive
                    ? 'bg-[#FF8FA3] text-white shadow-sm'
                    : 'text-[#877274] hover:text-[#5C4A3D]'
                }`}
              >
                <Icon name={tab.icon} size={13} />
                <span className="truncate">{tab.label}</span>
              </button>
            )
          })}
        </div>

        {/* TAB CONTENT (SCROLLABLE) */}
        <div className="flex-1 overflow-y-auto pr-1 space-y-2.5 text-xs text-[#5C4A3D]">
          {/* TAB 1: DASAR MAIN & TIER */}
          {activeTab === 'basics' && (
            <motion.div
              initial={{ opacity: 0, x: -6 }}
              animate={{ opacity: 1, x: 0 }}
              className="space-y-2.5"
            >
              {/* Cara Menang */}
              <div className="bg-[#F0FDF4] p-3 rounded-2xl border border-[#BBF7D0]">
                <div className="font-black text-[#166534] mb-1 flex items-center gap-1.5">
                  <Icon name="military_tech" size={16} className="text-[#16A34A]" />
                  <span>Tujuan & Cara Menang</span>
                </div>
                <p className="text-[11px] font-bold text-[#15803D] leading-relaxed">
                  • <b>Menang Cepat:</b> Habiskan seluruh kartu di tanganmu sebelum Bos menghabiskan kartunya!<br />
                  • <b>Menang Poin:</b> Jika waktu ronde habis, pemain dengan total skor tertinggi yang menang.
                </p>
              </div>

              {/* Hierarki 3 Tier */}
              <div className="bg-[#FFFDF8] p-3 rounded-2xl border border-[#F3D8C7] space-y-2">
                <div className="font-black text-[#5C4A3D] flex items-center gap-1.5">
                  <Icon name="layers" size={16} className="text-[#D97706]" />
                  <span>Hierarki 3 Tipe Kartu</span>
                </div>

                <div className="space-y-1.5 text-[11px] font-bold">
                  <div className="flex items-start gap-2 p-2 rounded-xl bg-[#FEFCE8] border border-[#FEF08A]">
                    <span className="text-sm">🧸</span>
                    <div>
                      <span className="font-black text-[#854D0E]">Toy (Tier Tinggi - Kuning):</span>
                      <p className="text-[#713F12]">Kartu terkuat. Hanya bisa ditimpa oleh sesama Toy dengan angka sama atau lebih tinggi.</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-2 p-2 rounded-xl bg-[#FFF1F2] border border-[#FECDD3]">
                    <span className="text-sm">🍙</span>
                    <div>
                      <span className="font-black text-[#9F1239]">Food (Tier Sedang - Pink):</span>
                      <p className="text-[#881337]">Bisa menimpa kartu Snack apa saja, tapi akan kalah jika dilawan kartu Toy.</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-2 p-2 rounded-xl bg-[#ECFEFF] border border-[#A5F3FC]">
                    <span className="text-sm">🍩</span>
                    <div>
                      <span className="font-black text-[#155E75]">Snack (Tier Dasar - Biru):</span>
                      <p className="text-[#083344]">Kartu santai. Paling mudah ditimpa oleh Food atau Toy.</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Aturan Main Kartu di Meja */}
              <div className="bg-[#FFF8F0] p-3 rounded-2xl border border-[#F3D8C7]">
                <div className="font-black text-[#9b4053] mb-1 flex items-center gap-1.5">
                  <Icon name="check_circle" size={15} className="text-[#FF8FA3]" />
                  <span>Aturan Menimpa Kartu Meja</span>
                </div>
                <p className="text-[11px] font-bold text-[#5C4A3D] leading-relaxed">
                  Untuk menimpa kartu tunggal di meja, kartumu harus memiliki <b>Tier yang sama/lebih tinggi</b> dan <b>Angka yang sama/lebih tinggi</b>.<br />
                  <i>Contoh:</i> Jika di meja ada <b>Snack 3</b>, kamu bisa melawannya dengan <b>Snack 3 ke atas</b>, <b>Food 3 ke atas</b>, atau <b>Toy 3 ke atas</b>!
                </p>
              </div>

              {/* Batas Kartu & Waktu */}
              <div className="bg-[#FFF8F0] p-3 rounded-2xl border border-[#F3D8C7] space-y-1 text-[11px] font-bold text-[#5C4A3D]">
                <p>• <b>Batas Tangan (Maks 5 Kartu):</b> Jika saat mengambil kartu dari tumpukan (Drawer) jumlah kartumu jadi 6, kamu wajib membuang 1 kartu ke tong sampah.</p>
                <p>• <b>Waktu Giliran (8 Detik):</b> Jangan melamun! Jika timer habis, skor berkurang 5 poin dan giliran otomatis dioper ke Bos.</p>
              </div>
            </motion.div>
          )}

          {/* TAB 2: RESEP KOMBO */}
          {activeTab === 'combos' && (
            <motion.div
              initial={{ opacity: 0, x: -6 }}
              animate={{ opacity: 1, x: 0 }}
              className="space-y-2"
            >
              <div className="bg-[#FFFDF8] p-2.5 rounded-2xl border border-[#F3D8C7] text-[11px] font-bold text-[#877274]">
                💡 <b>Tips:</b> Kamu bisa memilih lebih dari 1 kartu sekaligus di tanganmu untuk mengeluarkan kombo dengan pengganda poin fantastis!
              </div>

              {/* Kartu Sakti Penembus Meja */}
              <div className="bg-[#FEF3C7] p-2.5 rounded-2xl border border-[#FDE68A]">
                <div className="font-black text-[#92400E] flex items-center gap-1 text-[11px]">
                  <Icon name="bolt" size={15} className="text-[#D97706]" />
                  <span>KOMBO PENEMBUS MEJA (Bebas Tier & Angka):</span>
                </div>
                <p className="text-[10px] font-bold text-[#78350F] mt-0.5 leading-snug">
                  • <b>Deret Urut (Straight 3+ kartu, misal 2-3-4 atau 5-6-7-8)</b> dan <b>4+ Kartu Angka Sama</b> bisa langsung dimainkan untuk menimpa kartu apa pun di meja tanpa peduli tier meja!
                </p>
              </div>

              {/* Daftar Kombo */}
              <div className="space-y-1.5">
                <div className="p-2.5 rounded-2xl bg-gradient-to-r from-[#FFF1F2] to-[#FFF7ED] border border-[#FECDD3]">
                  <div className="flex justify-between items-center">
                    <span className="font-black text-[#E11D48] text-xs">⚡ DOPAMINE</span>
                    <span className="text-[9px] font-black bg-[#E11D48] text-white px-2 py-0.5 rounded-full">×5 POIN BERIKUTNYA</span>
                  </div>
                  <p className="text-[10px] font-bold text-[#881337] mt-0.5">
                    3 kartu angka sama dengan tipe lengkap: <b>Toy + Food + Snack</b>. Memberikan buff pengganda 5× lipat untuk giliran berikutnya!
                  </p>
                </div>

                <div className="p-2.5 rounded-2xl bg-[#F5F3FF] border border-[#DDD6FE]">
                  <div className="flex justify-between items-center">
                    <span className="font-black text-[#7C3AED] text-xs">🚀 FUNDRENALINE</span>
                    <span className="text-[9px] font-black bg-[#7C3AED] text-white px-2 py-0.5 rounded-full">×3 POIN</span>
                  </div>
                  <p className="text-[10px] font-bold text-[#5B21B6] mt-0.5">
                    3 atau lebih kartu dengan angka yang sama (Triple / Quad).
                  </p>
                </div>

                <div className="p-2.5 rounded-2xl bg-[#EFF6FF] border border-[#BFDBFE]">
                  <div className="flex justify-between items-center">
                    <span className="font-black text-[#2563EB] text-xs">🎭 FUNNYTRICKS</span>
                    <span className="text-[9px] font-black bg-[#2563EB] text-white px-2 py-0.5 rounded-full">×2 POIN</span>
                  </div>
                  <p className="text-[10px] font-bold text-[#1E40AF] mt-0.5">
                    Sepasang kartu (Pair / 2 kartu) dengan angka yang sama tapi berbeda tipe.
                  </p>
                </div>

                <div className="p-2.5 rounded-2xl bg-[#FEFCE8] border border-[#FEF08A]">
                  <div className="flex justify-between items-center">
                    <span className="font-black text-[#CA8A04] text-xs">🥇 GOLD MARBLES</span>
                    <span className="text-[9px] font-black bg-[#CA8A04] text-white px-2 py-0.5 rounded-full">×2 POIN</span>
                  </div>
                  <p className="text-[10px] font-bold text-[#854D0E] mt-0.5">
                    Deret berurutan (Straight min. 3 kartu) dengan tipe/warna yang sama persis (misal Toy 3-4-5).
                  </p>
                </div>

                <div className="p-2.5 rounded-2xl bg-[#F0FDF4] border border-[#BBF7D0]">
                  <div className="flex justify-between items-center">
                    <span className="font-black text-[#16A34A] text-xs">🔮 MARBLES & ✨ MAGNIFICENT</span>
                    <span className="text-[9px] font-black bg-[#16A34A] text-white px-2 py-0.5 rounded-full">BONUS & KEBAL</span>
                  </div>
                  <p className="text-[10px] font-bold text-[#166534] mt-0.5">
                    Deret berurutan (Straight) tipe campuran memberi bonus angka tertinggi dan kekebalan dari kartu Badluck selama 3 giliran.
                  </p>
                </div>
              </div>
            </motion.div>
          )}

          {/* TAB 3: KARTU SPESIAL 0 & 8 */}
          {activeTab === 'specials' && (
            <motion.div
              initial={{ opacity: 0, x: -6 }}
              animate={{ opacity: 1, x: 0 }}
              className="space-y-2.5"
            >
              {/* Kartu 8 (Lucky) */}
              <div className="bg-[#FFFBEB] p-3 rounded-2xl border border-[#FDE68A] space-y-1.5">
                <div className="font-black text-[#B45309] flex items-center gap-1.5">
                  <div className="w-6 h-6 rounded-full bg-[#FFD93D] flex items-center justify-center text-xs font-black text-[#5C4A3D]">8</div>
                  <span className="text-sm">Kartu 8 — Lucky Star ⭐</span>
                </div>
                <div className="text-[11px] font-bold text-[#92400E] space-y-1 leading-relaxed">
                  <p>• <b>Curi Nilai Meja:</b> Saat kartu 8 ditarik dari tumpukan (draw), kamu otomatis mendapat tambahan skor sebesar nilai kartu yang sedang ada di meja!</p>
                  <p>• 🏆 <b>MENANG INSTAN:</b> Jika kamu berhasil mengumpulkan <b>3 kartu angka 8</b> di tanganmu, kamu langsung dinyatakan <b>MENANG RONDE SEKETIKA</b>!</p>
                </div>
              </div>

              {/* Kartu 0 (Badluck) */}
              <div className="bg-[#FAF5FF] p-3 rounded-2xl border border-[#E9D5FF] space-y-1.5">
                <div className="font-black text-[#7E22CE] flex items-center gap-1.5">
                  <div className="w-6 h-6 rounded-full bg-[#7C3AED] flex items-center justify-center text-xs font-black text-white">0</div>
                  <span className="text-sm">Kartu 0 — Badluck 💀</span>
                </div>
                <div className="text-[11px] font-bold text-[#6B21A8] space-y-1 leading-relaxed">
                  <p>• <b>Reset Meja Bebas:</b> Kartu pengacau! Saat dimainkan, meja langsung kembali kosong sehingga kamu bebas memainkan kartu apa saja berikutnya.</p>
                  <p>• 💀 <b>BAHAYA KALAH INSTAN:</b> Berhati-hatilah! Jika semua sisa kartu di tanganmu berubah menjadi angka 0, kamu otomatis dinyatakan <b>KALAH RONDE</b>!</p>
                </div>
              </div>
            </motion.div>
          )}

          {/* TAB 4: MODE & STIKER */}
          {activeTab === 'modes' && (
            <motion.div
              initial={{ opacity: 0, x: -6 }}
              animate={{ opacity: 1, x: 0 }}
              className="space-y-2.5"
            >
              {/* Stair Explore */}
              <div className="bg-[#FFF1F2] p-3 rounded-2xl border border-[#FECDD3]">
                <div className="font-black text-[#E11D48] mb-1 flex items-center gap-1.5">
                  <Icon name="stairs" size={16} />
                  <span>Stair Explore (Mode Cerita Utama)</span>
                </div>
                <p className="text-[11px] font-bold text-[#9F1239] leading-relaxed">
                  • Berisi <b>9 Lantai Bos Hewan</b> (dari Sloaine sang Kukang sampai Bos Tersembunyi).<br />
                  • Setiap Bos memiliki <b>10 Stage berurutan</b> dengan tantangan unik (seperti <i>Sugar Rush</i>, <i>Jam Kilat</i>, <i>Kantong Sempit</i>).<br />
                  • ⚠️ <b>Risiko Kekalahan:</b> Jika kamu kalah di suatu stage, 1 stiker aktifmu bisa rusak/hilang! Menangkan Stage 10 untuk membuka Bos tersebut di Arcade Mode.
                </p>
              </div>

              {/* Arcade Mode */}
              <div className="bg-[#F5F3FF] p-3 rounded-2xl border border-[#DDD6FE]">
                <div className="font-black text-[#7C3AED] mb-1 flex items-center gap-1.5">
                  <Icon name="casino" size={16} />
                  <span>Arcade Mode (Target Score Chaser)</span>
                </div>
                <p className="text-[11px] font-bold text-[#6D28D9] leading-relaxed">
                  • <b>Aturan Bebas Main:</b> Di mode ini, kamu memegang <b>6 kartu di tangan</b> dengan <b>5 jatah jalan (Plays)</b> dan <b>4 jatah buang (Discards)</b>.<br />
                  • 🎯 <b>Bonus Menimpa Meja (×1.5):</b> Setiap kombo yang kamu mainkan selalu menghasilkan poin. Jika kartumu juga mengalahkan kartu meja, kamu mendapat <b>Bonus Poin +50%</b>!<br />
                  • Kumpulkan kombo terbaikmu untuk menembus Small Blind, Big Blind, hingga Boss Blind!
                </p>
              </div>

              {/* Toko Stiker */}
              <div className="bg-[#FFFDF8] p-3 rounded-2xl border border-[#F3D8C7]">
                <div className="font-black text-[#854D0E] mb-1 flex items-center gap-1.5">
                  <Icon name="storefront" size={16} className="text-[#D97706]" />
                  <span>Sinergi Stiker Pasif</span>
                </div>
                <p className="text-[11px] font-bold text-[#713F12] leading-relaxed">
                  Setiap menang, skormu dikonversi jadi <b>Koin</b> untuk membeli stiker di Toko (maksimal 5 slot). Stiker memberikan efek pasif luar biasa seperti bonus poin acak, peluang draw Toy/Lucky 8 lebih tinggi, hingga pengganda poin 2× otomatis!
                </p>
              </div>
            </motion.div>
          )}
        </div>

        {/* FOOTER BUTTON */}
        <div className="pt-2.5 mt-2 border-t border-[#F6E6D8]">
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.96 }}
            onClick={onClose}
            className="w-full py-3 rounded-2xl clay-btn-pink text-white font-black text-sm shadow-md cursor-pointer flex items-center justify-center gap-1.5"
          >
            <Icon name="check" size={18} className="text-white" />
            <span>SAYA SUDAH PAHAM!</span>
          </motion.button>
        </div>
      </motion.div>
    </motion.div>
  )
})

export default HelpModal
