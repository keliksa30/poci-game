import { memo, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import CardArt from './CardArt.jsx'
import { getTableRequirementText } from '../game/deck.js'

export const TableArena = memo(function TableArena({
  tableCard = null,
  tablePile = [], // Persistent accumulated cards on table
  drawerCount = 0,
  timeLeft = 60,
  _totalTime = 60,
  turn = 'player',
  onDrawCard = () => {},
  canDraw = true,
  lastBurned = false,
  isProcessing = false,
  scoreBubble = null // Non-blocking floating score bubble above table
}) {
  const [showHistoryModal, setShowHistoryModal] = useState(false)
  const isTimeCritical = timeLeft <= 10
  const reqText = getTableRequirementText(tableCard)

  // Pile of cards on table - ALWAYS ensure tableCard is placed on top of the visible stack!
  let pile = []
  if (tablePile && tablePile.length > 0) {
    pile = [...tablePile]
  }
  if (tableCard) {
    // If tableCard is defined, ensure it is the top-most card in pile
    const withoutTop = pile.filter(c => c.id !== tableCard.id)
    pile = [...withoutTop, tableCard]
  } else if (!tablePile || tablePile.length === 0) {
    pile = []
  }

  // Slice the most recent cards (up to last 4-5) to show in the physical stack
  const visibleStack = pile.slice(Math.max(0, pile.length - 5))

  return (
    <div className="w-full flex flex-col items-center px-3 relative">
      {/* Playmat Card Table */}
      <div className="w-full max-w-[390px] clay-playmat p-3 sm:p-4 flex flex-col gap-2.5 relative shadow-md">
        {/* Top Playmat Status: Table Requirement & Quick Timer */}
        <div className="flex items-center justify-between text-[11px] pb-1 border-b border-[#F3E4D6]/70">
          <div className="flex items-center gap-1 font-bold text-[#5C4A3D]">
            <span className="material-symbols-outlined text-[14px] text-[#FF8FA3]">table_restaurant</span>
            <span className="font-extrabold text-[#9b4053] truncate max-w-[210px]">{reqText}</span>
          </div>

          <div
            className={`flex items-center gap-1 font-black px-2 py-0.5 rounded-full text-[10px] shadow-sm ${
              isTimeCritical ? 'bg-[#fee2e2] text-[#e11d48] animate-pulse border border-[#f87171]' : 'bg-[#FFF7ED] text-[#795b34]'
            }`}
            style={{ fontFamily: 'JetBrains Mono, monospace' }}
          >
            <span className="material-symbols-outlined text-[12px]">timer</span>
            <span>{timeLeft}s</span>
          </div>
        </div>

        {/* Main Playmat Field: Left = Persistent Accumulated Stack | Right = Drawer Deck & Get Card */}
        <div className="flex items-center justify-between min-h-[145px] px-1 relative">
          {/* NON-BLOCKING FLOATING SCORE BUBBLE OVERLAY */}
          <AnimatePresence>
            {scoreBubble && (
              <motion.div
                key={scoreBubble.id || Date.now()}
                initial={{ opacity: 0, y: 15, scale: 0.8 }}
                animate={{ opacity: 1, y: -22, scale: 1.08 }}
                exit={{ opacity: 0, y: -45, scale: 0.85 }}
                transition={{ duration: 0.85, ease: 'easeOut' }}
                className="absolute left-1/2 -translate-x-1/2 -top-2 z-40 bg-gradient-to-r from-[#FF8FA3] via-[#FF7597] to-[#FF8FA3] text-white px-3.5 py-1 rounded-full shadow-[0_8px_20px_rgba(255,143,163,0.6)] border-2 border-white pointer-events-none flex items-center gap-1.5 whitespace-nowrap"
              >
                <span className="text-xs font-black tracking-wide" style={{ fontFamily: 'JetBrains Mono' }}>
                  {scoreBubble.text}
                </span>
                {scoreBubble.subtext && (
                  <span className="text-[10px] font-black bg-black/25 px-2 py-0.2 rounded-full">
                    {scoreBubble.subtext}
                  </span>
                )}
              </motion.div>
            )}
          </AnimatePresence>

          {/* Left: Persistent Accumulated Card Stack on Table */}
          <div className="flex-1 flex items-center justify-center relative cursor-pointer" onClick={() => pile.length > 1 && setShowHistoryModal(true)}>
            <AnimatePresence mode="popLayout">
              {pile.length > 0 ? (
                <div className="relative w-[90px] h-[130px] flex items-center justify-center">
                  {/* Render historical layered cards underneath */}
                  {visibleStack.map((card, idx) => {
                    const isTop = idx === visibleStack.length - 1
                    // Compute pseudo-random natural card scatter angles
                    const rotation = ((idx * 37) % 19) - 9 // Angle between -9 and +9 deg
                    const offsetX = ((idx * 23) % 11) - 5  // Shift X between -5 and +5px
                    const offsetY = ((idx * 17) % 9) - 4   // Shift Y between -4 and +4px

                    return (
                      <motion.div
                        key={card.id || `pile-${idx}`}
                        layout
                        initial={isTop ? { scale: 0.6, y: -25, opacity: 0 } : false}
                        animate={{
                          scale: isTop ? 1 : 0.95 + idx * 0.01,
                          rotate: isTop ? 0 : rotation,
                          x: isTop ? 0 : offsetX,
                          y: isTop ? 0 : offsetY,
                          opacity: 1
                        }}
                        transition={{ type: 'spring', damping: 20, stiffness: 300 }}
                        className={`w-[80px] sm:w-[86px] aspect-[0.68] rounded-[22px] shadow-md overflow-hidden absolute
                          ${isTop ? 'ring-2 ring-[#FFD6A5] shadow-xl' : 'opacity-85'}`}
                        style={{ zIndex: 10 + idx }}
                      >
                        <CardArt type={card.type} num={card.num} />
                      </motion.div>
                    )
                  })}

                  {/* Stack Counter Badge (e.g. 5 Kartu di Meja) */}
                  {pile.length > 1 && (
                    <div className="absolute -bottom-2 bg-[#5C4A3D]/90 text-white text-[8px] font-black px-2 py-0.5 rounded-full shadow-md backdrop-blur-sm z-30 pointer-events-none flex items-center gap-0.5">
                      <span className="material-symbols-outlined text-[10px]">layers</span>
                      <span>{pile.length} Meja</span>
                    </div>
                  )}
                </div>
              ) : (
                <motion.div
                  key="empty-table"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="w-[80px] sm:w-[86px] aspect-[0.68] rounded-[22px] border-2 border-dashed border-[#F3D8C7] bg-[#FFF8F0]/70 flex flex-col items-center justify-center p-2 text-center"
                >
                  <span className="material-symbols-outlined text-[#877274] text-[24px]">layers_clear</span>
                  <span className="text-[9px] font-black text-[#877274] mt-1 leading-tight">
                    {lastBurned ? 'KARTU HANGUS!' : 'MEJA KOSONG'}
                  </span>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Right: Drawer Pile (Face Down Card + Get Card Button) */}
          <div className="flex flex-col items-center gap-1.5 shrink-0 pl-2">
            <motion.div
              whileHover={canDraw && turn === 'player' && !isProcessing ? { scale: 1.04 } : {}}
              whileTap={canDraw && turn === 'player' && !isProcessing ? { scale: 0.96 } : {}}
              onClick={() => {
                if (canDraw && turn === 'player' && !isProcessing) {
                  onDrawCard()
                }
              }}
              className={`w-[74px] sm:w-[80px] aspect-[0.68] rounded-[22px] shadow-md overflow-hidden cursor-pointer relative transition-all
                ${drawerCount === 0 ? 'opacity-40 grayscale cursor-not-allowed' : ''}
                ${turn === 'player' && canDraw && !isProcessing ? 'ring-2 ring-[#FFD93D]' : ''}`}
            >
              {drawerCount > 0 ? (
                <>
                  <CardArt isBack={true} />
                  <div className="absolute top-1.5 right-1.5 bg-black/40 text-white text-[8px] font-black px-1.5 py-0.5 rounded-full backdrop-blur-sm">
                    {drawerCount}
                  </div>
                </>
              ) : (
                <div className="w-full h-full bg-[#FFF8F0] border border-dashed border-[#F3D8C7] flex flex-col items-center justify-center p-2 text-center">
                  <span className="text-[8px] font-black text-[#877274]">HABIS</span>
                </div>
              )}
            </motion.div>

            {/* "Get Card" Yellow Pill Button */}
            <motion.button
              whileTap={{ scale: 0.94 }}
              onClick={() => {
                if (canDraw && turn === 'player' && !isProcessing) {
                  onDrawCard()
                }
              }}
              disabled={!canDraw || turn !== 'player' || isProcessing || drawerCount === 0}
              className={`px-3 py-1 text-[10px] font-black rounded-full shadow-sm flex items-center justify-center gap-0.5 transition-all
                ${
                  turn === 'player' && !isProcessing && drawerCount > 0
                    ? 'clay-btn-yellow text-[#4A4E00] cursor-pointer'
                    : 'bg-[#E5E7EB] text-[#9CA3AF] cursor-not-allowed'
                }`}
            >
              <span>Get Card</span>
            </motion.button>
          </div>
        </div>
      </div>

      {/* Optional History Viewer Modal (when player taps table pile) */}
      <AnimatePresence>
        {showHistoryModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setShowHistoryModal(false)}
            className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.85, y: 15 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.85, opacity: 0 }}
              onClick={e => e.stopPropagation()}
              className="bg-white max-w-[360px] w-full rounded-[28px] p-4 flex flex-col gap-3 shadow-2xl border-2 border-[#F3D8C7]"
            >
              <div className="flex justify-between items-center pb-2 border-b border-[#F3D8C7]">
                <h4 className="text-xs font-black text-[#5C4A3D] flex items-center gap-1">
                  <span className="material-symbols-outlined text-[16px] text-[#FF8FA3]">history</span>
                  <span>Riwayat Kartu Meja ({pile.length} Kartu)</span>
                </h4>
                <button onClick={() => setShowHistoryModal(false)} className="text-[#877274]">
                  <span className="material-symbols-outlined text-[18px]">close</span>
                </button>
              </div>

              <div className="flex gap-2 overflow-x-auto p-2">
                {pile.map((c, i) => (
                  <div key={i} className="w-[60px] aspect-[0.68] shrink-0 rounded-xl overflow-hidden shadow-sm">
                    <CardArt type={c.type} num={c.num} />
                  </div>
                ))}
              </div>

              <span className="text-[10px] font-bold text-[#877274] text-center">
                Urutan kartu dari awal hingga yang terbaru (paling kanan)
              </span>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
})

export default TableArena
