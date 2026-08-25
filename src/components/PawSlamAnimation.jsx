import React, { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import CardArt from './CardArt.jsx'
import Icon from './Icon.jsx'
import { sfx } from '../game/sfx.js'

/**
 * Squishy Paw Slam & Pastel Shockwave Component
 * Cozy, juicy, tactile Chibi Paw Stamp animation with step-by-step dopamine scoring tally.
 */
export default function PawSlamAnimation({ playData, onComplete }) {
  const [stage, setStage] = useState(0) // 0: cards fly in, 1: paw slam & shockwave, 2: tally roll, 3: grand total explosion

  useEffect(() => {
    // Stage 0 -> 1: Paw Slam Impact
    const t1 = setTimeout(() => {
      setStage(1)
      sfx.pawSquish()
      sfx.shockwaveTwinkle()
    }, 280)

    // Stage 1 -> 2: Tally Multipliers
    const t2 = setTimeout(() => {
      setStage(2)
      sfx.tallyTick()
    }, 600)

    // Stage 2 -> 3: Grand Total Explosion
    const t3 = setTimeout(() => {
      setStage(3)
      sfx.slamExplosion()
    }, 950)

    // Stage 3 -> Complete
    const t4 = setTimeout(() => {
      onComplete?.()
    }, 1750)

    return () => {
      clearTimeout(t1)
      clearTimeout(t2)
      clearTimeout(t3)
      clearTimeout(t4)
    }
  }, [onComplete])

  if (!playData) return null

  const {
    cards = [],
    comboTitle = '',
    comboSvg = null,
    baseScore = 0,
    multiplier = 1,
    modifierBonus = null,
    stickerBonuses = [],
    finalScore = 0,
    isPlayer = true
  } = playData

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={() => onComplete?.()}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 cursor-pointer bg-black/40 backdrop-blur-sm select-none"
    >
      {/* Pastel Shockwave Rings */}
      <AnimatePresence>
        {stage >= 1 && (
          <>
            <motion.div
              initial={{ scale: 0.2, opacity: 0.9 }}
              animate={{ scale: 2.8, opacity: 0 }}
              transition={{ duration: 0.75, ease: 'easeOut' }}
              className="absolute w-44 h-44 rounded-full border-4 border-[#FF8FA3] pointer-events-none"
            />
            <motion.div
              initial={{ scale: 0.1, opacity: 0.8 }}
              animate={{ scale: 2.3, opacity: 0 }}
              transition={{ duration: 0.85, delay: 0.08, ease: 'easeOut' }}
              className="absolute w-44 h-44 rounded-full border-4 border-[#FFD93D] pointer-events-none"
            />
            <motion.div
              initial={{ scale: 0.1, opacity: 0.7 }}
              animate={{ scale: 1.8, opacity: 0 }}
              transition={{ duration: 0.95, delay: 0.15, ease: 'easeOut' }}
              className="absolute w-44 h-44 rounded-full border-4 border-[#5ED7F4] pointer-events-none"
            />
          </>
        )}
      </AnimatePresence>

      {/* Main Slam Container */}
      <motion.div
        initial={{ scale: 0.8, y: 20 }}
        animate={{
          scale: stage === 1 ? [1.08, 0.94, 1.02, 1] : 1,
          y: 0
        }}
        transition={{ type: 'spring', damping: 14, stiffness: 280 }}
        className="w-full max-w-[360px] bg-white/95 rounded-[32px] p-5 flex flex-col items-center text-center shadow-2xl border-4 border-[#FFD6A5] relative overflow-hidden"
      >
        {/* Header Badge */}
        <div className="flex items-center gap-1.5 bg-[#FFF2DE] px-3.5 py-1 rounded-full border border-[#F3D8C7] mb-2">
          <Icon name={isPlayer ? 'auto_awesome' : 'smart_toy'} size={15} className="text-[#FF8FA3]" />
          <span className="text-[11px] font-black tracking-wider text-[#5C4A3D]" style={{ fontFamily: 'Nunito Sans' }}>
            {isPlayer ? 'PAW SLAM COMBO!' : 'BOSS COUNTER!'}
          </span>
        </div>

        {/* Combo Title / SVG Banner */}
        {comboSvg ? (
          <img src={comboSvg} alt={comboTitle} className="h-12 max-w-[200px] object-contain drop-shadow-md mb-1.5" />
        ) : comboTitle ? (
          <h3 className="text-lg font-black text-[#5C4A3D] mb-1" style={{ fontFamily: 'Nunito Sans' }}>
            {comboTitle}
          </h3>
        ) : null}

        {/* Played Cards Fanned Out */}
        <div className="flex justify-center items-center gap-2 my-2 min-h-[90px] relative z-10">
          {cards.map((card, i) => {
            const rot = (i - (cards.length - 1) / 2) * 8
            return (
              <motion.div
                key={card.id || i}
                initial={{ y: -40, opacity: 0, scale: 0.7 }}
                animate={{ y: 0, opacity: 1, scale: 1, rotate: rot }}
                transition={{ type: 'spring', damping: 16, stiffness: 350, delay: i * 0.06 }}
                className="w-[64px] aspect-[0.68] rounded-[18px] shadow-lg overflow-hidden shrink-0 border-2 border-white"
              >
                <CardArt type={card.type} num={card.num} />
              </motion.div>
            )
          })}
        </div>

        {/* Cute Giant Chibi Paw Overlay Dropping Down */}
        <AnimatePresence>
          {stage === 1 && (
            <motion.div
              initial={{ y: -120, opacity: 0, scaleY: 1.4, scaleX: 0.8 }}
              animate={{
                y: [ -80, 0, -12, 0 ],
                opacity: 1,
                scaleY: [ 1.4, 0.65, 1.15, 1 ],
                scaleX: [ 0.8, 1.45, 0.95, 1 ]
              }}
              exit={{ opacity: 0, scale: 0.5 }}
              transition={{ duration: 0.45, times: [0, 0.5, 0.75, 1], ease: 'easeOut' }}
              className="absolute inset-0 z-20 flex items-center justify-center pointer-events-none"
            >
              <div className="w-28 h-28 bg-[#FF8FA3]/90 rounded-full flex flex-col items-center justify-center shadow-[0_10px_30px_rgba(255,143,163,0.8)] border-4 border-white">
                {/* Chibi Paw Toe Beans SVG */}
                <div className="flex gap-2 mb-1">
                  <div className="w-4 h-5 bg-white/90 rounded-full shadow-inner" />
                  <div className="w-5 h-6 bg-white/90 rounded-full shadow-inner -mt-1" />
                  <div className="w-5 h-6 bg-white/90 rounded-full shadow-inner -mt-1" />
                  <div className="w-4 h-5 bg-white/90 rounded-full shadow-inner" />
                </div>
                <div className="w-12 h-9 bg-white/90 rounded-[20px] shadow-inner flex items-center justify-center">
                  <span className="text-[10px] font-black text-[#FF8FA3]">SQUISH!</span>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Score Breakdown Box */}
        <div className="w-full bg-[#FFFDF8] border border-[#F3D8C7] rounded-2xl p-2.5 flex flex-col gap-1 my-1 shadow-inner text-left">
          {/* Base Points */}
          <div className="flex justify-between items-center text-xs font-bold text-[#5C4A3D]">
            <span>Poin Dasar Kartu:</span>
            <span className="font-extrabold text-[#795b34]" style={{ fontFamily: 'JetBrains Mono' }}>
              +{baseScore}
            </span>
          </div>

          {/* Multipliers */}
          {multiplier > 1 && (
            <motion.div
              initial={{ x: -10, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              className="flex justify-between items-center text-xs font-bold text-[#b45309]"
            >
              <span>Multiplier Kombo:</span>
              <span className="font-black bg-[#FFE480] px-2 py-0.5 rounded-full text-[11px]" style={{ fontFamily: 'JetBrains Mono' }}>
                ×{multiplier}
              </span>
            </motion.div>
          )}

          {/* Stage Modifier Bonus */}
          {modifierBonus && (
            <motion.div
              initial={{ x: -10, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              className="flex justify-between items-center text-xs font-bold text-[#074d3c]"
            >
              <span>Stage Modifier:</span>
              <span className="font-black text-[#10B981]">{modifierBonus}</span>
            </motion.div>
          )}

          {/* Sticker Bonuses */}
          {stickerBonuses.map((stk, idx) => (
            <motion.div
              key={idx}
              initial={{ x: -10, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              className="flex justify-between items-center text-[11px] font-bold text-[#9b4053]"
            >
              <span>{stk}</span>
            </motion.div>
          ))}
        </div>

        {/* Grand Total Slam Tally */}
        <motion.div
          animate={
            stage >= 3
              ? { scale: [0.8, 1.25, 1], rotate: [0, -3, 3, 0] }
              : { scale: 0.95 }
          }
          transition={{ type: 'spring', damping: 10, stiffness: 350 }}
          className="w-full py-2 bg-gradient-to-r from-[#FF8FA3] via-[#FFA2B3] to-[#FF8FA3] text-white rounded-2xl flex items-center justify-center gap-2 shadow-lg mt-1"
        >
          <Icon name="stars" size={20} className="text-[#FFD93D] animate-spin" />
          <span className="text-base font-black tracking-wide" style={{ fontFamily: 'JetBrains Mono' }}>
            +{finalScore} POIN!
          </span>
          <Icon name="stars" size={20} className="text-[#FFD93D] animate-spin" />
        </motion.div>

        <span className="text-[9px] font-bold text-[#877274] mt-2 opacity-75">
          Ketuk layar untuk melanjutkan
        </span>
      </motion.div>
    </motion.div>
  )
}
