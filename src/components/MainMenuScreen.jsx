import { memo, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import Icon from './Icon.jsx'
import BossAvatar from './BossAvatar.jsx'
import { getBoss } from '../game/boss.js'

export const MainMenuScreen = memo(function MainMenuScreen({
  bestStair = 1,
  coins = 52,
  stair = 1,
  stage = 1,
  ownedStickers = [],
  unlockedArcadeBosses = ['sloaine'],
  onStartStairExplore = () => {},
  onStartArcade = () => {},
  onOpenHelp = () => {},
  onOpenShop = () => {},
  onResetProgress = () => {}
}) {
  const currentBoss = getBoss(stair)
  const isResuming = stair > 1 || stage > 1
  const [showResetConfirm, setShowResetConfirm] = useState(false)

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 0.97 }}
      transition={{ duration: 0.25 }}
      className="fixed inset-0 z-30 bg-[#FFF7ED] flex flex-col items-center justify-between px-4 max-w-[440px] mx-auto overflow-y-auto"
      style={{
        paddingTop: 'max(env(safe-area-inset-top, 0px), 16px)',
        paddingBottom: 'max(env(safe-area-inset-bottom, 0px), 16px)',
        backgroundImage: 'radial-gradient(circle at center, rgba(155,64,83,0.06) 1.2px, transparent 1.2px)',
        backgroundSize: '22px 22px'
      }}
    >
      {/* 1. TOP BAR: Status & Player Inventory */}
      <div className="w-full flex items-center justify-between pt-1 px-1 gap-2">
        {/* Best Record */}
        <div className="flex items-center gap-1.5 bg-[#FFF2DE] border border-[#F3D8C7] px-3 py-1.5 rounded-full shadow-sm">
          <Icon name="stairs" size={16} className="text-[#854d0e]" />
          <span className="text-[11px] font-black text-[#5C4A3D]">
            Rekor: Stair {bestStair}
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          {/* Shop Shortcut Button */}
          <button
            onClick={onOpenShop}
            title="Buka Toko Stiker"
            className="flex items-center gap-1 bg-[#FFFDF8] border border-[#F3D8C7] px-2.5 py-1.5 rounded-full shadow-sm active:scale-95 transition-all text-[#5C4A3D]"
          >
            <Icon name="storefront" size={15} className="text-[#FF8FA3]" />
            <span className="text-[11px] font-extrabold">
              {ownedStickers.filter(Boolean).length}/5
            </span>
          </button>

          {/* Coin Counter */}
          <div className="flex items-center gap-1.5 bg-[#FFF9C4] border border-[#FDE68A] px-3 py-1.5 rounded-full shadow-sm">
            <Icon name="monetization_on" size={16} className="text-[#D97706]" />
            <span className="text-[11px] font-black text-[#854D0E]" style={{ fontFamily: 'JetBrains Mono' }}>
              {coins}
            </span>
          </div>
        </div>
      </div>

      {/* 2. CENTER HERO: Animated Mascot & Logo */}
      <div className="flex flex-col items-center text-center my-auto py-2 px-1 w-full max-w-[390px]">
        {/* Mascot Avatar with Cute Floating Badges */}
        <motion.div
          animate={{
            y: [-5, 5, -5],
            rotate: [-1.5, 1.5, -1.5]
          }}
          transition={{
            duration: 4,
            repeat: Infinity,
            ease: 'easeInOut'
          }}
          className="relative mb-2"
        >
          <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-full clay-avatar-circle p-2.5 shadow-xl border-4 border-white flex items-center justify-center relative bg-gradient-to-b from-white to-[#FFF2E5]">
            <BossAvatar id={currentBoss.id || 'sloaine'} className="w-full h-full object-contain" />
          </div>

          {/* Floating cute stars */}
          <motion.div
            animate={{ rotate: [0, 15, -15, 0] }}
            transition={{ duration: 3.2, repeat: Infinity }}
            className="absolute -top-1 -right-1 w-7 h-7 rounded-full bg-[#FFD93D] border-2 border-white shadow-md flex items-center justify-center"
          >
            <Icon name="star" size={16} className="text-[#854D0E]" />
          </motion.div>

          <motion.div
            animate={{ rotate: [0, -15, 15, 0] }}
            transition={{ duration: 3.8, repeat: Infinity }}
            className="absolute -bottom-1 -left-1 w-7 h-7 rounded-full bg-[#A8E6CF] border-2 border-white shadow-md flex items-center justify-center"
          >
            <Icon name="auto_awesome" size={15} className="text-[#065F46]" />
          </motion.div>
        </motion.div>

        {/* Game Title */}
        <h1
          className="text-4xl sm:text-5xl font-black text-[#5C4A3D] tracking-tight leading-none mb-0.5"
          style={{ fontFamily: 'Nunito Sans, sans-serif' }}
        >
          POCI
        </h1>
        <p className="text-[11px] font-black text-[#9b4053] tracking-wider uppercase mb-2">
          Pouch of Cuteness • Card Battle Roguelike
        </p>

        {/* Current Saved Progress Badge */}
        {isResuming ? (
          <div className="w-full bg-[#FFF4EB] border border-[#F3D8C7] rounded-2xl px-3 py-1.5 mb-3 flex items-center justify-between shadow-sm">
            <div className="flex items-center gap-2 text-left min-w-0">
              <div className="w-6 h-6 rounded-full bg-[#FF8FA3] text-white flex items-center justify-center shrink-0">
                <Icon name="bookmark" size={14} className="text-white" />
              </div>
              <div className="min-w-0">
                <div className="text-[11px] font-black text-[#5C4A3D] truncate">
                  Progres: Stair {stair} • Stage {stage}/10
                </div>
                <div className="text-[9px] font-bold text-[#877274] truncate">
                  Lawan: {currentBoss.name} ({currentBoss.title})
                </div>
              </div>
            </div>
            <span className="text-[9px] font-black bg-[#10B981] text-white px-2 py-0.5 rounded-full shrink-0 ml-1">
              Tersimpan
            </span>
          </div>
        ) : (
          <div className="bg-[#FFFDF8] border border-[#F3D8C7] rounded-full px-3 py-1 mb-3 text-[10px] font-bold text-[#877274] shadow-sm flex items-center gap-1.5">
            <Icon name="auto_awesome" size={13} className="text-[#D97706]" />
            <span>Siap memulai petualangan 9 Stair & 90 Stage</span>
          </div>
        )}

        {/* 3. MAIN MENU BUTTONS */}
        <div className="w-full flex flex-col gap-2.5">
          {/* A. STAIR EXPLORE (MODE JELAJAH TANGGA) */}
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.96 }}
            onClick={onStartStairExplore}
            className="w-full text-left p-3.5 rounded-[24px] clay-btn-pink text-white flex items-center justify-between shadow-[0_8px_24px_rgba(255,143,163,0.5)] cursor-pointer group relative overflow-hidden"
          >
            <div className="flex items-center gap-3 min-w-0 z-10">
              <div className="w-12 h-12 rounded-2xl bg-white/25 border border-white/40 flex items-center justify-center shrink-0 shadow-inner">
                <Icon name="stairs" size={26} className="text-white" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="text-base sm:text-lg font-black tracking-tight leading-none" style={{ fontFamily: 'Nunito Sans' }}>
                    STAIR EXPLORE
                  </span>
                  <span className="text-[9px] font-black bg-white text-[#9b4053] px-1.5 py-0.2 rounded-full shadow-sm">
                    UTAMA
                  </span>
                </div>
                <div className="text-[11px] font-bold text-white/95 truncate mt-0.5">
                  {isResuming
                    ? `Lanjut Stair ${stair} • Stage ${stage}/10 (${currentBoss.name})`
                    : 'Mulai Petualangan 9 Bos & 10 Stage'}
                </div>
              </div>
            </div>

            <div className="w-9 h-9 rounded-full bg-white/30 flex items-center justify-center shrink-0 ml-2 z-10 group-hover:translate-x-1 transition-transform">
              <Icon name="play_arrow" size={22} className="text-white" />
            </div>
          </motion.button>

          {/* B. ARCADE MODE (MODE ARCADE) */}
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.96 }}
            onClick={onStartArcade}
            className="w-full text-left p-3.5 rounded-[24px] bg-gradient-to-r from-[#8B5CF6] to-[#7C3AED] text-white flex items-center justify-between shadow-[0_8px_20px_rgba(139,92,246,0.35)] border-2 border-[#A78BFA] cursor-pointer group relative overflow-hidden"
          >
            <div className="flex items-center gap-3 min-w-0 z-10">
              <div className="w-12 h-12 rounded-2xl bg-white/20 border border-white/30 flex items-center justify-center shrink-0 shadow-inner">
                <Icon name="casino" size={26} className="text-white" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="text-base sm:text-lg font-black tracking-tight leading-none" style={{ fontFamily: 'Nunito Sans' }}>
                    ARCADE MODE
                  </span>
                  <span className="text-[9px] font-black bg-[#FFD93D] text-[#5C4A3D] px-1.5 py-0.2 rounded-full shadow-sm">
                    TARGET
                  </span>
                </div>
                <div className="text-[11px] font-bold text-white/90 truncate mt-0.5">
                  Target Score Chaser • {unlockedArcadeBosses.length} Bos Terbuka
                </div>
              </div>
            </div>

            <div className="w-9 h-9 rounded-full bg-white/25 flex items-center justify-center shrink-0 ml-2 z-10 group-hover:translate-x-1 transition-transform">
              <Icon name="arrow_forward" size={20} className="text-white" />
            </div>
          </motion.button>

          {/* C. PANDUAN & ATURAN BERMAIN */}
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.96 }}
            onClick={onOpenHelp}
            className="w-full text-left p-3 rounded-[22px] bg-white border-2 border-[#F3D8C7] text-[#5C4A3D] flex items-center justify-between shadow-sm cursor-pointer hover:bg-[#FFFDF8]"
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded-xl bg-[#FFF1F2] border border-[#FECDD3] flex items-center justify-center shrink-0 shadow-inner">
                <Icon name="menu_book" size={20} className="text-[#E11D48]" />
              </div>
              <div className="min-w-0">
                <div className="text-xs sm:text-sm font-black text-[#5C4A3D]">
                  Panduan & Aturan Main
                </div>
                <div className="text-[10px] font-bold text-[#877274] truncate">
                  Hierarki Tier Kartu, Kombo & Sinergi Stiker
                </div>
              </div>
            </div>

            <div className="w-8 h-8 rounded-full bg-[#FFF8F0] flex items-center justify-center shrink-0 text-[#877274]">
              <Icon name="chevron_right" size={20} />
            </div>
          </motion.button>
        </div>
      </div>

      {/* 4. FOOTER: Toko Shortcut & Reset Option */}
      <div className="w-full max-w-[390px] flex flex-col items-center gap-2 pt-1 pb-1">
        <div className="w-full flex gap-2">
          <button
            onClick={onOpenShop}
            className="flex-1 py-2.5 rounded-2xl bg-[#FFFDF8] border border-[#F3D8C7] text-[#795b34] font-black text-xs flex items-center justify-center gap-1.5 shadow-sm active:scale-95 transition-all hover:bg-[#FFF9EE]"
          >
            <Icon name="storefront" size={16} className="text-[#D97706]" />
            <span>Toko Stiker (${coins} Koin)</span>
          </button>
        </div>

        {/* Reset Progress Confirmation Dialog Trigger */}
        {isResuming && (
          <button
            onClick={() => setShowResetConfirm(true)}
            className="text-[10px] font-bold text-[#A89294] hover:text-[#e11d48] underline transition-colors cursor-pointer py-1"
          >
            Mulai Ulang dari Stair 1 Stage 1
          </button>
        )}
      </div>

      {/* RESET CONFIRMATION MODAL */}
      <AnimatePresence>
        {showResetConfirm && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.85, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              className="bg-white w-full max-w-[340px] rounded-[32px] p-5 flex flex-col items-center text-center shadow-2xl border-2 border-[#F3D8C7]"
            >
              <div className="w-12 h-12 rounded-full bg-red-100 border border-red-300 flex items-center justify-center mb-2">
                <Icon name="restart_alt" size={28} className="text-[#DC2626]" />
              </div>
              <h3 className="text-base font-black text-[#5C4A3D]" style={{ fontFamily: 'Nunito Sans' }}>
                Mulai Ulang dari Awal?
              </h3>
              <p className="text-xs font-bold text-[#877274] mt-1 leading-snug">
                Progresmu saat ini (Stair {stair} Stage {stage}) akan direset kembali ke Stair 1 Stage 1. Koin dan stiker tetap aman.
              </p>

              <div className="w-full flex flex-col gap-2 mt-4">
                <button
                  onClick={() => {
                    setShowResetConfirm(false)
                    onResetProgress()
                  }}
                  className="w-full h-10 rounded-full bg-[#DC2626] text-white font-black text-xs shadow-md active:scale-95"
                >
                  Ya, Mulai dari Stair 1
                </button>
                <button
                  onClick={() => setShowResetConfirm(false)}
                  className="w-full h-9 rounded-full bg-[#FFF8F0] border border-[#F3D8C7] text-[#5C4A3D] font-bold text-xs active:scale-95"
                >
                  Batal
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  )
})

export default MainMenuScreen
