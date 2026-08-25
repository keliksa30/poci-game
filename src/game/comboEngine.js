/**
 * POCI - Combo Detection & Scoring Engine
 * Detects Dopamine, Funnytricks, Fundrenaline, Magnificent, Gold Marbles, Marbles,
 * Badluck 0 Disruptor/Table Reset, Lucky 8 Skips/Swaps, and Instant Win/Loss.
 */

import { canBeatTableCard, getCardTier } from './deck.js'

/**
 * Checks if cards form a consecutive sequence (Straight)
 * e.g., [4, 5, 6] or [6, 7, 8]
 */
function isStraight(cards) {
  if (cards.length < 3) return false
  const sorted = [...cards].sort((a, b) => a.num - b.num)
  for (let i = 0; i < sorted.length - 1; i++) {
    if (sorted[i + 1].num - sorted[i].num !== 1) {
      return false
    }
  }
  return true
}

/**
 * Checks if all cards have the same type
 */
function isSameType(cards) {
  if (cards.length === 0) return true
  const first = cards[0].type
  return cards.every(c => c.type === first)
}

/**
 * Evaluates a set of cards played by player or boss.
 * Returns combo info, base points, multiplier, bonus points, effects, and whether it's valid against tableCard.
 */
export function evaluatePlayedCards(cards, tableCard = null, activeBuffs = {}) {
  if (!cards || cards.length === 0) {
    return {
      isValid: false,
      reason: 'Pilih minimal 1 kartu.'
    }
  }

  const count = cards.length
  const nums = cards.map(c => Number(c.num))
  const types = cards.map(c => c.type)
  const basePointsSum = nums.reduce((sum, n) => sum + n, 0)

  // Sort cards by tier ascending then number ascending -> last is the true dominant table representative
  const sortedCards = [...cards].sort((a, b) => {
    const tierA = getCardTier(a)
    const tierB = getCardTier(b)
    if (tierA !== tierB) return tierA - tierB
    return Number(a.num) - Number(b.num)
  })
  const highestCard = sortedCards[sortedCards.length - 1]

  // Check special cases for 0 (Badluck) and 8 (Lucky)
  const allZeros = cards.every(c => c.num === 0)
  const allEights = cards.every(c => c.num === 8)
  const containsEight = cards.some(c => c.num === 8)

  let comboName = ''
  let comboTitle = ''
  let comboDescription = ''
  let comboSvg = null
  let multiplier = 1
  let bonusPoints = 0
  let effects = {
    dopamineNextTurnBuff: false,     // Next turn x5
    immuneToZeroDraws: 0,             // Magnificent: immune for 3 draws
    swapOpponentCard: false,          // Lucky 8 in straight
    destroyOpponentBuff: false,       // 1x 0 Badluck
    resetTable: false,                // 1x 0 Badluck: resets table so next card is free
    opponentPointPenalty: 0,          // 2+ 0 Badluck: count * 10
    burnTableCard: false,             // 2+ 0 Badluck
    skipOpponentTurn: 0,              // 2x 8 Lucky: 1 turn skip; 3x 8: 1 turn skip
    opponentForceDraw: 0,             // 3x 8 Lucky: force draw 2 cards
  }

  // --- 1 CARD PLAY ---
  if (count === 1) {
    const card = cards[0]
    if (card.num === 0) {
      comboName = 'badluck_single'
      comboTitle = 'Badluck Reset'
      comboDescription = 'Me-reset meja menjadi bebas & hancurkan buff aktif lawan!'
      effects.destroyOpponentBuff = true
      effects.resetTable = true
    } else if (card.num === 8) {
      comboName = 'lucky_single'
      comboTitle = 'Lucky 8'
      comboDescription = 'Kartu keberuntungan bernilai 8 poin! Memberikan bonus poin meja saat di-draw.'
    } else {
      comboName = 'single'
      comboTitle = `${card.type} ${card.num}`
      comboDescription = `Bermain kartu bernilai ${card.num} poin.`
    }
  }

  // --- 2 CARDS PLAY ---
  else if (count === 2) {
    if (allZeros) {
      comboName = 'badluck_double'
      comboTitle = 'Double Badluck Burn'
      comboDescription = 'Lawan kehilangan 20 poin, meja hangus & di-reset bebas!'
      effects.opponentPointPenalty = 20
      effects.burnTableCard = true
      effects.resetTable = true
      effects.destroyOpponentBuff = true
    } else if (allEights) {
      comboName = 'lucky_double'
      comboTitle = 'Double Lucky Skip'
      comboDescription = 'Giliran lawan diskip 1x!'
      effects.skipOpponentTurn = 1
      multiplier = 2
    } else if (nums[0] === nums[1] && types[0] !== types[1]) {
      comboName = 'funnytricks'
      comboTitle = 'Funnytricks (Pair)'
      comboDescription = '2 kartu angka sama dengan tipe berbeda. Poin ×2!'
      comboSvg = '/text/funnytricks.svg'
      multiplier = 2
    } else {
      return {
        isValid: false,
        reason: '2 kartu harus memiliki angka yang sama (Funnytricks) atau sepasang 0/8!'
      }
    }
  }

  // --- 3 OR MORE CARDS PLAY ---
  else if (count >= 3) {
    if (allZeros) {
      comboName = 'badluck_multi'
      comboTitle = `Badluck Apocalypse (${count}x)`
      comboDescription = `Lawan kehilangan ${count * 10} poin, meja hangus & di-reset!`
      effects.opponentPointPenalty = count * 10
      effects.burnTableCard = true
      effects.resetTable = true
      effects.destroyOpponentBuff = true
    } else if (allEights) {
      comboName = 'lucky_multi'
      comboTitle = `Triple Lucky Stun (${count}x)`
      comboDescription = 'Lawan dipaksa ambil 2 kartu & giliran diskip!'
      effects.skipOpponentTurn = 1
      effects.opponentForceDraw = 2
      multiplier = 3
    } else if (nums.every(n => n === nums[0])) {
      // All same number!
      const uniqueTypes = new Set(types)
      if (count === 3 && uniqueTypes.size === 3) {
        // Dopamine: 3 cards same number with Toy, Food, Snack
        comboName = 'dopamine'
        comboTitle = 'Dopamine Rush!'
        comboDescription = '3 kartu kembar (Toy + Food + Snack)! Buff giliran berikutnya ×5 poin! (Kalahkan meja jika tier > meja)'
        comboSvg = '/text/dopamine.svg'
        effects.dopamineNextTurnBuff = true
        multiplier = 2
      } else if (count === 3) {
        // Fundrenaline Trio: 3 cards same number
        comboName = 'fundrenaline_3'
        comboTitle = 'Fundrenaline Trio (3 Sama)!'
        comboDescription = '3 kartu angka sama. Poin ×3! (Kalahkan meja jika ada kartu bertier > meja)'
        comboSvg = '/text/funnytricks.svg'
        multiplier = 3
      } else if (count === 4) {
        // Mega Fundrenaline: 4 cards same number (Overpower! Mengalahkan angka berapapun)
        comboName = 'fundrenaline_4'
        comboTitle = 'Mega Fundrenaline (4 Sama)!'
        comboDescription = '4 kartu angka sama! Mengalahkan kartu meja apa saja & Poin ×4!'
        comboSvg = '/text/funnytricks.svg'
        multiplier = 4
      } else {
        // Ultra Fundrenaline: 5+ cards same number (Overpower! Mengalahkan angka berapapun)
        comboName = 'fundrenaline_multi'
        comboTitle = `Ultra Fundrenaline (${count} Sama)!`
        comboDescription = `${count} kartu angka sama! Mengalahkan kartu meja apa saja & Poin ×5!`
        comboSvg = '/text/funnytricks.svg'
        multiplier = 5
      }
    } else if (isStraight(cards)) {
      // Straight / Sequence (Angka Urut 3, 4, 5+): Mengalahkan kartu meja apa saja!
      const sameType = isSameType(cards)

      if (count === 3) {
        if (sameType) {
          comboName = 'gold_marbles'
          comboTitle = 'Gold Marbles (Deret 3)!'
          comboDescription = 'Kartu urut tipe sama! Mengalahkan kartu meja apa saja & Poin ×2!'
          comboSvg = '/text/gold_marbles.svg'
          multiplier = 2
        } else {
          comboName = 'magnificent_marbles'
          comboTitle = 'Magnificent Marbles (Deret 3)!'
          comboDescription = `Kartu urut beda tipe! Mengalahkan kartu meja apa saja, Bonus +${highestCard.num} poin & Kebal Badluck 3x Draw!`
          comboSvg = '/text/magnificent.svg'
          bonusPoints = highestCard.num
          effects.immuneToZeroDraws = 3
        }
      } else if (count === 4) {
        if (sameType) {
          comboName = 'gold_marbles_4'
          comboTitle = 'Gold Marbles (Deret 4)!'
          comboDescription = '4 kartu urut tipe sama! Mengalahkan kartu meja apa saja & Poin ×3!'
          comboSvg = '/text/gold_marbles.svg'
          multiplier = 3
        } else {
          comboName = 'magnificent_marbles_4'
          comboTitle = 'Magnificent Marbles (Deret 4)!'
          comboDescription = `4 kartu urut beda tipe! Mengalahkan kartu meja apa saja, Poin ×2 + Bonus +${highestCard.num * 2} poin & Kebal Badluck 3x Draw!`
          comboSvg = '/text/magnificent.svg'
          bonusPoints = highestCard.num * 2
          multiplier = 2
          effects.immuneToZeroDraws = 3
        }
      } else {
        if (sameType) {
          comboName = 'gold_marbles_multi'
          comboTitle = `Gold Marbles (Deret ${count})!`
          comboDescription = `${count} kartu urut tipe sama! Mengalahkan kartu meja apa saja & Poin ×4!`
          comboSvg = '/text/gold_marbles.svg'
          multiplier = 4
        } else {
          comboName = 'magnificent_marbles_multi'
          comboTitle = `Magnificent Marbles (Deret ${count})!`
          comboDescription = `${count} kartu urut beda tipe! Mengalahkan kartu meja apa saja, Poin ×3 + Bonus +${highestCard.num * 2} poin & Kebal Badluck 3x Draw!`
          comboSvg = '/text/magnificent.svg'
          bonusPoints = highestCard.num * 2
          multiplier = 3
          effects.immuneToZeroDraws = 3
        }
      }

      if (containsEight) {
        effects.swapOpponentCard = true
        comboDescription += ' [Lucky 8 Aktif: Tukar 1 kartu lawan secara acak]'
      }
    } else {
      return {
        isValid: false,
        reason: 'Kombinasi kartu tidak valid! Susun angka kembar atau kartu berurutan (Straight 3, 4, 5+).'
      }
    }
  }

  // Check validity against tableCard
  let isValidAgainstTable = true
  let tableReason = ''

  if (tableCard && !effects.burnTableCard && !allZeros) {
    if (count === 1) {
      if (!canBeatTableCard(cards[0], tableCard)) {
        isValidAgainstTable = false
        tableReason = `Kartu tidak memenuhi syarat meja (${tableCard.type} ${tableCard.num}). Gunakan kartu dengan tier ≥ meja & angka ≥ ${tableCard.num}, deret urut (3+), atau lempar 0 untuk Reset!`
      }
    } else {
      const tableTier = getCardTier(tableCard)
      const isSameNumbers = nums.every(n => n === nums[0])

      // 1. Deret urut 3, 4, 5+ (Straight) SELALU mengalahkan angka & tier berapapun di meja!
      const isStraightCombo = isStraight(cards)

      // 2. 4 atau lebih kartu angka sama SELALU mengalahkan angka & tier berapapun di meja!
      const isFourOrMoreSame = isSameNumbers && count >= 4

      // 3. Multi 0 atau Multi 8 overpower combos
      const isSpecialOverpower = ['badluck_double', 'badluck_multi', 'lucky_double', 'lucky_multi'].includes(comboName)

      // 4. 3 kartu angka sama: BISA kalahkan meja JIKA memiliki kartu Toy (Tier tertinggi) ATAU ada kartu bertier lebih tinggi dari meja!
      const hasToyInThree = cards.some(c => getCardTier(c) === 3)
      const hasHigherTierThanTable = cards.some(c => getCardTier(c) > tableTier)
      const isThreeSameWithHigherTier = isSameNumbers && count === 3 && (hasToyInThree || hasHigherTierThanTable)

      const isOverpowerCombo = isStraightCombo || isFourOrMoreSame || isSpecialOverpower || isThreeSameWithHigherTier

      const hasAnyBeatingCard = cards.some(c => canBeatTableCard(c, tableCard))

      if (!isOverpowerCombo && !hasAnyBeatingCard) {
        isValidAgainstTable = false
        if (isSameNumbers && count === 3) {
          if (tableTier === 3) {
            tableReason = `Untuk mengalahkan meja Toy (${tableCard.type} ${tableCard.num}), 3 kartu kembar harus memiliki minimal 1 kartu bertipe Toy (High Tier).`
          } else {
            tableReason = `3 kartu kembar harus memiliki minimal 1 kartu bertier lebih tinggi dari meja (${tableCard.type} ${tableCard.num}) atau kartu bertipe Toy.`
          }
        } else {
          tableReason = `Kombo harus memiliki kartu dengan tier ≥ meja & angka ≥ ${tableCard.num}, deret urut (3+), atau 4+ kartu sama!`
        }
      }
    }
  }

  if (!isValidAgainstTable) {
    return {
      isValid: false,
      reason: tableReason
    }
  }

  // Calculate final score for this turn
  let activeDopamineMult = activeBuffs.dopamineMultiplier || 1
  let calculatedScore = Math.floor((basePointsSum * multiplier + bonusPoints) * activeDopamineMult)

  return {
    isValid: true,
    comboName,
    comboTitle,
    comboDescription,
    comboSvg,
    cards,
    highestCard,
    basePoints: basePointsSum,
    multiplier,
    bonusPoints,
    activeDopamineMult,
    finalScore: calculatedScore,
    effects,
    newTableCard: effects.resetTable || effects.burnTableCard ? null : highestCard
  }
}

/**
 * Checks if a hand has Instant Win (3 Lucky 8s)
 */
export function checkInstantWin(hand) {
  if (!hand || hand.length < 3) return false
  const eights = hand.filter(c => c.num === 8)
  return eights.length >= 3
}

/**
 * Checks if a hand has Instant Defeat (Remaining hand has ONLY 0s)
 */
export function checkInstantDefeat(hand) {
  if (!hand || hand.length === 0) return false
  return hand.every(c => c.num === 0)
}
