import React, { useState, useMemo, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  createDeck,
  shuffle,
  canBeatTableCard
} from '../game/deck.js'
import {
  evaluatePlayedCards
} from '../game/comboEngine.js'
import {
  evaluatePlayStickers,
  applyDrawStickers
} from '../game/stickers.js'
import { BOSSES } from '../game/boss.js'
import { getArcadeBlind } from '../game/stages.js'
import { sfx } from '../game/sfx.js'
import CardArt from './CardArt.jsx'
import BossAvatar from './BossAvatar.jsx'
import TableArena from './TableArena.jsx'
import Icon from './Icon.jsx'
import { Confetti } from './Confetti.jsx'

export default function ArcadeModeArena({
  unlockedBossIds = ['sloaine'],
  _coins,
  setCoins,
  ownedStickers,
  stair = 1,
  stage = 1,
  onOpenShop,
  onExitToStairs,
  onExitToMenu
}) {
  const [selectedBossId, setSelectedBossId] = useState(unlockedBossIds[0] || 'sloaine')
  const boss = useMemo(() => BOSSES.find(b => b.id === selectedBossId) || BOSSES[0], [selectedBossId])

  // Arcade Run State
  const [blindNum, setBlindNum] = useState(1)
  const blind = useMemo(() => getArcadeBlind(blindNum), [blindNum])
  const [blindScore, setBlindScore] = useState(0)
  const [playsLeft, setPlaysLeft] = useState(5)
  const [discardsLeft, setDiscardsLeft] = useState(4)
  const [showExitConfirm, setShowExitConfirm] = useState(false)

  const handleExit = onExitToMenu || onExitToStairs

  // Card & Table State
  const [deck, setDeck] = useState([])
  const [playerHand, setPlayerHand] = useState([])
  const [tableCard, setTableCard] = useState(null)
  const [tablePile, setTablePile] = useState([])
  const [selectedCardIds, setSelectedCardIds] = useState([])
  const [toastMsg, setToastMsg] = useState('')
  const [modalState, setModalState] = useState(null) // 'blind_won' | 'game_over'
  const [showConfetti, setShowConfetti] = useState(false)
  const [scoreBubble, setScoreBubble] = useState(null)
  const [isProcessing, setIsProcessing] = useState(false)

  // High score tracking per boss
  const [highScores, setHighScores] = useState(() => {
    try {
      const s = localStorage.getItem('poci-arcade-highscores')
      return s ? JSON.parse(s) : {}
    } catch {
      return {}
    }
  })

  const bossHighScore = highScores[boss.id] || 0

  function showToast(msg, dur = 1400) {
    setToastMsg(msg)
    setTimeout(() => setToastMsg(''), dur)
  }

  function triggerScoreBubble(text, subtext = null) {
    setScoreBubble({
      id: Date.now(),
      text,
      subtext
    })
    setTimeout(() => setScoreBubble(null), 1100)
  }

  // --- INITIALIZE RUN / BLIND (6 Cards Hand) ---
  function startBlind(targetBlindNum = 1) {
    const blindConf = getArcadeBlind(targetBlindNum)
    const freshDeck = shuffle(createDeck())
    const initialHand = freshDeck.slice(0, 6)
    const leadTable = freshDeck[6]
    const remainingDeck = freshDeck.slice(7)

    setBlindNum(targetBlindNum)
    setBlindScore(0)
    setPlaysLeft(blindConf.plays)
    setDiscardsLeft(blindConf.discards)
    setDeck(remainingDeck)
    setPlayerHand(initialHand)
    setTableCard(leadTable)
    setTablePile([leadTable])
    setSelectedCardIds([])
    setModalState(null)
    setShowConfetti(false)
    setScoreBubble(null)
    setIsProcessing(false)
  }

  useEffect(() => {
    startBlind(1)
    // eslint-disable-next-line
  }, [selectedBossId])

  // --- REPLENISH HAND UP TO 6 CARDS ---
  function fillHandUpToSix(currentHand, currentDeck) {
    let nextHand = [...currentHand]
    let nextDeck = [...currentDeck]

    while (nextHand.length < 6 && nextDeck.length > 0) {
      const { card, remaining } = applyDrawStickers(nextDeck, true, ownedStickers)
      if (card) {
        nextHand.push(card)
        nextDeck = remaining
      } else {
        break
      }
    }
    return { nextHand, nextDeck }
  }

  // --- SELECTION & LIVE PREVIEW ---
  const selectedCards = useMemo(() => {
    return playerHand.filter(c => selectedCardIds.includes(c.id))
  }, [playerHand, selectedCardIds])

  const liveEvaluation = useMemo(() => {
    if (selectedCards.length === 0) return null

    // Standalone combo evaluation (does not lock player if below table)
    const rawEval = evaluatePlayedCards(selectedCards, null)
    if (!rawEval || !rawEval.isValid) return rawEval

    // Check Table Dominance Bonus
    let isDominant = false
    if (!tableCard) {
      isDominant = true
    } else if (
      rawEval.comboName.includes('straight') ||
      rawEval.comboName.includes('dopamine') ||
      rawEval.comboName.includes('fundrenaline_4') ||
      rawEval.comboName.includes('fundrenaline_multi') ||
      rawEval.comboName.includes('badluck')
    ) {
      isDominant = true
    } else if (rawEval.dominantCard && canBeatTableCard(rawEval.dominantCard, tableCard)) {
      isDominant = true
    }

    let multiplier = rawEval.multiplier || 1
    let bonusPoints = rawEval.bonusPoints || 0
    let dominanceMultiplier = 1

    // Lucky 8 bonus in Arcade
    const luckyCount = selectedCards.filter(c => c.num === 8).length
    if (luckyCount > 0) {
      bonusPoints += luckyCount * 15
    }

    // Badluck 0 bonus in Arcade
    const zeroCount = selectedCards.filter(c => c.num === 0).length
    if (zeroCount > 0) {
      bonusPoints += zeroCount * 10
    }

    if (isDominant && tableCard) {
      dominanceMultiplier = 1.5
    }

    const baseScore = rawEval.basePoints || selectedCards.reduce((s, c) => s + Number(c.num), 0)
    const finalScore = Math.round((baseScore * multiplier + bonusPoints) * dominanceMultiplier)
    const bonusText = isDominant && tableCard ? ' 🎯 Table Bonus (×1.5)' : ''

    return {
      ...rawEval,
      isValid: true,
      isDominant,
      finalScore,
      comboTitle: `${rawEval.comboTitle || 'Kartu'}${bonusText}`
    }
  }, [selectedCards, tableCard])

  function toggleCardSelection(card) {
    if (isProcessing || modalState !== null) return
    sfx.tick()
    setSelectedCardIds(prev =>
      prev.includes(card.id) ? prev.filter(id => id !== card.id) : [...prev, card.id]
    )
  }

  // --- PLAY HAND ACTION ---
  function handlePlayHand() {
    if (isProcessing || playsLeft <= 0 || modalState !== null) return
    if (!liveEvaluation || !liveEvaluation.isValid) {
      showToast(liveEvaluation ? liveEvaluation.reason : 'Pilih kartu valid!')
      return
    }

    setIsProcessing(true)
    sfx.pop()

    const stickerBonus = evaluatePlayStickers(ownedStickers)
    let scoreGain = liveEvaluation.finalScore + stickerBonus.bonusPoints
    if (stickerBonus.isDoubleMultiplier) scoreGain *= 2

    const newBlindScore = blindScore + scoreGain
    setBlindScore(newBlindScore)
    const newPlaysLeft = playsLeft - 1
    setPlaysLeft(newPlaysLeft)

    // Trigger Non-blocking Floating Score Bubble
    triggerScoreBubble(`+${scoreGain} PTS`, liveEvaluation.comboTitle || null)
    sfx.cardScore(selectedCards.length)

    // Update Table & Hand
    const remainingHand = playerHand.filter(c => !selectedCardIds.includes(c.id))
    const nextTable = liveEvaluation.newTableCard || (selectedCards.length > 0 ? selectedCards[selectedCards.length - 1] : tableCard)
    const { nextHand, nextDeck } = fillHandUpToSix(remainingHand, deck)

    setTableCard(nextTable)
    setTablePile(prev => [...prev, ...selectedCards])
    setPlayerHand(nextHand)
    setDeck(nextDeck)
    setSelectedCardIds([])

    // Check Win/Loss with short snappy delay
    setTimeout(() => {
      setIsProcessing(false)
      if (newBlindScore >= blind.targetScore) {
        // Blind Cleared!
        sfx.arcadeTargetMet()
        setShowConfetti(true)
        setCoins(c => c + blind.reward)
        // Check new high score
        if (newBlindScore > bossHighScore) {
          const updated = { ...highScores, [boss.id]: newBlindScore }
          setHighScores(updated)
          localStorage.setItem('poci-arcade-highscores', JSON.stringify(updated))
        }
        setModalState('blind_won')
      } else if (newPlaysLeft <= 0) {
        // Run Over!
        sfx.fail()
        if (newBlindScore > bossHighScore) {
          const updated = { ...highScores, [boss.id]: newBlindScore }
          setHighScores(updated)
          localStorage.setItem('poci-arcade-highscores', JSON.stringify(updated))
        }
        setModalState('game_over')
      }
    }, 200)
  }

  // --- DISCARD HAND ACTION ---
  function handleDiscardCards() {
    if (isProcessing || discardsLeft <= 0 || selectedCards.length === 0 || modalState !== null) return
    if (deck.length === 0) {
      showToast('Deck habis! Tidak bisa discard.', 1400)
      return
    }

    sfx.pop()
    const newDiscardsLeft = discardsLeft - 1
    setDiscardsLeft(newDiscardsLeft)

    const remainingHand = playerHand.filter(c => !selectedCardIds.includes(c.id))
    const { nextHand, nextDeck } = fillHandUpToSix(remainingHand, deck)

    setPlayerHand(nextHand)
    setDeck(nextDeck)
    setSelectedCardIds([])
    showToast(`Membuang ${selectedCards.length} kartu. Sisa discard: ${newDiscardsLeft}`, 1200)
  }

  const scoreProgressPercent = Math.min(100, Math.floor((blindScore / blind.targetScore) * 100))

  return (
    <div className="flex-1 flex flex-col w-full px-1 gap-2 select-none relative">
      {/* Confetti on Blind Win */}
      <AnimatePresence>
        {showConfetti && <Confetti count={45} />}
      </AnimatePresence>

      {/* ARCADE HEADER BAR */}
      <div className="mx-2 clay-card p-3 flex flex-col gap-2 shadow-md">
        <div className="flex justify-between items-center">
          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowExitConfirm(true)}
              className="w-8 h-8 rounded-full bg-[#FFF8F0] border border-[#F3D8C7] flex items-center justify-center text-[#5C4A3D] active:scale-95 shadow-sm hover:bg-rose-50"
              title="Keluar ke Menu Utama"
            >
              <Icon name="home" size={17} />
            </button>
            <div>
              <div className="flex items-center gap-1.5 leading-none">
                <span className="font-black text-sm text-[#5C4A3D]" style={{ fontFamily: 'Nunito Sans' }}>
                  ARCADE MODE
                </span>
                <span className="text-[9px] font-black bg-[#8B5CF6] text-white px-2 py-0.5 rounded-full">
                  {blind.name.toUpperCase()} #{blindNum}
                </span>
              </div>
              <span className="text-[10px] font-bold text-[#877274]">Target Score Chaser</span>
            </div>
          </div>

          {/* Boss Selector dropdown/pills */}
          <div className="flex items-center gap-1.5">
            <div className="w-8 h-8 bg-[#9b4053]/10 rounded-full flex items-center justify-center p-0.5 border border-[#9b4053]/30">
              <BossAvatar id={boss.id} className="w-full h-full" />
            </div>
            <select
              value={selectedBossId}
              onChange={e => setSelectedBossId(e.target.value)}
              className="bg-[#FFFDF8] border border-[#F3D8C7] text-xs font-black text-[#5C4A3D] py-1 px-2 rounded-xl outline-none"
            >
              {unlockedBossIds.map(bId => {
                const b = BOSSES.find(x => x.id === bId)
                return (
                  <option key={bId} value={bId}>
                    {b?.name || bId}
                  </option>
                )
              })}
            </select>
          </div>
        </div>

        {/* TARGET SCORE PROGRESS BAR */}
        <div className="bg-[#FFF8F0] border border-[#F3D8C7] rounded-2xl p-2 flex flex-col gap-1 shadow-inner">
          <div className="flex justify-between items-center text-xs font-black">
            <span className="text-[#877274]">Target Poin Ronde:</span>
            <span className="text-sm font-extrabold text-[#795b34]" style={{ fontFamily: 'JetBrains Mono' }}>
              <span className="text-[#10B981]">{blindScore}</span> / {blind.targetScore} PTS
            </span>
          </div>

          <div className="w-full h-3 bg-[#E5E7EB] rounded-full overflow-hidden p-0.5 shadow-inner">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${scoreProgressPercent}%` }}
              transition={{ duration: 0.4 }}
              className="h-full rounded-full bg-gradient-to-r from-[#10B981] via-[#34D399] to-[#059669] shadow-sm"
            />
          </div>

          {/* Plays & Discards remaining counters */}
          <div className="flex justify-between items-center text-[11px] font-black pt-1 text-[#5C4A3D]">
            <div className="flex items-center gap-1">
              <Icon name="style" size={14} className="text-[#FF8FA3]" />
              <span>Sisa Plays:</span>
              <span className="font-extrabold px-1.5 py-0.2 rounded-md bg-[#FF8FA3]/20 text-[#9b4053]" style={{ fontFamily: 'JetBrains Mono' }}>
                {playsLeft}
              </span>
            </div>

            <div className="flex items-center gap-1">
              <Icon name="delete_sweep" size={14} className="text-[#F59E0B]" />
              <span>Sisa Discards:</span>
              <span className="font-extrabold px-1.5 py-0.2 rounded-md bg-[#F59E0B]/20 text-[#795b34]" style={{ fontFamily: 'JetBrains Mono' }}>
                {discardsLeft}
              </span>
            </div>

            <div className="flex items-center gap-1 text-[10px] text-[#877274]">
              <span>Best:</span>
              <span className="font-extrabold text-[#5C4A3D]" style={{ fontFamily: 'JetBrains Mono' }}>
                {bossHighScore}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* TABLE ARENA FOR ARCADE */}
      <div className="px-2">
        <TableArena
          tableCard={tableCard}
          tablePile={tablePile}
          drawerCount={deck.length}
          timeLeft={99}
          totalTime={99}
          turn="player"
          onDrawCard={() => {}}
          canDraw={false}
          lastBurned={false}
          isProcessing={isProcessing}
          scoreBubble={scoreBubble}
        />
      </div>

      {/* ACTION BUTTONS (PLAY / DISCARD) */}
      <div className="flex justify-center items-center gap-3 px-3 z-20 relative my-1">
        {/* Discard Button */}
        <motion.button
          whileTap={{ scale: 0.93 }}
          onClick={handleDiscardCards}
          disabled={isProcessing || discardsLeft <= 0 || selectedCards.length === 0}
          className={`flex-1 h-10 rounded-full font-black text-xs flex items-center justify-center gap-1 shadow-md transition-all
            ${
              discardsLeft > 0 && selectedCards.length > 0 && !isProcessing
                ? 'clay-btn-amber text-[#795b34] cursor-pointer'
                : 'bg-[#E5E7EB] text-[#9CA3AF] cursor-not-allowed'
            }`}
        >
          <Icon name="delete_sweep" size={16} />
          <span>Buang ({selectedCards.length})</span>
        </motion.button>

        {/* Play Hand Button */}
        <motion.button
          whileTap={{ scale: 0.93 }}
          onClick={handlePlayHand}
          disabled={isProcessing || playsLeft <= 0 || !liveEvaluation || !liveEvaluation.isValid}
          className={`flex-1 h-10 rounded-full font-black text-xs flex items-center justify-center gap-1 shadow-md transition-all
            ${
              liveEvaluation && liveEvaluation.isValid && !isProcessing
                ? 'clay-btn-pink text-white cursor-pointer ring-2 ring-[#FFD6A5]'
                : 'clay-btn-cyan opacity-80 cursor-default'
            }`}
        >
          <Icon name="play_arrow" size={16} />
          <span>
            {liveEvaluation && liveEvaluation.isValid
              ? `Mainkan (+${liveEvaluation.finalScore})`
              : 'Pilih Kartu'}
          </span>
        </motion.button>
      </div>

      {/* PLAYER HAND CARDS */}
      <div className="px-2 flex flex-col gap-1 z-10 relative">
        <div className="flex gap-1.5 sm:gap-2.5 overflow-x-auto pt-4 pb-2 px-1 justify-center items-center min-h-[140px]">
          <AnimatePresence>
            {playerHand.map(card => {
              const isSelected = selectedCardIds.includes(card.id)
              return (
                <motion.div
                  key={card.id}
                  onClick={() => toggleCardSelection(card)}
                  whileTap={{ scale: 0.94 }}
                  animate={isSelected ? { y: -16, scale: 1.05 } : { y: 0, scale: 1 }}
                  transition={{ type: 'spring', damping: 20, stiffness: 350 }}
                  className={`w-[58px] sm:w-[68px] aspect-[0.68] rounded-[18px] sm:rounded-[20px] cursor-pointer relative shrink-0 overflow-hidden transition-all
                    ${isSelected ? 'ring-3 sm:ring-4 ring-[#FF8FA3] shadow-xl' : 'shadow-md'}`}
                >
                  <CardArt type={card.type} num={card.num} />
                </motion.div>
              )
            })}
          </AnimatePresence>
        </div>

        {/* Selection bar info */}
        <div className="flex justify-between items-center px-3 text-[11px] font-extrabold text-[#877274]">
          <span className="text-[#5C4A3D] font-black">
            {selectedCards.length > 0
              ? liveEvaluation?.isValid
                ? `${liveEvaluation.comboTitle} (+${liveEvaluation.finalScore} Poin)`
                : liveEvaluation?.reason || 'Kombinasi tidak valid'
              : 'Pilih kartu untuk dimainkan atau dibuang'}
          </span>

          {selectedCardIds.length > 0 && (
            <button
              onClick={() => setSelectedCardIds([])}
              className="text-[#e11d48] font-black underline cursor-pointer"
            >
              Batal
            </button>
          )}
        </div>
      </div>

      {/* FLOATING TOAST */}
      <AnimatePresence>
        {toastMsg && (
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="fixed bottom-20 inset-x-6 z-40 bg-[#5C4A3D]/95 text-white backdrop-blur-md rounded-2xl py-2 px-4 text-center text-xs font-black shadow-lg"
          >
            {toastMsg}
          </motion.div>
        )}
      </AnimatePresence>

      {/* MODALS */}
      <AnimatePresence>
        {/* 1. BLIND WON MODAL */}
        {modalState === 'blind_won' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4"
            style={{
              paddingTop: 'max(env(safe-area-inset-top, 0px), 16px)',
              paddingBottom: 'max(env(safe-area-inset-bottom, 0px), 16px)'
            }}
          >
            <motion.div
              initial={{ scale: 0.8, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              className="bg-white w-full max-w-[360px] rounded-[32px] p-6 flex flex-col items-center text-center shadow-2xl border-4 border-[#10B981]"
            >
              <Icon name="stars" size={48} className="text-[#10B981] animate-bounce mb-1" />
              <h2 className="text-xl font-black text-[#5C4A3D]" style={{ fontFamily: 'Nunito Sans' }}>
                {blind.name} Selesai!
              </h2>
              <p className="text-xs font-bold text-[#877274] mt-0.5">
                Skor ronde: <span className="text-[#074d3c] font-black">{blindScore}</span> (Target: {blind.targetScore} PTS)
              </p>

              <div className="w-full my-3 bg-[#FFFDF5] border border-[#F3D8C7] rounded-2xl p-3 flex justify-between items-center text-xs font-black text-[#795b34]">
                <span className="flex items-center gap-1">
                  <Icon name="monetization_on" size={16} className="text-[#D97706]" />
                  <span>Hadiah Koin:</span>
                </span>
                <span className="text-sm font-extrabold text-[#b45309]" style={{ fontFamily: 'JetBrains Mono' }}>
                  +{blind.reward} Koin
                </span>
              </div>

              <div className="w-full flex flex-col gap-2 mt-1">
                <button
                  onClick={onOpenShop}
                  className="w-full h-11 rounded-full clay-btn-amber text-[#795b34] font-black text-xs flex items-center justify-center gap-1.5 shadow-md"
                >
                  <Icon name="storefront" size={16} />
                  <span>Toko Sticker</span>
                </button>

                <button
                  onClick={() => startBlind(blindNum + 1)}
                  className="w-full h-11 rounded-full clay-btn-pink text-white font-black text-xs flex items-center justify-center gap-1.5 shadow-md"
                >
                  <span>Lanjut ke Blind #{blindNum + 1}</span>
                  <Icon name="arrow_forward" size={16} />
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}

        {/* 2. GAME OVER MODAL */}
        {modalState === 'game_over' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4"
            style={{
              paddingTop: 'max(env(safe-area-inset-top, 0px), 16px)',
              paddingBottom: 'max(env(safe-area-inset-bottom, 0px), 16px)'
            }}
          >
            <motion.div
              initial={{ scale: 0.8, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              className="bg-white w-full max-w-[360px] rounded-[32px] p-6 flex flex-col items-center text-center shadow-2xl border-4 border-[#EF4444]"
            >
              <img src="/text/youu_lose.svg" alt="Game Over" className="h-14 mb-2 object-contain" />
              <h2 className="text-xl font-black text-[#5C4A3D]" style={{ fontFamily: 'Nunito Sans' }}>
                Target Gagal Tercapai!
              </h2>
              <p className="text-xs font-bold text-[#877274] mt-1">
                Skor akhir: <span className="font-black text-[#EF4444]">{blindScore}</span> / {blind.targetScore} PTS pada {blind.name} #{blindNum}
              </p>

              <div className="w-full flex flex-col gap-2 mt-5">
                <button
                  onClick={() => startBlind(1)}
                  className="w-full h-11 rounded-full clay-btn-pink text-white font-black text-xs flex items-center justify-center gap-1.5 shadow-md"
                >
                  <Icon name="replay" size={16} />
                  <span>Mulai Ulang Blind 1</span>
                </button>

                <button
                  onClick={handleExit}
                  className="w-full h-11 rounded-full clay-btn font-black text-xs text-[#5C4A3D] flex items-center justify-center gap-1.5 shadow-md"
                >
                  <Icon name="home" size={16} />
                  <span>Kembali ke Menu Utama</span>
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}

        {/* 3. EXIT CONFIRMATION MODAL */}
        {showExitConfirm && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4"
            style={{
              paddingTop: 'max(env(safe-area-inset-top, 0px), 16px)',
              paddingBottom: 'max(env(safe-area-inset-bottom, 0px), 16px)'
            }}
          >
            <motion.div
              initial={{ scale: 0.85, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              className="bg-white w-full max-w-[350px] rounded-[32px] p-6 flex flex-col items-center text-center shadow-2xl border-4 border-[#A78BFA]"
            >
              <div className="w-14 h-14 bg-purple-100 rounded-full flex items-center justify-center mb-3 shadow-inner border border-purple-300">
                <Icon name="casino" size={30} className="text-[#7C3AED]" />
              </div>

              <h2 className="text-xl font-black text-[#5C4A3D]" style={{ fontFamily: 'Nunito Sans' }}>
                Keluar dari Arcade Mode?
              </h2>

              <div className="w-full my-3 bg-[#FFFDF5] border border-[#F3D8C7] rounded-2xl p-3 text-left shadow-sm">
                <div className="flex items-center gap-1.5 mb-1">
                  <Icon name="save" size={16} className="text-[#059669]" />
                  <span className="text-xs font-black text-[#059669]">PROGRES PETUALANGAN AMAN</span>
                </div>
                <p className="text-[11px] font-bold text-[#5C4A3D] leading-snug">
                  Progres Stair Explore kamu di <span className="font-extrabold text-[#9b4053]">Stair {stair} • Stage {stage}/10</span> tetap tersimpan aman.
                </p>
                <p className="text-[10px] font-medium text-[#877274] mt-1">
                  Skor ronde Arcade saat ini akan direset saat kamu kembali ke Menu Utama.
                </p>
              </div>

              <div className="w-full flex flex-col gap-2 mt-1">
                <button
                  onClick={() => {
                    setShowExitConfirm(false)
                    handleExit()
                  }}
                  className="w-full h-11 rounded-full bg-gradient-to-r from-[#8B5CF6] to-[#7C3AED] text-white font-black text-xs sm:text-sm flex items-center justify-center gap-1.5 shadow-md active:scale-95 transition-all"
                >
                  <Icon name="home" size={18} className="text-white" />
                  <span>Ya, Kembali ke Menu</span>
                </button>

                <button
                  onClick={() => setShowExitConfirm(false)}
                  className="w-full h-10 rounded-full bg-[#FFF8F0] border border-[#F3D8C7] text-[#5C4A3D] font-bold text-xs flex items-center justify-center gap-1 active:scale-95"
                >
                  <span>Lanjut Main Arcade</span>
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
