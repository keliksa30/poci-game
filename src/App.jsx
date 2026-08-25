import { useState, useMemo, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  createDeck,
  shuffle,
  canBeatTableCard
} from './game/deck.js'
import {
  evaluatePlayedCards,
  checkInstantWin,
  checkInstantDefeat
} from './game/comboEngine.js'
import {
  STICKERS,
  evaluatePlayStickers,
  applyDrawStickers
} from './game/stickers.js'
import {
  getBoss,
  getBossDialogue,
  calculateBossMove,
  chooseBossDiscardCard
} from './game/boss.js'
import {
  STAGE_COUNT_PER_BOSS,
  getStageModifier
} from './game/stages.js'
import { sfx } from './game/sfx.js'
import CardArt from './components/CardArt.jsx'
import BossAvatar from './components/BossAvatar.jsx'
import StickerArt from './components/StickerArt.jsx'
import TableArena from './components/TableArena.jsx'
import DrawCardFlipAnimation from './components/DrawCardFlipAnimation.jsx'
import ArcadeModeArena from './components/ArcadeModeArena.jsx'
import MainMenuScreen from './components/MainMenuScreen.jsx'
import Icon from './components/Icon.jsx'
import { Confetti } from './components/Confetti.jsx'

function usePersistent(key, def) {
  const [v, setV] = useState(() => {
    try {
      const s = localStorage.getItem(key)
      return s ? JSON.parse(s) : def
    } catch {
      return def
    }
  })
  useEffect(() => {
    localStorage.setItem(key, JSON.stringify(v))
  }, [key, v])
  return [v, setV]
}

const delay = ms => new Promise(res => setTimeout(res, ms))

/**
 * Helper to check if a hand has any valid move against the current table card
 */
function hasAnyValidMove(hand, table) {
  if (!hand || hand.length === 0) return false
  if (!table) return true

  if (hand.some(c => c.num === 0)) return true
  if (hand.some(c => canBeatTableCard(c, table))) return true

  for (let i = 0; i < hand.length; i++) {
    for (let j = i + 1; j < hand.length; j++) {
      const res2 = evaluatePlayedCards([hand[i], hand[j]], table)
      if (res2.isValid) return true
    }
  }

  for (let i = 0; i < hand.length; i++) {
    for (let j = i + 1; j < hand.length; j++) {
      for (let k = j + 1; k < hand.length; k++) {
        const res3 = evaluatePlayedCards([hand[i], hand[j], hand[k]], table)
        if (res3.isValid) return true
      }
    }
  }

  if (hand.length >= 4) {
    for (let i = 0; i < hand.length; i++) {
      for (let j = i + 1; j < hand.length; j++) {
        for (let k = j + 1; k < hand.length; k++) {
          for (let l = k + 1; l < hand.length; l++) {
            const res4 = evaluatePlayedCards([hand[i], hand[j], hand[k], hand[l]], table)
            if (res4.isValid) return true
          }
        }
      }
    }
  }

  if (hand.length >= 5) {
    for (let i = 0; i < hand.length; i++) {
      for (let j = i + 1; j < hand.length; j++) {
        for (let k = j + 1; k < hand.length; k++) {
          for (let l = k + 1; l < hand.length; l++) {
            for (let m = l + 1; m < hand.length; m++) {
              const res5 = evaluatePlayedCards([hand[i], hand[j], hand[k], hand[l], hand[m]], table)
              if (res5.isValid) return true
            }
          }
        }
      }
    }
  }

  return false
}

export default function App() {
  // Game Progression & Economy
  const [stair, setStair] = usePersistent('poci-current-stair', 1)
  const [stage, setStage] = usePersistent('poci-current-stage', 1)
  const [coins, setCoins] = usePersistent('poci-coins', 52)
  const [bestStair, setBestStair] = usePersistent('poci-best-stair', 1)
  const [ownedStickers, setOwnedStickers] = usePersistent('poci-stickers', [STICKERS[0]])
  const [unlockedArcadeBosses, setUnlockedArcadeBosses] = usePersistent('poci-unlocked-arcade', ['sloaine'])

  // Game Mode: 'stairs' | 'arcade'
  const [gameMode, setGameMode] = useState('stairs')

  // Round State
  const boss = useMemo(() => getBoss(stair), [stair])
  const stageModifier = useMemo(() => getStageModifier(stage), [stage])
  const [timeLeft, setTimeLeft] = useState(() => boss.duration)
  const [isTimerActive, setIsTimerActive] = useState(false)
  const [turn, setTurn] = useState('player')
  const [isProcessing, setIsProcessing] = useState(false)
  const bossThinkingRef = useRef(false)

  // Scores & Hands & Persistent Table Pile
  const [playerScore, setPlayerScore] = useState(0)
  const [bossScore, setBossScore] = useState(0)
  const [drawer, setDrawer] = useState([])
  const [playerHand, setPlayerHand] = useState([])
  const [bossHand, setBossHand] = useState([])
  const [tableCard, setTableCard] = useState(null)
  const [tablePile, setTablePile] = useState([])
  const [lastBurned, setLastBurned] = useState(false)

  // Fresh Score & Time Refs
  const playerScoreRef = useRef(0)
  playerScoreRef.current = playerScore
  const bossScoreRef = useRef(0)
  bossScoreRef.current = bossScore
  const timeLeftRef = useRef(60)
  timeLeftRef.current = timeLeft

  // Selection & Buffs
  const [selectedCardIds, setSelectedCardIds] = useState([])
  const [playerBuffs, setPlayerBuffs] = useState({
    dopamineMultiplier: 1,
    immuneToZeroDraws: 0,
    skippedTurns: 0
  })
  const [bossBuffs, setBossBuffs] = useState({
    dopamineMultiplier: 1,
    immuneToZeroDraws: 0,
    skippedTurns: 0
  })

  // Fast, Non-Blocking Score Bubble Overlay
  const [scoreBubble, setScoreBubble] = useState(null)
  const [lostStickerInfo, setLostStickerInfo] = useState(null)

  // Dialogue & UI Modals
  const [bossDialogue, setBossDialogue] = useState('')
  const [toastMsg, setToastMsg] = useState('')
  const [modalState, setModalState] = useState(null)
  const [shopOrigin, setShopOrigin] = useState(null) // 'won' | 'lost' | 'gameplay' | 'arcade'
  const [showConfetti, setShowConfetti] = useState(false)
  const [coinBreakdown, setCoinBreakdown] = useState({ score: 0, victory: 10, time: 0, total: 0 })
  const [inspectedSticker, setInspectedSticker] = useState(null)
  const [activeDrawAnim, setActiveDrawAnim] = useState(null)
  const [hasStarted, setHasStarted] = useState(false)
  const [isDiscardMode, setIsDiscardMode] = useState(false)
  const [showIdleCountdown, setShowIdleCountdown] = useState(null)
  const lastActionTimeRef = useRef(Date.now())

  // Max hand limit (Tight Pouch modifier = 4, else 5)
  const maxHandLimit = stageModifier.id === 'tight_pouch' ? 4 : 5

  function resetPlayerActivity() {
    lastActionTimeRef.current = Date.now()
    setShowIdleCountdown(null)
  }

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

  // --- INITIALIZE & START ROUND ---
  function startRound(stairNumber = stair, stageNumber = stage) {
    const currentBoss = getBoss(stairNumber)
    const modifier = getStageModifier(stageNumber)
    const freshDeck = shuffle(createDeck())

    const pHand = freshDeck.slice(0, 3)
    let bHand = freshDeck.slice(3, 6)
    const leadTable = freshDeck[6]
    let remainingDrawer = freshDeck.slice(7)

    if (modifier.id === 'toy_fortress') {
      const toyIndex = remainingDrawer.findIndex(c => c.type === 'Toy')
      if (toyIndex !== -1) {
        bHand.push(remainingDrawer[toyIndex])
        remainingDrawer = [
          ...remainingDrawer.slice(0, toyIndex),
          ...remainingDrawer.slice(toyIndex + 1)
        ]
      }
    }

    let roundDuration = currentBoss.duration
    if (modifier.id === 'blitz_clock') {
      roundDuration = 22
    } else if (modifier.id === 'apex_climax') {
      roundDuration = 25
    }

    bossThinkingRef.current = false
    setStair(stairNumber)
    setStage(stageNumber)
    setTimeLeft(roundDuration)
    timeLeftRef.current = roundDuration
    setPlayerScore(0)
    setBossScore(0)
    playerScoreRef.current = 0
    bossScoreRef.current = 0
    setPlayerHand(pHand)
    setBossHand(bHand)
    setTableCard(leadTable)
    setTablePile([leadTable])
    setDrawer(remainingDrawer)
    setSelectedCardIds([])
    setLastBurned(false)
    setIsDiscardMode(false)
    setScoreBubble(null)
    resetPlayerActivity()
    setPlayerBuffs({ dopamineMultiplier: 1, immuneToZeroDraws: 0, skippedTurns: 0 })
    setBossBuffs({ dopamineMultiplier: 1, immuneToZeroDraws: 0, skippedTurns: 0 })
    setBossDialogue(getBossDialogue(currentBoss.id, 'greet'))
    setTurn('player')
    setIsProcessing(false)
    setModalState(null)
    setShowConfetti(false)
    setIsTimerActive(true)
    setLostStickerInfo(null)

    if (checkInstantWin(pHand)) {
      triggerInstantWin()
    } else if (checkInstantDefeat(pHand)) {
      triggerInstantDefeat()
    }
  }

  useEffect(() => {
    startRound(stair, stage)
    // eslint-disable-next-line
  }, [])

  // --- GLOBAL COUNTDOWN TIMER EFFECT ---
  useEffect(() => {
    if (!hasStarted || !isTimerActive || modalState !== null || gameMode !== 'stairs') return

    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          timeLeftRef.current = 0
          return 0
        }
        const next = prev - 1
        timeLeftRef.current = next
        return next
      })
    }, 1000)

    return () => clearInterval(timer)
  }, [hasStarted, isTimerActive, modalState, gameMode])

  // --- TIME EXPIRED TRIGGER EFFECT ---
  useEffect(() => {
    if (!hasStarted || !isTimerActive || modalState !== null || gameMode !== 'stairs') return

    if (timeLeft <= 0) {
      handleTimeExpired()
    }
    // eslint-disable-next-line
  }, [timeLeft, hasStarted, isTimerActive, modalState, gameMode])

  // --- INACTIVITY TURN TIMER EFFECT ---
  useEffect(() => {
    if (!hasStarted || turn !== 'player' || isProcessing || modalState !== null || gameMode !== 'stairs') {
      setShowIdleCountdown(null)
      return
    }

    lastActionTimeRef.current = Date.now()
    setShowIdleCountdown(null)

    const interval = setInterval(() => {
      const elapsedSec = Math.floor((Date.now() - lastActionTimeRef.current) / 1000)

      if (elapsedSec < 4) {
        setShowIdleCountdown(null)
      } else if (elapsedSec >= 4 && elapsedSec < 9) {
        const remaining = 9 - elapsedSec
        setShowIdleCountdown(remaining)
        sfx.tick()
      } else if (elapsedSec >= 9) {
        clearInterval(interval)
        setShowIdleCountdown(null)
        handlePlayerTurnTimeout()
      }
    }, 400)

    return () => {
      clearInterval(interval)
    }
    // eslint-disable-next-line
  }, [hasStarted, turn, isProcessing, modalState, isDiscardMode, gameMode])

  function handlePlayerTurnTimeout() {
    sfx.fail()
    setPlayerScore(p => {
      const next = Math.max(0, p - 5)
      playerScoreRef.current = next
      return next
    })

    if (isDiscardMode && playerHand.length > maxHandLimit) {
      const non8 = playerHand.filter(c => c.num !== 8)
      const toDiscard = non8.length > 0 ? non8[0] : playerHand[0]
      setPlayerHand(prev => prev.filter(c => c.id !== toDiscard.id))
      setIsDiscardMode(false)
    }

    resetPlayerActivity()
    setSelectedCardIds([])
    showToast('Waktu Giliran Habis! -5 Poin & Giliran Dioper ke Bos!', 1800)
    setTurn('boss')
  }

  function handleTimeExpired() {
    const pScore = playerScoreRef.current
    const bScore = bossScoreRef.current

    if (pScore > bScore) {
      setIsTimerActive(false)
      handleRoundWin(`WAKTU HABIS! Skor kamu (${pScore}) unggul atas Bos (${bScore})!`)
    } else if (bScore > pScore) {
      setIsTimerActive(false)
      handleRoundLoss(`WAKTU HABIS! Skor Bos (${bScore}) unggul atas kamu (${pScore}).`)
    } else {
      // SKOR IMBANG: Berikan perpanjangan waktu +10 detik Sudden Death!
      sfx.stickerTrigger(true)
      showToast('⚔️ SKOR IMBANG! Tambahan Waktu +10 Detik Sudden Death!', 2500)
      setTimeLeft(10)
      timeLeftRef.current = 10
      setIsTimerActive(true)
      setDrawer(prev => {
        if (prev.length === 0) {
          return shuffle(createDeck()).slice(0, 8)
        }
        return prev
      })
    }
  }

  function resolveStalemate(reasonTitle = 'DRAWER HABIS') {
    const pScore = playerScoreRef.current
    const bScore = bossScoreRef.current

    if (pScore > bScore) {
      setIsTimerActive(false)
      handleRoundWin(`${reasonTitle}! Skor akhirmu (${pScore}) lebih tinggi dari Bos (${bScore})!`)
    } else if (bScore > pScore) {
      setIsTimerActive(false)
      handleRoundLoss(`${reasonTitle}! Skor Bos (${bScore}) lebih tinggi dari kamu (${pScore}).`)
    } else {
      sfx.stickerTrigger(true)
      showToast('⚔️ SKOR IMBANG! Tambahan Waktu +10 Detik Sudden Death & Deck Diisi Ulang!', 2500)
      setTimeLeft(10)
      timeLeftRef.current = 10
      setIsTimerActive(true)
      setDrawer(shuffle(createDeck()).slice(0, 8))
    }
  }

  function triggerInstantWin() {
    setIsTimerActive(false)
    setShowConfetti(true)
    sfx.win()
    const instantBonusPoints = 100
    setPlayerScore(p => {
      const next = p + instantBonusPoints
      playerScoreRef.current = next
      return next
    })
    triggerScoreBubble('+100 PTS', '3x Lucky 8 Instant Win!')
    const instantReward = 30
    setCoins(c => c + instantReward)
    setBestStair(b => Math.max(b, stair))
    setBossDialogue(getBossDialogue(boss.id, 'win'))

    if (stage === 10) {
      if (!unlockedArcadeBosses.includes(boss.id)) {
        setUnlockedArcadeBosses(prev => [...prev, boss.id])
      }
    }

    setModalState('instant_win')
  }

  function triggerInstantDefeat() {
    setIsTimerActive(false)
    sfx.fail()
    sacrificeStickerOnLoss()
    setModalState('instant_loss')
  }

  function sacrificeStickerOnLoss() {
    if (ownedStickers && ownedStickers.filter(Boolean).length > 0) {
      const activeList = ownedStickers.filter(Boolean)
      const lostIdx = Math.floor(Math.random() * activeList.length)
      const lost = activeList[lostIdx]
      const remaining = ownedStickers.filter(s => s && s.id !== lost.id)
      setOwnedStickers(remaining)
      setLostStickerInfo(lost)
      sfx.brokenSticker()
    } else {
      setLostStickerInfo(null)
    }
  }

  function handleRoundWin(_customReason = '') {
    setIsTimerActive(false)
    setShowConfetti(true)
    sfx.win()

    const isApex = stageModifier.id === 'apex_climax' || stage === 10
    const scoreCoins = Math.floor(playerScoreRef.current / 5)
    const victoryBonus = isApex ? 20 : 10
    const timeBonus = Math.floor(timeLeftRef.current / 3)
    let totalEarned = Math.max(10, scoreCoins + victoryBonus + timeBonus)
    if (isApex) totalEarned = Math.floor(totalEarned * 1.5)

    setCoins(c => c + totalEarned)
    setCoinBreakdown({ score: scoreCoins, victory: victoryBonus, time: timeBonus, total: totalEarned })
    setBestStair(b => Math.max(b, stair))
    setBossDialogue(getBossDialogue(boss.id, 'win'))

    if (stage === 10) {
      if (!unlockedArcadeBosses.includes(boss.id)) {
        setUnlockedArcadeBosses(prev => [...prev, boss.id])
      }
    }

    setModalState('won')
  }

  function handleRoundLoss(_reason = '') {
    setIsTimerActive(false)
    sfx.fail()
    sacrificeStickerOnLoss()
    setModalState('lost')
  }

  const selectedCards = useMemo(() => {
    return playerHand.filter(c => selectedCardIds.includes(c.id))
  }, [playerHand, selectedCardIds])

  const liveEvaluation = useMemo(() => {
    if (selectedCards.length === 0) return null
    return evaluatePlayedCards(selectedCards, tableCard, playerBuffs)
  }, [selectedCards, tableCard, playerBuffs])

  const playerHasValidMoves = useMemo(() => {
    return hasAnyValidMove(playerHand, tableCard)
  }, [playerHand, tableCard])

  function toggleCardSelection(card) {
    if (turn !== 'player' || isProcessing || modalState !== null) return
    sfx.tick()
    resetPlayerActivity()

    if (isDiscardMode) {
      setSelectedCardIds(prev => (prev.includes(card.id) ? [] : [card.id]))
      return
    }

    setSelectedCardIds(prev =>
      prev.includes(card.id) ? prev.filter(id => id !== card.id) : [...prev, card.id]
    )
  }

  function handleConfirmDiscard(cardToDiscard = null) {
    const card = cardToDiscard || playerHand.find(c => selectedCardIds.includes(c.id))
    if (!card) {
      showToast('Pilih 1 kartu yang ingin kamu buang.', 1200)
      return
    }

    sfx.pop()
    const remainingHand = playerHand.filter(c => c.id !== card.id)
    setPlayerHand(remainingHand)
    setIsDiscardMode(false)
    setSelectedCardIds([])
    resetPlayerActivity()
    showToast(`Membuang [${card.type} ${card.num}].`, 1100)

    if (checkInstantWin(remainingHand)) {
      triggerInstantWin()
      return
    }
    if (checkInstantDefeat(remainingHand)) {
      triggerInstantDefeat()
      return
    }

    setTimeout(() => {
      if (bossBuffs.skippedTurns > 0) {
        setBossBuffs(bb => ({ ...bb, skippedTurns: bb.skippedTurns - 1 }))
        showToast('Giliran Bos diskip! Giliranmu lagi!', 1100)
        setTurn('player')
        setIsProcessing(false)
      } else {
        setTurn('boss')
        setIsProcessing(false)
      }
    }, 200)
  }

  // --- FAST & IMMERSIVE PLAYER PLAY ACTION ---
  async function handlePlayerPlay() {
    if (turn !== 'player' || isProcessing) return
    resetPlayerActivity()

    if (liveEvaluation && liveEvaluation.isValid) {
      setIsProcessing(true)
      sfx.pop()

      // 1. Evaluate Stage Modifiers
      let modifierExtraScore = 0
      let activeMultiplier = liveEvaluation.multiplier

      if (stageModifier.id === 'sugar_rush') {
        const snackCards = selectedCards.filter(c => c.type === 'Snack')
        if (snackCards.length > 0) {
          const snackPoints = snackCards.reduce((acc, c) => acc + Number(c.num), 0)
          modifierExtraScore += snackPoints
        }
      }

      if (stageModifier.id === 'straight_fever' && liveEvaluation.comboName.includes('marbles')) {
        activeMultiplier += 2
      }

      // 2. Evaluate Sticker Passives
      const stickerBonus = evaluatePlayStickers(ownedStickers)
      let finalScoreGain = Math.floor(
        (liveEvaluation.basePoints * activeMultiplier + liveEvaluation.bonusPoints + modifierExtraScore) *
          liveEvaluation.activeDopamineMult +
          stickerBonus.bonusPoints
      )

      if (stickerBonus.isDoubleMultiplier) {
        finalScoreGain *= 2
      }

      // 3. Trigger Snappy Floating Score Bubble above Table
      triggerScoreBubble(`+${finalScoreGain} PTS`, liveEvaluation.comboTitle || null)
      sfx.cardScore(selectedCards.length)

      // 4. Update player score
      setPlayerScore(p => {
        const next = p + finalScoreGain
        playerScoreRef.current = next
        return next
      })

      // 5. Apply special effects from combo & modifiers
      const effects = liveEvaluation.effects
      let nextTableCard = liveEvaluation.newTableCard

      if (stageModifier.id === 'mirror_clash' && selectedCards.some(c => c.type === 'Toy') && nextTableCard) {
        nextTableCard = { ...nextTableCard, type: 'Toy' }
      }

      if (effects.opponentPointPenalty > 0) {
        const actualPenalty = stageModifier.id === 'badluck_storm'
          ? Math.floor(effects.opponentPointPenalty * 1.5)
          : effects.opponentPointPenalty

        setBossScore(bs => {
          const next = Math.max(0, bs - actualPenalty)
          bossScoreRef.current = next
          return next
        })
        setBossDialogue(getBossDialogue(boss.id, 'burned'))
      }

      if (effects.burnTableCard) {
        nextTableCard = null
        setTablePile([])
        setLastBurned(true)
      } else if (effects.resetTable) {
        nextTableCard = null
        setTablePile(prev => [...prev, ...selectedCards])
        setLastBurned(false)
        showToast('Meja di-Reset oleh Badluck 0! Bebas jalan!', 1400)
      } else {
        if (nextTableCard) {
          const others = selectedCards.filter(c => c.id !== nextTableCard.id)
          setTablePile(prev => [...prev, ...others, nextTableCard])
        } else {
          setTablePile(prev => [...prev, ...selectedCards])
        }
        setLastBurned(false)
      }

      if (effects.destroyOpponentBuff) {
        setBossBuffs({ dopamineMultiplier: 1, immuneToZeroDraws: 0, skippedTurns: 0 })
      }

      if (effects.dopamineNextTurnBuff) {
        setPlayerBuffs(pb => ({ ...pb, dopamineMultiplier: 5 }))
        showToast('Dopamine Rush! Buff ×5 Poin giliran depan!', 1400)
      } else {
        if (playerBuffs.dopamineMultiplier > 1) {
          setPlayerBuffs(pb => ({ ...pb, dopamineMultiplier: 1 }))
        }
      }

      if (effects.immuneToZeroDraws > 0) {
        setPlayerBuffs(pb => ({ ...pb, immuneToZeroDraws: 3 }))
        showToast('Magnificent! Kebal Badluck 0 (3x draw)!', 1400)
      }

      if (effects.skipOpponentTurn > 0 && stageModifier.id !== 'starless_night') {
        setBossBuffs(bb => ({ ...bb, skippedTurns: bb.skippedTurns + effects.skipOpponentTurn }))
        showToast('Lucky Skip! Giliran Bos diskip!', 1200)
      }

      if (effects.opponentForceDraw > 0) {
        drawCardsForBoss(effects.opponentForceDraw)
      }

      if (effects.swapOpponentCard && bossHand.length > 0) {
        const validSwapCandidates = bossHand.filter(c => c.num !== 0)
        if (validSwapCandidates.length > 0) {
          const stolen = validSwapCandidates[Math.floor(Math.random() * validSwapCandidates.length)]
          const randomPlayerCard = selectedCards[0]
          setBossHand(bh => [...bh.filter(c => c.id !== stolen.id), randomPlayerCard])
          setPlayerHand(ph => [...ph.filter(c => c.id !== randomPlayerCard.id), stolen])
          showToast(`Tukar kartu! Dapat [${stolen.type} ${stolen.num}]`, 1300)
        }
      }

      // 6. Remove played cards from hand
      const remainingHand = playerHand.filter(c => !selectedCardIds.includes(c.id))
      setPlayerHand(remainingHand)
      setSelectedCardIds([])
      setTableCard(nextTableCard)

      // 7. Check Win/Loss conditions
      if (remainingHand.length === 0) {
        await delay(200)
        handleRoundWin('KARTU HABIS! Kamu menang!')
        setIsProcessing(false)
        return
      }

      if (checkInstantWin(remainingHand)) {
        await delay(200)
        triggerInstantWin()
        setIsProcessing(false)
        return
      }

      if (checkInstantDefeat(remainingHand)) {
        await delay(200)
        triggerInstantDefeat()
        setIsProcessing(false)
        return
      }

      await delay(250)

      // 8. Turn handover
      if (bossBuffs.skippedTurns > 0) {
        setBossBuffs(bb => ({ ...bb, skippedTurns: bb.skippedTurns - 1 }))
        showToast('Giliran Bos diskip! Giliranmu lagi!', 1100)
        setTurn('player')
        setIsProcessing(false)
      } else {
        setTurn('boss')
        setIsProcessing(false)
      }
      return
    }

    if (liveEvaluation && !liveEvaluation.isValid) {
      showToast(liveEvaluation.reason)
      return
    }

    if (drawer.length > 0) {
      handlePlayerDraw()
      return
    }

    if (drawer.length === 0 && !playerHasValidMoves) {
      const bossCanMove = hasAnyValidMove(bossHand, tableCard)
      if (!bossCanMove) {
        resolveStalemate('DRAWER HABIS & TIDAK ADA LANGKAH')
      } else {
        showToast('Drawer habis & tidak ada kartu cocok. Oper ke Bos...', 1200)
        setTurn('boss')
      }
    }
  }

  // --- PLAYER DRAW ACTION ---
  function handlePlayerDraw() {
    if (turn !== 'player' || isProcessing || modalState !== null) return

    if (drawer.length === 0) {
      if (!playerHasValidMoves) {
        const bossCanMove = hasAnyValidMove(bossHand, tableCard)
        if (!bossCanMove) {
          resolveStalemate('DRAWER HABIS & KARTU TERKUNCI')
          return
        }
        showToast('Drawer habis! Mengoper ke Bos...', 1200)
        setTurn('boss')
        return
      } else {
        showToast('Drawer habis! Keluarkan kartu cocok dari tangan.', 1200)
        return
      }
    }

    setIsProcessing(true)
    sfx.cardDraw()
    resetPlayerActivity()

    let { card, remaining } = applyDrawStickers(drawer, true, ownedStickers)

    if (playerBuffs.immuneToZeroDraws > 0 && card && card.num === 0) {
      const nonZeroIdx = remaining.findIndex(c => c.num !== 0)
      if (nonZeroIdx !== -1) {
        const replacement = remaining[nonZeroIdx]
        remaining = [...remaining.slice(0, nonZeroIdx), card, ...remaining.slice(nonZeroIdx + 1)]
        card = replacement
        setPlayerBuffs(pb => ({ ...pb, immuneToZeroDraws: pb.immuneToZeroDraws - 1 }))
        showToast('Magnificent melindungi dari Badluck 0!', 1100)
      }
    }

    if (card) {
      setDrawer(remaining)
      setActiveDrawAnim({ card, isPlayer: true })
    } else {
      setIsProcessing(false)
    }
  }

  function handleDrawAnimationComplete() {
    if (!activeDrawAnim) return
    const { card, isPlayer } = activeDrawAnim
    setActiveDrawAnim(null)

    if (isPlayer) {
      const nextHand = [...playerHand, card]
      setPlayerHand(nextHand)

      if (card.num === 8) {
        const tableBonus = tableCard && tableCard.num > 0 ? tableCard.num : 0
        if (tableBonus > 0) {
          setPlayerScore(p => {
            const next = p + tableBonus
            playerScoreRef.current = next
            return next
          })
          sfx.stickerTrigger(true)
          triggerScoreBubble(`+${tableBonus} PTS`, 'Lucky 8 Bonus!')
        } else {
          sfx.stickerTrigger(true)
          showToast('Mengambil kartu Lucky 8!', 1100)
        }
      } else {
        showToast(`Draw [${card.type} ${card.num}]`, 900)
      }

      if (nextHand.length > maxHandLimit) {
        setIsDiscardMode(true)
        setIsProcessing(false)
        resetPlayerActivity()
        showToast(`Tangan Penuh (${nextHand.length}/${maxHandLimit})! Pilih 1 kartu dibuang.`, 1600)
        return
      }

      if (checkInstantWin(nextHand)) {
        triggerInstantWin()
        setIsProcessing(false)
        return
      }
      if (checkInstantDefeat(nextHand)) {
        triggerInstantDefeat()
        setIsProcessing(false)
        return
      }

      setTimeout(() => {
        if (bossBuffs.skippedTurns > 0) {
          setBossBuffs(bb => ({ ...bb, skippedTurns: bb.skippedTurns - 1 }))
          showToast('Giliran Bos diskip! Giliranmu lagi!', 1100)
          setTurn('player')
          setIsProcessing(false)
        } else {
          setTurn('boss')
          setIsProcessing(false)
        }
      }, 200)
    } else {
      // Boss Draw
      const nextBossHand = [...bossHand, card]

      if (card.num === 8 && tableCard && tableCard.num > 0) {
        const bBonus = tableCard.num
        setBossScore(bs => {
          const next = bs + bBonus
          bossScoreRef.current = next
          return next
        })
        triggerScoreBubble(`+${bBonus} PTS (Bos)`, 'Lucky 8')
      } else {
        showToast(`${boss.name} ambil 1 kartu.`, 900)
      }

      if (nextBossHand.length > maxHandLimit) {
        const discardCard = chooseBossDiscardCard(nextBossHand)
        if (discardCard) {
          const trimmed = nextBossHand.filter(c => c.id !== discardCard.id)
          setBossHand(trimmed)
          showToast(`${boss.name} membuang 1 kartu.`, 1100)
        } else {
          setBossHand(nextBossHand)
        }
      } else {
        setBossHand(nextBossHand)
      }

      setTimeout(() => {
        if (playerBuffs.skippedTurns > 0) {
          setPlayerBuffs(pb => ({ ...pb, skippedTurns: pb.skippedTurns - 1 }))
          showToast('Giliranmu diskip oleh efek lawan!', 1100)
          setTurn('boss')
          setIsProcessing(false)
        } else {
          setTurn('player')
          setIsProcessing(false)
        }
      }, 200)
    }
  }

  function drawCardsForBoss(count = 1) {
    let curDrawer = [...drawer]
    let curBossHand = [...bossHand]
    let lucky8BonusTotal = 0

    for (let i = 0; i < count; i++) {
      if (curDrawer.length === 0) break
      const { card, remaining } = applyDrawStickers(curDrawer, false, ownedStickers)
      if (card) {
        curBossHand.push(card)
        curDrawer = remaining
        if (card.num === 8 && tableCard && tableCard.num > 0) {
          lucky8BonusTotal += tableCard.num
        }
      }
    }

    while (curBossHand.length > maxHandLimit) {
      const discardCard = chooseBossDiscardCard(curBossHand)
      if (discardCard) {
        curBossHand = curBossHand.filter(c => c.id !== discardCard.id)
      } else {
        break
      }
    }

    if (lucky8BonusTotal > 0) {
      setBossScore(bs => {
        const next = bs + lucky8BonusTotal
        bossScoreRef.current = next
        return next
      })
      triggerScoreBubble(`+${lucky8BonusTotal} PTS (Bos)`, 'Lucky 8')
    }

    setBossHand(curBossHand)
    setDrawer(curDrawer)
  }

  // --- SNAPPY BOSS AI TURN EXECUTION ---
  useEffect(() => {
    if (turn !== 'boss' || modalState !== null || gameMode !== 'stairs') return
    if (bossThinkingRef.current) return

    bossThinkingRef.current = true
    setIsProcessing(true)

    const executeBoss = async () => {
      setBossDialogue(`${boss.name} sedang berpikir...`)
      await delay(400)

      const move = calculateBossMove(bossHand, tableCard, bossBuffs, playerBuffs, boss)

      if (move.action === 'play') {
        const { cards, comboResult } = move
        sfx.pop()

        setBossScore(bs => {
          const next = bs + comboResult.finalScore
          bossScoreRef.current = next
          return next
        })
        setBossDialogue(getBossDialogue(boss.id, cards.length > 1 ? 'combo' : 'play'))

        triggerScoreBubble(`+${comboResult.finalScore} PTS (Bos)`, comboResult.comboTitle || null)

        const effects = comboResult.effects
        let nextTable = comboResult.newTableCard

        if (effects.opponentPointPenalty > 0) {
          const actualPenalty = stageModifier.id === 'badluck_storm'
            ? Math.floor(effects.opponentPointPenalty * 1.5)
            : effects.opponentPointPenalty

          setPlayerScore(ps => {
            const next = Math.max(0, ps - actualPenalty)
            playerScoreRef.current = next
            return next
          })
          showToast(`Bos lempar 0! Kamu -${actualPenalty} poin!`, 1400)
        }
        if (effects.burnTableCard) {
          nextTable = null
          setTablePile([])
          setLastBurned(true)
        } else if (effects.resetTable) {
          nextTable = null
          setTablePile(prev => [...prev, ...cards])
          setLastBurned(false)
        } else {
          if (nextTable) {
            const others = cards.filter(c => c.id !== nextTable.id)
            setTablePile(prev => [...prev, ...others, nextTable])
          } else {
            setTablePile(prev => [...prev, ...cards])
          }
          setLastBurned(false)
        }

        if (effects.destroyOpponentBuff) {
          setPlayerBuffs({ dopamineMultiplier: 1, immuneToZeroDraws: 0, skippedTurns: 0 })
        }
        if (effects.skipOpponentTurn > 0 && stageModifier.id !== 'starless_night') {
          setPlayerBuffs(pb => ({ ...pb, skippedTurns: pb.skippedTurns + effects.skipOpponentTurn }))
          showToast('Bos memicu Lucky Skip! Giliranmu diskip!', 1200)
        }

        const remainingBossHand = bossHand.filter(c => !cards.some(played => played.id === c.id))
        setBossHand(remainingBossHand)
        setTableCard(nextTable)

        if (remainingBossHand.length === 0) {
          await delay(250)
          handleRoundLoss('Bos berhasil menghabiskan kartunya lebih dulu!')
          bossThinkingRef.current = false
          setIsProcessing(false)
          return
        }

        if (checkInstantWin(remainingBossHand)) {
          await delay(250)
          handleRoundLoss('Bos mengumpulkan 3 kartu Lucky 8! Bos menang mutlak!')
          bossThinkingRef.current = false
          setIsProcessing(false)
          return
        }

        if (checkInstantDefeat(remainingBossHand)) {
          await delay(250)
          handleRoundWin('Semua kartu Bos tersisa adalah Badluck 0! Bos otomatis kalah!')
          bossThinkingRef.current = false
          setIsProcessing(false)
          return
        }
      } else {
        // Boss draws
        if (drawer.length > 0) {
          sfx.tick()
          const { card, remaining } = applyDrawStickers(drawer, false, ownedStickers)
          if (card) {
            setBossHand(bh => [...bh, card])
            setDrawer(remaining)
            setBossDialogue(getBossDialogue(boss.id, 'draw'))

            if (card.num === 8 && tableCard && tableCard.num > 0) {
              const bBonus = tableCard.num
              setBossScore(bs => {
                const next = bs + bBonus
                bossScoreRef.current = next
                return next
              })
              triggerScoreBubble(`+${bBonus} PTS (Bos)`, 'Lucky 8')
            } else {
              showToast(`${boss.name} ambil 1 kartu.`, 900)
            }
          }
        } else {
          const playerCanMove = hasAnyValidMove(playerHand, tableCard)
          if (!playerCanMove) {
            await delay(250)
            resolveStalemate('DRAWER HABIS & TIDAK ADA LANGKAH')
            bossThinkingRef.current = false
            setIsProcessing(false)
            return
          } else {
            showToast(`Drawer habis! ${boss.name} mengoper giliran.`, 1100)
          }
        }
      }

      await delay(250)

      if (playerBuffs.skippedTurns > 0) {
        setPlayerBuffs(pb => ({ ...pb, skippedTurns: pb.skippedTurns - 1 }))
        showToast('Giliranmu diskip oleh efek lawan!', 1100)
        setTurn('boss')
      } else {
        setTurn('player')
      }

      bossThinkingRef.current = false
      setIsProcessing(false)
    }

    executeBoss()
  }, [turn, modalState, bossHand, tableCard, bossBuffs, playerBuffs, boss, drawer, ownedStickers, playerHand, gameMode])

  function buySticker(sticker) {
    if (coins < sticker.price) {
      showToast('Koin tidak cukup!')
      return
    }
    if (ownedStickers.some(s => s && s.id === sticker.id)) {
      showToast('Sticker sudah dimiliki!')
      return
    }
    if (ownedStickers.filter(Boolean).length >= 5) {
      showToast('Slot sticker penuh (Maksimal 5)!')
      return
    }

    setCoins(c => c - sticker.price)
    setOwnedStickers(prev => [...prev, sticker])
    sfx.coin()
    showToast(`${sticker.name} berhasil dibeli!`)
  }

  function proceedToNextStage() {
    setShopOrigin(null)
    if (stage < STAGE_COUNT_PER_BOSS) {
      const nextStageNum = stage + 1
      setStage(nextStageNum)
      setModalState(null)
      startRound(stair, nextStageNum)
    } else {
      const nextStairNum = stair + 1
      setStair(nextStairNum)
      setStage(1)
      setModalState(null)
      startRound(nextStairNum, 1)
    }
  }

  function retryCurrentStage() {
    setShopOrigin(null)
    setModalState(null)
    startRound(stair, stage)
  }

  return (
    <div className={`bg-[#FFF7ED] min-h-screen flex flex-col w-full max-w-[440px] mx-auto relative overflow-x-hidden select-none ${hasStarted ? 'pb-16' : ''}`}>
      <style>{`@import url('https://fonts.googleapis.com/css2?family=Nunito+Sans:wght@700;800;900&family=Plus+Jakarta+Sans:wght@500;700&family=JetBrains+Mono:wght@700;800&display=swap');`}</style>

      {/* Main Menu Screen */}
      <AnimatePresence>
        {!hasStarted && (
          <MainMenuScreen
            bestStair={bestStair}
            coins={coins}
            stair={stair}
            stage={stage}
            ownedStickers={ownedStickers}
            unlockedArcadeBosses={unlockedArcadeBosses}
            onStartStairExplore={() => {
              setGameMode('stairs')
              setHasStarted(true)
              startRound(stair, stage)
            }}
            onStartArcade={() => {
              setGameMode('arcade')
              setHasStarted(true)
            }}
            onOpenHelp={() => setModalState('help')}
            onOpenShop={() => {
              setShopOrigin('menu')
              setModalState('shop')
            }}
            onResetProgress={() => {
              setStair(1)
              setStage(1)
              setGameMode('stairs')
              setHasStarted(true)
              startRound(1, 1)
            }}
          />
        )}
      </AnimatePresence>

      {/* Gameplay Elements: Only rendered when game is active */}
      {hasStarted && (
        <>
          {/* Confetti Particle Burst */}
          <AnimatePresence>
            {showConfetti && <Confetti count={45} />}
          </AnimatePresence>

          {/* 1. TOP HEADER NAVBAR */}
          <header className="sticky top-0 z-40 bg-[#FFF7ED]/95 backdrop-blur-md pt-2 px-3 pb-1">
        <div className="clay-nav py-1.5 px-3 shadow-md flex items-center justify-between">
          <div className="flex items-center gap-2">
            {/* Exit to Main Menu Button */}
            <button
              onClick={() => setModalState('exit_confirm')}
              title="Keluar ke Menu Utama"
              className="w-9 h-9 rounded-2xl bg-[#FFF8F0] border border-[#F3D8C7] flex items-center justify-center text-[#5C4A3D] active:scale-90 shadow-sm hover:bg-rose-50 transition-all shrink-0"
            >
              <Icon name="home" size={19} className="text-[#5C4A3D]" />
            </button>

            <div>
              <div className="flex items-center gap-1.5 leading-none">
                <span className="font-black text-lg tracking-tight text-[#5C4A3D]" style={{ fontFamily: 'Nunito Sans' }}>
                  POCI
                </span>
                {gameMode === 'stairs' ? (
                  <span className="text-[10px] font-black bg-[#ff8fa3] text-white px-2 py-0.5 rounded-full shadow-sm">
                    {stair > 9 ? 'ENDLESS' : `STAIR ${stair}/9`}
                  </span>
                ) : (
                  <span className="text-[10px] font-black bg-[#8B5CF6] text-white px-2 py-0.5 rounded-full shadow-sm">
                    ARCADE
                  </span>
                )}
              </div>
              <span className="text-[10px] text-[#877274] font-bold">
                {gameMode === 'stairs' ? `Stage ${stage}/10` : 'Target Score Mode'}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            {/* Mode Switcher Toggle Button */}
            <button
              onClick={() => setGameMode(m => (m === 'stairs' ? 'arcade' : 'stairs'))}
              title="Ganti Mode Permainan (Tangga / Arcade)"
              className={`px-2.5 py-1 rounded-full text-[10px] font-black flex items-center gap-1 shadow-sm transition-all
                ${
                  gameMode === 'arcade'
                    ? 'bg-[#8B5CF6] text-white'
                    : 'bg-[#FFF8F0] border border-[#F3D8C7] text-[#5C4A3D]'
                }`}
            >
              <Icon name={gameMode === 'arcade' ? 'casino' : 'stairs'} size={14} />
              <span>{gameMode === 'arcade' ? 'Arcade' : 'Tangga'}</span>
            </button>

            {/* Coins Counter */}
            <div className="flex items-center clay-pill-amber px-2.5 py-1 gap-1 shadow-sm">
              <Icon name="monetization_on" size={14} className="text-[#795b34]" />
              <span className="font-extrabold text-xs text-[#795b34]" style={{ fontFamily: 'JetBrains Mono' }}>
                {coins}
              </span>
            </div>

            {/* Shop Button */}
            <button
              onClick={() => {
                setShopOrigin(gameMode === 'arcade' ? 'arcade' : 'gameplay')
                setModalState('shop')
              }}
              title="Buka Toko Sticker"
              className="w-8 h-8 clay-btn rounded-full flex items-center justify-center active:scale-90 shadow-sm"
            >
              <Icon name="storefront" size={16} className="text-[#544244]" />
            </button>

            {/* Help Button */}
            <button
              onClick={() => setModalState('help')}
              title="Panduan Bermain"
              className="w-8 h-8 clay-btn rounded-full flex items-center justify-center active:scale-90 shadow-sm"
            >
              <Icon name="help" size={16} className="text-[#544244]" />
            </button>
          </div>
        </div>
      </header>

      {/* 2. MODE RENDERER */}
      {gameMode === 'arcade' ? (
        <ArcadeModeArena
          unlockedBossIds={unlockedArcadeBosses}
          _coins={coins}
          setCoins={setCoins}
          ownedStickers={ownedStickers}
          stair={stair}
          stage={stage}
          onOpenShop={() => {
            setShopOrigin('arcade')
            setModalState('shop')
          }}
          onExitToMenu={() => {
            setHasStarted(false)
            setGameMode('stairs')
          }}
          onExitToStairs={() => {
            setHasStarted(false)
            setGameMode('stairs')
          }}
        />
      ) : (
        /* MAIN STAIRS ADVENTURE GAMEPLAY CONTAINER */
        <main className="flex-1 flex flex-col gap-2 relative px-1 pt-1">
          {/* Background Dot Texture */}
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              backgroundImage: 'radial-gradient(circle at center, rgba(155,64,83,0.06) 1.2px, transparent 1.2px)',
              backgroundSize: '22px 22px'
            }}
          />

          {/* STAGE MODIFIER BANNER */}
          <div className="mx-3 bg-[#FFFDF8] border border-[#F3D8C7] rounded-2xl px-3 py-1.5 flex items-center justify-between shadow-sm z-10 relative">
            <div className="flex items-center gap-2 min-w-0">
              <div
                className="w-6 h-6 rounded-full flex items-center justify-center text-white shrink-0 shadow-sm"
                style={{ backgroundColor: stageModifier.color }}
              >
                <Icon name={stageModifier.icon} size={14} />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="text-[10px] font-black text-white px-1.5 py-0.2 rounded-full" style={{ backgroundColor: stageModifier.color }}>
                    {stageModifier.badge}
                  </span>
                  <span className="text-[11px] font-black text-[#5C4A3D] truncate" style={{ fontFamily: 'Nunito Sans' }}>
                    {stageModifier.name}
                  </span>
                </div>
                <div className="text-[9px] font-bold text-[#877274] truncate">
                  {stageModifier.desc}
                </div>
              </div>
            </div>

            <div className="text-[10px] font-black text-[#795b34] bg-[#FFE480] px-2 py-0.5 rounded-full shrink-0 ml-1">
              Max {maxHandLimit} Kartu
            </div>
          </div>

          {/* BOSS STATUS WIDGET */}
          <div className="mx-3 bg-gradient-to-r from-[#9b4053] to-[#c86b85] rounded-[24px] px-3.5 py-2 flex items-center gap-3 shadow-[0_8px_20px_-2px_rgba(155,64,83,0.35)] z-10 relative text-white">
            <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center shrink-0 shadow-inner p-1">
              <BossAvatar id={boss.id} className="w-full h-full" />
            </div>

            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between">
                <div className="text-[11px] font-black opacity-95 tracking-wide uppercase truncate" style={{ fontFamily: 'Nunito Sans' }}>
                  {boss.title.toUpperCase()} ({boss.name.toUpperCase()})
                </div>
                <div className="flex items-center gap-1 bg-black/30 px-2 py-0.5 rounded-full shrink-0 ml-1">
                  <span className="text-[9px] font-bold">Skor Bos:</span>
                  <span className="font-extrabold text-xs text-[#FFD93D]" style={{ fontFamily: 'JetBrains Mono' }}>
                    {bossScore}
                  </span>
                </div>
              </div>

              {/* Boss Dialogue Pill */}
              <div className="mt-1 bg-black/25 rounded-full px-3 py-1 text-[11px] font-bold leading-tight truncate text-white/95 border border-white/10 shadow-inner">
                {bossDialogue || boss.greeting}
              </div>
            </div>
          </div>

          {/* BOSS HAND CARDS */}
          <div className="px-3 flex justify-center items-center gap-2.5 z-10 relative min-h-[95px]">
            {bossHand.map((c, i) => (
              <motion.div
                key={c.id || i}
                initial={{ scale: 0.8, y: -10, opacity: 0 }}
                animate={{ scale: 1, y: 0, opacity: 1 }}
                transition={{ type: 'spring', damping: 20, stiffness: 350 }}
                className="w-[72px] sm:w-[80px] aspect-[0.68] rounded-[22px] shadow-md overflow-hidden shrink-0"
              >
                <CardArt isBack={true} />
              </motion.div>
            ))}
          </div>

          {/* PLAYMAT TABLE ARENA WITH FLOATING SCORE BUBBLE */}
          <TableArena
            tableCard={tableCard}
            tablePile={tablePile}
            drawerCount={drawer.length}
            timeLeft={timeLeft}
            totalTime={stageModifier.id === 'blitz_clock' ? 22 : stageModifier.id === 'apex_climax' ? 25 : boss.duration}
            turn={turn}
            onDrawCard={handlePlayerDraw}
            canDraw={turn === 'player' && !isProcessing}
            lastBurned={lastBurned}
            isProcessing={isProcessing}
            scoreBubble={scoreBubble}
          />

          {/* SHOT CLOCK & DISCARD MODE BANNERS */}
          <AnimatePresence>
            {turn === 'player' && !isProcessing && showIdleCountdown !== null && !isDiscardMode && (
              <motion.div
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.15 }}
                className="mx-3 bg-gradient-to-r from-[#EF4444] via-[#DC2626] to-[#EF4444] text-white px-3 py-1 rounded-full text-[11px] font-black shadow-lg flex items-center justify-between z-20 relative border border-white/40"
              >
                <div className="flex items-center gap-1.5">
                  <Icon name="timer" size={15} className="text-white animate-spin" />
                  <span>Waktu Pikir: Cepat Ambil/Mainkan!</span>
                </div>
                <div className="bg-black/30 px-2 py-0.5 rounded-full text-xs font-black">
                  {showIdleCountdown}s (-5 Pt)
                </div>
              </motion.div>
            )}

            {isDiscardMode && (
              <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                className="mx-3 bg-[#DC2626] text-white px-3.5 py-2 rounded-2xl text-[11px] font-black shadow-xl flex items-center justify-between z-20 relative border-2 border-white/50"
              >
                <div className="flex items-center gap-2">
                  <Icon name="delete_sweep" size={22} className="text-white shrink-0" />
                  <div>
                    <div className="leading-tight">Tangan Penuh ({playerHand.length}/{maxHandLimit})!</div>
                    <div className="text-[10px] font-medium opacity-90">Pilih 1 kartu untuk dibuang</div>
                  </div>
                </div>

                {selectedCardIds.length === 1 ? (
                  <motion.button
                    whileTap={{ scale: 0.92 }}
                    onClick={() => handleConfirmDiscard()}
                    className="bg-white text-[#DC2626] px-3.5 py-1.5 rounded-full text-xs font-black shadow-md cursor-pointer hover:bg-red-50 flex items-center gap-1"
                  >
                    <Icon name="delete" size={14} className="text-[#DC2626]" />
                    <span>Buang</span>
                  </motion.button>
                ) : (
                  <span className="bg-black/30 px-2.5 py-1 rounded-full text-[10px] opacity-80">
                    Ketuk Kartu
                  </span>
                )}
              </motion.div>
            )}
          </AnimatePresence>

          {/* CENTER ACTION BUTTON */}
          {!isDiscardMode && (
            <div className="flex justify-center z-20 relative px-3">
              <motion.button
                whileTap={{ scale: 0.94 }}
                onClick={handlePlayerPlay}
                disabled={turn !== 'player' || isProcessing}
                className={`min-w-[160px] px-4 h-10 font-black text-xs sm:text-sm flex items-center justify-center gap-1 shadow-md transition-all
                  ${
                    turn === 'player' && liveEvaluation && liveEvaluation.isValid && !isProcessing
                      ? 'clay-btn-pink text-white cursor-pointer ring-2 ring-[#FFD6A5]'
                      : turn === 'player' && drawer.length > 0 && !isProcessing
                      ? 'clay-btn-yellow text-[#4A4E00] cursor-pointer'
                      : turn === 'player' && drawer.length === 0 && !playerHasValidMoves
                      ? 'clay-btn-amber text-[#795b34] cursor-pointer'
                      : 'clay-btn-cyan opacity-90 cursor-default'
                  }`}
              >
                <span>
                  {turn === 'boss'
                    ? `${boss.name} Bermain...`
                    : liveEvaluation && liveEvaluation.isValid
                    ? `Play (+${liveEvaluation.finalScore} pt)`
                    : drawer.length > 0
                    ? 'Ambil Kartu (Draw)'
                    : !playerHasValidMoves
                    ? 'Tentukan Pemenang'
                    : 'Pilih Kartu di Tangan'}
                </span>
              </motion.button>
            </div>
          )}

          {/* PLAYER HAND CARDS */}
          <div className="px-2 flex flex-col gap-1 z-10 relative">
            <div className="flex gap-2.5 overflow-x-auto pt-7 pb-3 px-3 justify-center items-center min-h-[160px]">
              <AnimatePresence>
                {playerHand.map(card => {
                  const isSelected = selectedCardIds.includes(card.id)
                  return (
                    <motion.div
                      key={card.id}
                      onClick={() => toggleCardSelection(card)}
                      whileTap={{ scale: 0.94 }}
                      animate={isSelected ? { y: -18, scale: 1.06 } : { y: 0, scale: 1 }}
                      transition={{ type: 'spring', damping: 20, stiffness: 350 }}
                      className={`w-[78px] sm:w-[88px] aspect-[0.68] rounded-[22px] cursor-pointer relative shrink-0 overflow-hidden transition-all
                        ${
                          isSelected
                            ? isDiscardMode
                              ? 'ring-4 ring-[#EF4444] shadow-[0_0_20px_rgba(239,68,68,0.6)]'
                              : 'ring-4 ring-[#FF8FA3] shadow-xl'
                            : 'shadow-md'
                        }`}
                    >
                      <CardArt type={card.type} num={card.num} />
                    </motion.div>
                  )
                })}
              </AnimatePresence>
            </div>

            {/* Live Selection Hint / Player Score Bar */}
            <div className="flex justify-between items-center px-3 text-[11px] font-extrabold text-[#877274]">
              <div className="flex items-center gap-1.5">
                <span className="text-[#5C4A3D] font-black">
                  {isDiscardMode ? 'Pilih 1 kartu yang dibuang' : `Skormu: ${playerScore}`}
                </span>
                {!isDiscardMode && playerBuffs.dopamineMultiplier > 1 && (
                  <span className="bg-[#FF8FA3] text-white px-1.5 py-0.2 rounded-full text-[9px] font-black">
                    ×5 BUFF
                  </span>
                )}
                {!isDiscardMode && playerBuffs.immuneToZeroDraws > 0 && (
                  <span className="bg-[#10B981] text-white px-1.5 py-0.5 rounded-full text-[9px] font-black flex items-center gap-0.5">
                    <Icon name="shield" size={11} className="text-white" />
                    <span>{playerBuffs.immuneToZeroDraws}x</span>
                  </span>
                )}
              </div>

              {selectedCardIds.length > 0 && (
                <button
                  onClick={() => {
                    setSelectedCardIds([])
                    resetPlayerActivity()
                  }}
                  className="text-[#e11d48] font-black underline hover:opacity-80 cursor-pointer"
                >
                  Batal Pilih
                </button>
              )}
            </div>
          </div>

          {/* FLOATING TOAST NOTIFICATION */}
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

          {/* 3D CARD DRAW FLIP ANIMATION OVERLAY */}
          <AnimatePresence>
            {activeDrawAnim && (
              <DrawCardFlipAnimation
                card={activeDrawAnim.card}
                isPlayer={activeDrawAnim.isPlayer}
                onComplete={handleDrawAnimationComplete}
              />
            )}
          </AnimatePresence>
        </main>
      )}

      {/* 3. BOTTOM FOOTER BAR (Sticker Shelf) */}
      <footer className="fixed bottom-0 inset-x-0 z-40 clay-footer max-w-[440px] mx-auto py-2.5 px-4 flex items-center justify-between">
        <span className="text-[11px] font-black text-[#877274] tracking-wider uppercase" style={{ fontFamily: 'Nunito Sans' }}>
          STICKER ({ownedStickers.filter(Boolean).length}/5)
        </span>

        {/* 5 Circular Sticker Slots */}
        <div className="flex gap-2 items-center">
          {[0, 1, 2, 3, 4].map(idx => {
            const sticker = ownedStickers[idx]
            return sticker ? (
              <motion.button
                key={sticker.id}
                whileTap={{ scale: 0.9 }}
                onClick={() => setInspectedSticker(sticker)}
                title={sticker.name}
                className="w-9 h-9 clay-sticker-circle flex items-center justify-center p-1.5 relative shadow-sm"
              >
                <StickerArt id={sticker.id} className="w-full h-full" />
              </motion.button>
            ) : (
              <button
                key={`empty-circle-${idx}`}
                onClick={() => {
                  setShopOrigin(gameMode === 'arcade' ? 'arcade' : 'gameplay')
                  setModalState('shop')
                }}
                className="w-9 h-9 clay-slot-empty-circle flex items-center justify-center text-[#877274] active:scale-95"
              >
                <span className="material-symbols-outlined text-[15px]">add</span>
              </button>
            )
          })}
        </div>
      </footer>
      </>
    )}

      {/* 4. MODALS: ROUND WON / LOST / SHOP / HELP */}
      <AnimatePresence>
        {/* A. ROUND WON MODAL */}
        {modalState === 'won' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.8, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              className="bg-white w-full max-w-[360px] rounded-[32px] p-6 flex flex-col items-center text-center shadow-2xl border-4 border-[#A8E6CF]"
            >
              <img src="/text/you_win.svg" alt="You Win" className="h-16 mb-2 object-contain" />
              <h2 className="text-xl font-black text-[#5C4A3D]" style={{ fontFamily: 'Nunito Sans' }}>
                {stage === 10 ? `Stair ${stair} Tuntas! 🏆` : `Stage ${stage}/10 Selesai!`}
              </h2>
              <p className="text-xs font-bold text-[#877274] mt-0.5">
                Skor akhir: <span className="text-[#074d3c] font-black">{playerScore}</span> vs Bos: <span className="font-bold">{bossScore}</span>
              </p>

              {/* Reward Breakdown Box */}
              <div className="w-full my-3 bg-[#FFFDF5] border border-[#F3D8C7] rounded-2xl p-3 flex flex-col gap-1.5 shadow-sm text-left">
                <div className="flex justify-between items-center text-xs font-bold text-[#5C4A3D]">
                  <span className="flex items-center gap-1">
                    <Icon name="workspace_premium" size={14} className="text-[#D97706]" />
                    <span>Bonus Menang:</span>
                  </span>
                  <span className="font-black text-[#074d3c]">+{coinBreakdown.victory} Koin</span>
                </div>
                <div className="flex justify-between items-center text-xs font-bold text-[#5C4A3D]">
                  <span className="flex items-center gap-1">
                    <Icon name="monetization_on" size={14} className="text-[#D97706]" />
                    <span>Konversi Skor ({playerScore} pt):</span>
                  </span>
                  <span className="font-black text-[#074d3c]">+{coinBreakdown.score} Koin</span>
                </div>
                {coinBreakdown.time > 0 && (
                  <div className="flex justify-between items-center text-xs font-bold text-[#5C4A3D]">
                    <span className="flex items-center gap-1">
                      <Icon name="timer" size={14} className="text-[#D97706]" />
                      <span>Sisa Waktu Cepat:</span>
                    </span>
                    <span className="font-black text-[#074d3c]">+{coinBreakdown.time} Koin</span>
                  </div>
                )}
                <div className="pt-1.5 border-t border-[#F3D8C7] flex justify-between items-center text-xs font-black text-[#795b34]">
                  <span>Total Koin Didapat:</span>
                  <span className="text-sm font-extrabold text-[#b45309]" style={{ fontFamily: 'JetBrains Mono' }}>
                    +{coinBreakdown.total} Koin
                  </span>
                </div>
              </div>

              {stage === 10 && (
                <div className="w-full mb-2 bg-[#F5F3FF] border-2 border-[#8B5CF6] rounded-2xl p-2.5 flex items-center gap-2 text-left">
                  <Icon name="casino" size={24} className="text-[#8B5CF6] shrink-0" />
                  <div>
                    <div className="text-xs font-black text-[#6D28D9]">MODE ARCADE TERBUKA!</div>
                    <div className="text-[10px] font-bold text-[#7C3AED]">
                      Kamu membuka Arcade Mode untuk {boss.name}!
                    </div>
                  </div>
                </div>
              )}

              <div className="w-full flex flex-col gap-2 mt-1">
                <button
                  onClick={() => {
                    setShopOrigin('won')
                    setModalState('shop')
                  }}
                  className="w-full h-11 rounded-full clay-btn-amber text-[#795b34] font-black text-xs sm:text-sm flex items-center justify-center gap-1.5 shadow-md active:scale-95 transition-all"
                >
                  <Icon name="storefront" size={18} className="text-[#795b34]" />
                  <span>Buka Toko Sticker</span>
                </button>

                <button
                  onClick={proceedToNextStage}
                  className="w-full h-11 rounded-full clay-btn-pink text-white font-black text-xs sm:text-sm flex items-center justify-center gap-1.5 shadow-md active:scale-95 transition-all"
                >
                  <span>
                    {stage < 10
                      ? `Lanjut ke Stage ${stage + 1}/10`
                      : `Lanjut ke Stair ${stair + 1} (Bos Baru)`}
                  </span>
                  <Icon name="arrow_forward" size={18} className="text-white" />
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}

        {/* B. INSTANT WIN MODAL */}
        {modalState === 'instant_win' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.8, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              className="bg-white w-full max-w-[360px] rounded-[32px] p-6 flex flex-col items-center text-center shadow-2xl border-4 border-[#FFD93D]"
            >
              <Icon name="stars" size={48} className="text-[#F59E0B] animate-spin" />
              <h2 className="text-xl font-black text-[#5C4A3D] mt-2" style={{ fontFamily: 'Nunito Sans' }}>
                INSTANT WIN! 🏆
              </h2>
              <p className="text-xs font-bold text-[#877274] mt-1">
                Kamu berhasil mengumpulkan <b className="text-[#D97706]">3 kartu Lucky 8</b>! Kemenangan mutlak dewa hoki!
              </p>

              {/* Bonus Breakdown Box */}
              <div className="w-full my-3 bg-[#FFFDF5] border border-[#F3D8C7] rounded-2xl p-3 flex flex-col gap-1.5 shadow-sm text-left">
                <div className="flex justify-between items-center text-xs font-bold text-[#5C4A3D]">
                  <span className="flex items-center gap-1">
                    <Icon name="military_tech" size={16} className="text-[#D97706]" />
                    <span>Bonus Skor Instant:</span>
                  </span>
                  <span className="font-black text-[#059669]">+100 Poin</span>
                </div>
                <div className="flex justify-between items-center text-xs font-bold text-[#5C4A3D]">
                  <span className="flex items-center gap-1">
                    <Icon name="monetization_on" size={16} className="text-[#D97706]" />
                    <span>Hadiah Koin Hoki:</span>
                  </span>
                  <span className="font-black text-[#059669]">+30 Koin</span>
                </div>
                <div className="pt-1.5 border-t border-[#F3D8C7] flex justify-between items-center text-xs font-black text-[#795b34]">
                  <span>Total Skormu:</span>
                  <span className="text-sm font-extrabold text-[#b45309]" style={{ fontFamily: 'JetBrains Mono' }}>
                    {playerScore} PTS
                  </span>
                </div>
              </div>

              {stage === 10 && (
                <div className="w-full mb-2 bg-[#F5F3FF] border-2 border-[#8B5CF6] rounded-2xl p-2.5 flex items-center gap-2 text-left">
                  <Icon name="casino" size={24} className="text-[#8B5CF6] shrink-0" />
                  <div>
                    <div className="text-xs font-black text-[#6D28D9]">MODE ARCADE TERBUKA!</div>
                    <div className="text-[10px] font-bold text-[#7C3AED]">
                      Kamu membuka Arcade Mode untuk {boss.name}!
                    </div>
                  </div>
                </div>
              )}

              <div className="w-full flex flex-col gap-2 mt-1">
                <button
                  onClick={() => {
                    setShopOrigin('won')
                    setModalState('shop')
                  }}
                  className="w-full h-11 rounded-full clay-btn-amber text-[#795b34] font-black text-xs sm:text-sm flex items-center justify-center gap-1.5 shadow-md active:scale-95 transition-all"
                >
                  <Icon name="storefront" size={18} className="text-[#795b34]" />
                  <span>Buka Toko Sticker</span>
                </button>

                <button
                  onClick={proceedToNextStage}
                  className="w-full h-12 rounded-full clay-btn-pink text-white font-black text-sm flex items-center justify-center gap-1.5 shadow-md active:scale-95 transition-all"
                >
                  <span>
                    {stage < 10
                      ? `Lanjut ke Stage ${stage + 1}/10`
                      : `Lanjut ke Stair ${stair + 1} (Bos Baru)`}
                  </span>
                  <Icon name="arrow_forward" size={20} className="text-white" />
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}

        {/* C. ROUND LOST MODAL WITH HIGH STAKES STICKER LOSS */}
        {modalState === 'lost' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.8, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              className="bg-white w-full max-w-[360px] rounded-[32px] p-6 flex flex-col items-center text-center shadow-2xl border-4 border-[#FF8FA3]"
            >
              <img src="/text/youu_lose.svg" alt="You Lose" className="h-16 mb-2 object-contain" />
              <h2 className="text-xl font-black text-[#5C4A3D]" style={{ fontFamily: 'Nunito Sans' }}>
                Gagal di Stage {stage}/10
              </h2>
              <p className="text-xs font-bold text-[#877274] mt-0.5">
                Skor akhir: <span className="font-black">{playerScore}</span> vs Bos: <span className="font-bold">{bossScore}</span>
              </p>

              {lostStickerInfo ? (
                <div className="w-full my-3 bg-[#FEF2F2] border-2 border-[#EF4444] rounded-2xl p-3 flex items-center gap-2.5 text-left shadow-sm">
                  <div className="w-10 h-10 bg-red-100 rounded-full flex items-center justify-center shrink-0 border border-red-300">
                    <Icon name="heart_broken" size={22} className="text-[#DC2626]" />
                  </div>
                  <div>
                    <div className="text-xs font-black text-[#DC2626]">
                      HUKUMAN: 1 STICKER HILANG!
                    </div>
                    <div className="text-[11px] font-bold text-[#991B1B]">
                      Stiker <span className="font-extrabold">[{lostStickerInfo.name}]</span> pecah menjadi debu karena kekalahan!
                    </div>
                  </div>
                </div>
              ) : (
                <div className="w-full my-2 text-[11px] font-bold text-[#877274]">
                  Kamu tidak memiliki stiker aktif yang hilang.
                </div>
              )}

              <div className="w-full flex flex-col gap-2 mt-2">
                <button
                  onClick={() => {
                    setShopOrigin('lost')
                    setModalState('shop')
                  }}
                  className="w-full h-11 rounded-full clay-btn-amber text-[#795b34] font-black text-xs flex items-center justify-center gap-1.5 shadow-md active:scale-95 transition-all"
                >
                  <Icon name="storefront" size={16} />
                  <span>Beli Sticker Baru di Toko</span>
                </button>

                <button
                  onClick={retryCurrentStage}
                  className="w-full h-11 rounded-full clay-btn-pink text-white font-black text-xs flex items-center justify-center gap-1.5 shadow-md active:scale-95 transition-all"
                >
                  <Icon name="replay" size={16} />
                  <span>Coba Lagi Stage {stage}</span>
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}

        {/* D. INSTANT LOSS */}
        {modalState === 'instant_loss' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.8, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              className="bg-white w-full max-w-[360px] rounded-[32px] p-6 flex flex-col items-center text-center shadow-2xl border-4 border-[#7C3AED]"
            >
              <Icon name="sentiment_very_dissatisfied" size={48} className="text-[#7C3AED]" />
              <h2 className="text-xl font-black text-[#5C4A3D] mt-2" style={{ fontFamily: 'Nunito Sans' }}>
                KUTUKAN BADLUCK 0!
              </h2>
              <p className="text-xs font-bold text-[#877274] mt-1">
                Semua kartu tersisa di tanganmu adalah kartu Badluck 0! Kamu otomatis kalah ronde ini.
              </p>

              {lostStickerInfo && (
                <div className="w-full my-3 bg-[#FEF2F2] border-2 border-[#EF4444] rounded-2xl p-2.5 text-left text-xs font-bold text-[#DC2626]">
                  Stiker [{lostStickerInfo.name}] hilang akibat kutukan!
                </div>
              )}

              <div className="w-full flex flex-col gap-2 mt-4">
                <button
                  onClick={() => {
                    setShopOrigin('lost')
                    setModalState('shop')
                  }}
                  className="w-full h-11 rounded-full clay-btn-amber text-[#795b34] font-black text-xs flex items-center justify-center gap-1.5 shadow-md active:scale-95 transition-all"
                >
                  <Icon name="storefront" size={16} />
                  <span>Beli Sticker Baru di Toko</span>
                </button>

                <button
                  onClick={retryCurrentStage}
                  className="w-full h-12 rounded-full clay-btn-pink text-white font-black text-sm flex items-center justify-center gap-1.5 shadow-md active:scale-95 transition-all"
                >
                  <Icon name="replay" size={20} className="text-white" />
                  <span>Ulangi Stage {stage}</span>
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}

        {/* E. STICKER SHOP MODAL */}
        {modalState === 'shop' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.8, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              className="bg-white w-full max-w-[390px] rounded-[32px] p-5 flex flex-col gap-3 shadow-2xl border-2 border-[#F3D8C7] max-h-[85vh] overflow-y-auto"
            >
              <div className="flex justify-between items-center pb-2 border-b border-[#F3D8C7]">
                <div className="flex items-center gap-2">
                  <Icon name="storefront" size={24} className="text-[#FF8FA3]" />
                  <div>
                    <h2 className="text-base font-black text-[#5C4A3D]" style={{ fontFamily: 'Nunito Sans' }}>
                      Toko Sticker
                    </h2>
                    <span className="text-[10px] text-[#877274] font-bold">Bangun Build Pasif Karaktermu</span>
                  </div>
                </div>

                <div className="clay-pill-amber px-3 py-1 flex items-center gap-1 shadow-sm">
                  <Icon name="monetization_on" size={16} className="text-[#795b34]" />
                  <span className="font-extrabold text-xs text-[#795b34]" style={{ fontFamily: 'JetBrains Mono' }}>
                    {coins}
                  </span>
                </div>
              </div>

              {/* Sticker List */}
              <div className="flex flex-col gap-2">
                {STICKERS.map(s => {
                  const isOwned = ownedStickers.some(owned => owned && owned.id === s.id)
                  const canAfford = coins >= s.price

                  return (
                    <div
                      key={s.id}
                      className="bg-[#FFFDF8] border border-[#F3D8C7] rounded-2xl p-2.5 flex items-center gap-3 shadow-sm"
                    >
                      <div className="w-12 h-12 clay-sticker-circle flex items-center justify-center p-1 shrink-0">
                        <StickerArt id={s.id} className="w-full h-full" />
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between">
                          <span className="font-black text-xs text-[#5C4A3D]">{s.name}</span>
                          <span className="font-extrabold text-xs text-[#795b34]" style={{ fontFamily: 'JetBrains Mono' }}>
                            ${s.price}
                          </span>
                        </div>
                        <p className="text-[10px] font-bold text-[#877274] leading-tight mt-0.5">
                          {s.desc}
                        </p>
                      </div>

                      <button
                        onClick={() => buySticker(s)}
                        disabled={isOwned || !canAfford}
                        className={`px-3 py-1.5 rounded-full text-[10px] font-black shrink-0 transition-all
                          ${
                            isOwned
                              ? 'bg-[#E5E7EB] text-[#9CA3AF] cursor-not-allowed'
                              : canAfford
                              ? 'clay-btn-amber text-[#795b34] cursor-pointer active:scale-95'
                              : 'bg-[#E5E7EB] text-[#9CA3AF] cursor-not-allowed'
                          }`}
                      >
                        {isOwned ? 'Milikmu' : 'Beli'}
                      </button>
                    </div>
                  )
                })}
              </div>

              <div className="pt-2 border-t border-[#F3D8C7] flex flex-col gap-2">
                {shopOrigin === 'won' ? (
                  <>
                    <button
                      onClick={proceedToNextStage}
                      className="w-full h-11 rounded-full clay-btn-pink text-white font-black text-xs sm:text-sm flex items-center justify-center gap-1.5 shadow-md active:scale-95 transition-all"
                    >
                      <span>
                        {stage < STAGE_COUNT_PER_BOSS
                          ? `Lanjut ke Stage ${stage + 1}/10`
                          : `Lanjut ke Stair ${stair + 1} (Bos Baru)`}
                      </span>
                      <Icon name="arrow_forward" size={18} className="text-white" />
                    </button>
                    <button
                      onClick={() => setModalState('won')}
                      className="w-full h-9 rounded-full bg-[#FFF8F0] border border-[#F3D8C7] text-[#877274] font-bold text-xs flex items-center justify-center gap-1 active:scale-95"
                    >
                      <Icon name="arrow_back" size={14} />
                      <span>Kembali ke Ringkasan Kemenangan</span>
                    </button>
                  </>
                ) : shopOrigin === 'lost' ? (
                  <>
                    <button
                      onClick={retryCurrentStage}
                      className="w-full h-11 rounded-full clay-btn-pink text-white font-black text-xs sm:text-sm flex items-center justify-center gap-1.5 shadow-md active:scale-95 transition-all"
                    >
                      <Icon name="replay" size={18} className="text-white" />
                      <span>Ulangi Stage {stage}/10</span>
                    </button>
                    <button
                      onClick={() => setModalState('lost')}
                      className="w-full h-9 rounded-full bg-[#FFF8F0] border border-[#F3D8C7] text-[#877274] font-bold text-xs flex items-center justify-center gap-1 active:scale-95"
                    >
                      <Icon name="arrow_back" size={14} />
                      <span>Kembali ke Layar Kalah</span>
                    </button>
                  </>
                ) : shopOrigin === 'arcade' ? (
                  <button
                    onClick={() => {
                      setShopOrigin(null)
                      setModalState(null)
                    }}
                    className="w-full h-11 rounded-full clay-btn font-black text-xs text-[#5C4A3D] active:scale-95"
                  >
                    Kembali ke Mode Arcade
                  </button>
                ) : shopOrigin === 'menu' ? (
                  <button
                    onClick={() => {
                      setShopOrigin(null)
                      setModalState(null)
                    }}
                    className="w-full h-11 rounded-full clay-btn font-black text-xs text-[#5C4A3D] active:scale-95 flex items-center justify-center gap-1.5"
                  >
                    <Icon name="home" size={16} />
                    <span>Kembali ke Menu Utama</span>
                  </button>
                ) : (
                  <button
                    onClick={() => {
                      setShopOrigin(null)
                      setModalState(null)
                    }}
                    className="w-full h-11 rounded-full clay-btn font-black text-xs text-[#5C4A3D] active:scale-95"
                  >
                    Kembali Bermain
                  </button>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}

        {/* EXIT CONFIRMATION MODAL */}
        {modalState === 'exit_confirm' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.85, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              className="bg-white w-full max-w-[350px] rounded-[32px] p-6 flex flex-col items-center text-center shadow-2xl border-4 border-[#FFD6A5]"
            >
              <div className="w-14 h-14 bg-amber-100 rounded-full flex items-center justify-center mb-3 shadow-inner border border-amber-300">
                <Icon name="warning" size={32} className="text-[#D97706]" />
              </div>

              <h2 className="text-xl font-black text-[#5C4A3D]" style={{ fontFamily: 'Nunito Sans' }}>
                Keluar ke Menu Utama?
              </h2>

              <div className="w-full my-3 bg-[#FFFDF5] border border-[#F3D8C7] rounded-2xl p-3 text-left shadow-sm">
                <div className="flex items-center gap-1.5 mb-1">
                  <Icon name="save" size={16} className="text-[#059669]" />
                  <span className="text-xs font-black text-[#059669]">PROGRES AMAN TERSIMPAN</span>
                </div>
                <p className="text-[11px] font-bold text-[#5C4A3D] leading-snug">
                  Progresmu di <span className="font-extrabold text-[#9b4053]">Stair {stair} • Stage {stage}/10</span> (melawan <span className="font-extrabold text-[#9b4053]">{boss.name}</span>) akan tetap tersimpan.
                </p>
                <p className="text-[10px] font-medium text-[#877274] mt-1">
                  Kamu dapat melanjutkannya kembali kapan saja lewat tombol Stair Explore di Menu Utama.
                </p>
              </div>

              <div className="w-full flex flex-col gap-2 mt-1">
                <button
                  onClick={() => {
                    setIsTimerActive(false)
                    setModalState(null)
                    setHasStarted(false)
                  }}
                  className="w-full h-11 rounded-full clay-btn-pink text-white font-black text-xs sm:text-sm flex items-center justify-center gap-1.5 shadow-md active:scale-95 transition-all"
                >
                  <Icon name="home" size={18} className="text-white" />
                  <span>Ya, Kembali ke Menu</span>
                </button>

                <button
                  onClick={() => setModalState(null)}
                  className="w-full h-10 rounded-full bg-[#FFF8F0] border border-[#F3D8C7] text-[#5C4A3D] font-bold text-xs flex items-center justify-center gap-1 active:scale-95"
                >
                  <span>Lanjut Bermain</span>
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}

        {/* F. HELP & RULES MODAL */}
        {modalState === 'help' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.8, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              className="bg-white w-full max-w-[390px] rounded-[32px] p-5 flex flex-col gap-3 shadow-2xl border-2 border-[#F3D8C7] max-h-[85vh] overflow-y-auto text-left"
            >
              <div className="flex justify-between items-center pb-2 border-b border-[#F3D8C7]">
                <h2 className="text-base font-black text-[#5C4A3D]" style={{ fontFamily: 'Nunito Sans' }}>
                  Panduan & Aturan POCI
                </h2>
                <button
                  onClick={() => setModalState(null)}
                  className="w-8 h-8 rounded-full bg-[#FFF8F0] flex items-center justify-center text-[#877274]"
                >
                  <Icon name="close" size={18} />
                </button>
              </div>

              <div className="space-y-3 text-xs text-[#5C4A3D]">
                <div className="bg-[#FFF8F0] p-2.5 rounded-2xl border border-[#F3D8C7]">
                  <div className="font-black text-[#9b4053] mb-1 flex items-center gap-1">
                    <Icon name="stairs" size={14} className="text-[#D97706]" />
                    <span>Sistem 10 Stages & Hukuman Kehilangan Stiker:</span>
                  </div>
                  <p className="text-[11px] font-bold leading-snug">
                    • Setiap Bos memiliki <b>10 Stage berjenjang</b> dengan tantangan/modifier unik di tiap stage (Sugar Rush, Jam Kilat, Kantong Sempit, dll).<br />
                    • <b>HUKUMAN TINGGI (HIGH STAKES):</b> Jika kamu kalah di suatu stage, <b>1 stiker aktifmu akan rusak/hilang</b>!<br />
                    • Mengalahkan Stage 10 akan <b>membuka Mode Arcade untuk Bos tersebut</b>!
                  </p>
                </div>

                <div className="bg-[#FFF8F0] p-2.5 rounded-2xl border border-[#F3D8C7]">
                  <div className="font-black text-[#9b4053] mb-1 flex items-center gap-1">
                    <Icon name="casino" size={14} className="text-[#D97706]" />
                    <span>Mode Arcade (Target Poin):</span>
                  </div>
                  <p className="text-[11px] font-bold leading-snug">
                    • Mode mengejar Target Poin (Small Blind, Big Blind, Boss Blind).<br />
                    • Manfaatkan batasan jumlah Main Kartu (Plays) dan Buang Kartu (Discards) untuk mencetak skor setinggi mungkin!
                  </p>
                </div>

                <div className="bg-[#FFF8F0] p-2.5 rounded-2xl border border-[#F3D8C7]">
                  <div className="font-black text-[#9b4053] mb-1 flex items-center gap-1">
                    <Icon name="crown" size={14} className="text-[#D97706]" />
                    <span>Hierarki Tier Kartu & Meja:</span>
                  </div>
                  <p className="text-[11px] font-bold leading-snug">
                    <b>Toy (High Tier)</b> &gt; <b>Food (Mid Tier)</b> &gt; <b>Snack (Low Tier)</b><br />
                    • <b>Syarat Meja:</b> Tier kartumu $\ge$ Meja & Angka $\ge$ Meja.<br />
                    • <b>Straight (Deret Urut 3+):</b> Mengalahkan angka & tier berapapun di meja!<br />
                    • <b>4+ Kartu Sama:</b> Mengalahkan angka & tier berapapun di meja!<br />
                    • <b>Kartu 0 (Badluck):</b> Me-reset meja menjadi bebas!<br />
                    • <b>Instant Win (3x Lucky 8):</b> Kumpulkan 3 kartu Lucky 8 di tangan untuk menang instan +100 Poin Bonus!
                  </p>
                </div>
              </div>

              <motion.button
                whileTap={{ scale: 0.95 }}
                onClick={() => setModalState(null)}
                className="w-full py-3.5 rounded-2xl clay-btn-pink text-white font-black text-sm sm:text-base shadow-lg mt-2 cursor-pointer"
              >
                SAYA MENGERTI!
              </motion.button>
            </motion.div>
          </motion.div>
        )}

        {/* G. STICKER INSPECT MODAL */}
        {inspectedSticker && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.8, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              className="bg-white w-full max-w-[320px] rounded-[32px] p-5 flex flex-col items-center text-center shadow-2xl border-2 border-[#F3D8C7]"
            >
              <div className="w-20 h-20 clay-sticker-circle p-2 mb-3">
                <StickerArt id={inspectedSticker.id} className="w-full h-full" />
              </div>
              <h3 className="text-base font-black text-[#5C4A3D]">{inspectedSticker.name}</h3>
              <p className="text-xs font-bold text-[#877274] mt-1">{inspectedSticker.desc}</p>
              <button
                onClick={() => setInspectedSticker(null)}
                className="w-full h-10 rounded-full clay-btn font-black text-xs text-[#5C4A3D] mt-4"
              >
                Tutup
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
