/**
 * POCI - Card Deck, Tiers, and Validation Rules
 * 3 Types: Toy (High Tier = 3), Food (Mid Tier = 2), Snack (Low Tier = 1)
 * Numbers: 0-9 (Total 30 unique cards)
 */

export const TYPES = ['Snack', 'Food', 'Toy']

export const TYPE_TIERS = {
  Snack: 1, // Low Tier
  Food: 2,  // Mid Tier
  Toy: 3    // High Tier
}

export const TIER_LABELS = {
  1: 'Low Tier',
  2: 'Mid Tier',
  3: 'High Tier'
}

export const TYPE_META = {
  Snack: {
    icon: 'cookie',
    color: '#5ed7f4',
    textColor: '#0284c7',
    bg: '#e1f5fe',
    label: 'Snack',
    tier: 1,
    tierName: 'Low Tier',
    gradient: ['#5ed7f4', '#b3e5fc'],
    svg: '/card/snack_card.svg'
  },
  Food: {
    icon: 'restaurant',
    color: '#fe8f96',
    textColor: '#e11d48',
    bg: '#ffe5e7',
    label: 'Food',
    tier: 2,
    tierName: 'Mid Tier',
    gradient: ['#fe8f96', '#ffccd1'],
    svg: '/card/food_card.svg'
  },
  Toy: {
    icon: 'smart_toy',
    color: '#d7de04',
    textColor: '#854d0e',
    bg: '#f9fbe7',
    label: 'Toy',
    tier: 3,
    tierName: 'High Tier',
    gradient: ['#d7de04', '#e6ee9c'],
    svg: '/card/toy_card.svg'
  }
}

let cardGlobalId = 100

/**
 * Robust tier lookup for any card object
 */
export function getCardTier(card) {
  if (!card) return 1
  if (typeof card.tier === 'number') return card.tier
  const normalized = String(card.type || '').trim().toLowerCase()
  if (normalized === 'toy') return 3
  if (normalized === 'food') return 2
  if (normalized === 'snack') return 1
  return TYPE_TIERS[card.type] || 1
}

/**
 * Creates standard 30-card deck: 3 types x numbers 0-9
 */
export function createDeck() {
  const d = []
  for (const type of TYPES) {
    for (let num = 0; num <= 9; num++) {
      d.push({
        id: ++cardGlobalId,
        num,
        type,
        tier: TYPE_TIERS[type],
        isLucky: num === 8,
        isBadLuck: num === 0
      })
    }
  }
  return d
}

export function shuffle(a) {
  const arr = [...a]
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[j], arr[i]] = [arr[i], arr[j]]
  }
  return arr
}

/**
 * Rule: Validation for playing a single card against the table card
 * 1. If no card on table: FREE to play any card.
 * 2. Card 0 (Bad Luck): CAN ALWAYS BE PLAYED to RESET the table!
 * 3. General Rule: Card tier must be >= table tier AND Card number must be >= table number.
 *    (Tier sama/lebih tinggi DENGAN Angka sama/lebih besar!)
 *    Contoh: Meja Toy 5 bisa dikalahkan oleh Toy 5, Toy 6, Toy 7, Toy 8, Toy 9.
 *    Contoh: Meja Snack 5 bisa dikalahkan oleh Snack >=5, Food >=5, atau Toy >=5.
 */
export function canBeatTableCard(card, tableCard) {
  if (!tableCard) return true // No card on table = Free play!
  if (!card) return false

  const cardNum = Number(card.num)
  const tableNum = Number(tableCard.num)

  // Card 0 (Bad Luck) can ALWAYS be played to reset the table
  if (cardNum === 0) return true

  const cardTier = getCardTier(card)
  const tableTier = getCardTier(tableCard)

  // Card Tier >= tableTier AND Card Number >= tableNum
  return cardTier >= tableTier && cardNum >= tableNum
}

/**
 * Explains why a card can or cannot beat the table card
 */
export function getTableRequirementText(tableCard) {
  if (!tableCard) return 'Meja Bebas! Keluarkan tipe & angka apa saja'

  const tier = getCardTier(tableCard)
  const num = Number(tableCard.num)

  if (tier === 1) {
    return `Meja Snack ${num} → Snack/Food/Toy (≥ ${num}), Deret (3+), 3+ Kembar / 0`
  } else if (tier === 2) {
    return `Meja Food ${num} → Food/Toy (≥ ${num}), Deret (3+), 3 Kembar (Toy), 4+ Kembar / 0`
  } else {
    return `Meja Toy ${num} → Toy (≥ ${num}), Deret (3+), 3 Kembar (Toy), 4+ Kembar / 0`
  }
}
