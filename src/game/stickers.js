/**
 * POCI - 5 Build Stickers Catalog & Passive Triggers
 * Balanced Roguelike Economy:
 * 1. Bento Master (20 coins) - 20% chance for random bonus points (+5 to +20)
 * 2. Dietchaos (40 coins) - 30% chance opponent draws Badluck 0
 * 3. Toybox (70 coins) - 30% chance drawn card is Toy (High Tier)
 * 4. Sweettooth (100 coins) - 10% chance player draws Lucky 8
 * 5. Infinite (150 coins) - 20% chance to double score (2x)
 */

export const STICKERS = [
  {
    id: 'bento',
    name: 'Bento Master',
    desc: '20% kesempatan mendapat bonus +5 s.d. +20 poin acak setiap kali bermain kartu.',
    price: 20,
    icon: 'lunch_dining',
    svg: '/stickers/bentomaster_sticker.svg'
  },
  {
    id: 'dietchaos',
    name: 'Dietchaos',
    desc: '30% kesempatan lawan mendapatkan kartu Badluck (0) saat mengambil kartu dari drawer.',
    price: 40,
    icon: 'sentiment_dissatisfied',
    svg: '/stickers/dietchaos_sticker.svg'
  },
  {
    id: 'toybox',
    name: 'Toybox',
    desc: '30% kesempatan kartu yang kamu ambil dari drawer adalah kartu Toy (High Tier).',
    price: 70,
    icon: 'smart_toy',
    svg: '/stickers/toybox_sticker.svg'
  },
  {
    id: 'sweettooth',
    name: 'Sweettooth',
    desc: '10% kesempatan kamu mendapatkan kartu Lucky (8) saat mengambil kartu dari drawer.',
    price: 100,
    icon: 'cookie',
    svg: '/stickers/sweettooth_sticker.svg'
  },
  {
    id: 'infinite',
    name: 'Infinite',
    desc: '20% kesempatan poin yang kamu dapatkan otomatis digandakan 2×!',
    price: 150,
    icon: 'all_inclusive',
    svg: '/stickers/infinite_sticker.svg'
  }
]

/**
 * Checks passive sticker effects when a player plays cards
 */
export function evaluatePlayStickers(ownedStickers = []) {
  let bonusPoints = 0
  let isDoubleMultiplier = false
  const triggerNotes = []

  const hasBento = ownedStickers.some(s => s && s.id === 'bento')
  const hasInfinite = ownedStickers.some(s => s && s.id === 'infinite')

  // 1. Bento Master: 20% chance for +5 to +20 bonus points
  if (hasBento && Math.random() < 0.20) {
    const extra = Math.floor(Math.random() * 16) + 5 // 5 to 20
    bonusPoints += extra
    triggerNotes.push(`Bento Master: +${extra} Poin Bonus!`)
  }

  // 2. Infinite: 20% chance to double entire turn score
  if (hasInfinite && Math.random() < 0.20) {
    isDoubleMultiplier = true
    triggerNotes.push('Infinite: Poin Digandakan ×2!')
  }

  return {
    bonusPoints,
    isDoubleMultiplier,
    triggerNotes
  }
}

/**
 * Applies passive sticker effects during draw
 */
export function applyDrawStickers(drawer, isPlayer = true, ownedStickers = []) {
  if (!drawer || drawer.length === 0) return { card: null, remaining: [] }

  const hasDietchaos = ownedStickers.some(s => s && s.id === 'dietchaos')
  const hasSweettooth = ownedStickers.some(s => s && s.id === 'sweettooth')
  const hasToybox = ownedStickers.some(s => s && s.id === 'toybox')

  let chosenIdx = -1

  // If Boss draws and player has Dietchaos: 30% chance boss draws 0
  if (!isPlayer && hasDietchaos && Math.random() < 0.30) {
    chosenIdx = drawer.findIndex(c => c.num === 0)
  }

  // If Player draws and has Sweettooth: 10% chance to draw Lucky 8
  if (isPlayer && hasSweettooth && chosenIdx === -1 && Math.random() < 0.10) {
    chosenIdx = drawer.findIndex(c => c.num === 8)
  }

  // If Player draws and has Toybox: 30% chance to draw Toy
  if (isPlayer && hasToybox && chosenIdx === -1 && Math.random() < 0.30) {
    chosenIdx = drawer.findIndex(c => c.type === 'Toy')
  }

  // Fallback: draw from top
  if (chosenIdx === -1) {
    chosenIdx = 0
  }

  const card = drawer[chosenIdx]
  const remaining = [...drawer.slice(0, chosenIdx), ...drawer.slice(chosenIdx + 1)]

  return { card, remaining }
}
