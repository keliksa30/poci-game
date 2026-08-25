/**
 * POCI - 10 Stages per Boss Engine & Arcade Target Score Mode (Balatro Style)
 * High stakes roguelike: Defeat in a stage costs 1 active sticker!
 * Clearing Stage 10 unlocks Arcade Mode for that specific boss.
 */

export const STAGE_COUNT_PER_BOSS = 10

export const STAGE_MODIFIERS = [
  {
    stage: 1,
    id: 'warmup',
    name: 'Pemanasan Kebun',
    badge: 'STAGE 1',
    icon: 'wb_sunny',
    color: '#10B981', // green
    desc: 'Ronde santai tanpa modifier khusus. Kenali pola kartu bos!'
  },
  {
    stage: 2,
    id: 'sugar_rush',
    name: 'Sugar Rush 🍩',
    badge: 'STAGE 2',
    icon: 'cookie',
    color: '#5ED7F4', // cyan
    desc: 'Semua kartu tipe Snack (Low Tier) menghasilkan Poin Dasar 2× lipat!'
  },
  {
    stage: 3,
    id: 'tight_pouch',
    name: 'Kantong Sempit 🎒',
    badge: 'STAGE 3',
    icon: 'inventory_2',
    color: '#F59E0B', // amber
    desc: 'Batas tangan ketat! Maksimal hanya 4 kartu di tangan (wajib buang jika 5).'
  },
  {
    stage: 4,
    id: 'badluck_storm',
    name: 'Badluck Storm 💀',
    badge: 'STAGE 4',
    icon: 'thunderstorm',
    color: '#8B5CF6', // purple
    desc: 'Kartu Badluck 0 lebih ganas! Penalti poin naik menjadi -15 poin per kartu 0!'
  },
  {
    stage: 5,
    id: 'toy_fortress',
    name: 'Benteng Mainan 🧸',
    badge: 'STAGE 5 (MINI BOSS)',
    icon: 'smart_toy',
    color: '#EC4899', // pink
    desc: 'Mini Boss! Bos memulai dengan 1 kartu Toy (High Tier) tambahan di tangan!'
  },
  {
    stage: 6,
    id: 'blitz_clock',
    name: 'Jam Kilat ⚡',
    badge: 'STAGE 6',
    icon: 'bolt',
    color: '#E11D48', // red
    desc: 'Ronde super cepat! Timer dibatasi hanya 22 detik!'
  },
  {
    stage: 7,
    id: 'starless_night',
    name: 'Langit Gelap 🌌',
    badge: 'STAGE 7',
    icon: 'dark_mode',
    color: '#6366F1', // indigo
    desc: 'Kartu Lucky 8 kehilangan efek skip giliran lawan (hanya menghasilkan poin).'
  },
  {
    stage: 8,
    id: 'straight_fever',
    name: 'Demam Deret 🥇',
    badge: 'STAGE 8',
    icon: 'trending_up',
    color: '#D97706', // gold
    desc: 'Deret urut (Straight 3+) semakin broken! Tambahan Multiplier +2× untuk semua Straight!'
  },
  {
    stage: 9,
    id: 'mirror_clash',
    name: 'Benturan Cermin 🪞',
    badge: 'STAGE 9',
    icon: 'flip',
    color: '#06B6D4', // cyan-dark
    desc: 'Bermain kartu Toy otomatis memaksa kartu acuan meja berubah menjadi Toy!'
  },
  {
    stage: 10,
    id: 'apex_climax',
    name: 'Pertarungan Puncak 👑',
    badge: 'STAGE 10 (FINAL)',
    icon: 'military_tech',
    color: '#DC2626', // deep red
    desc: 'PUNCAK TANGGA! Waktu 25s, Bos bermain maksimal, Hadiah +50% Koin & Membuka Mode Arcade!'
  }
]

export function getStageModifier(stage = 1) {
  const normStage = Math.max(1, Math.min(STAGE_COUNT_PER_BOSS, stage))
  return STAGE_MODIFIERS.find(m => m.stage === normStage) || STAGE_MODIFIERS[0]
}

/**
 * Arcade Mode Blinds (Balatro Style Target Score Progression)
 */
export const BASE_ARCADE_BLINDS = [
  { blind: 1, name: 'Small Blind', targetScore: 80, plays: 4, discards: 3, reward: 15 },
  { blind: 2, name: 'Big Blind', targetScore: 220, plays: 4, discards: 3, reward: 25 },
  { blind: 3, name: 'Boss Blind', targetScore: 500, plays: 4, discards: 2, reward: 40 },
  { blind: 4, name: 'Master Blind', targetScore: 1100, plays: 4, discards: 2, reward: 60 },
  { blind: 5, name: 'Grand Blind', targetScore: 2400, plays: 4, discards: 2, reward: 90 },
  { blind: 6, name: 'Ultra Blind', targetScore: 5200, plays: 4, discards: 2, reward: 130 },
  { blind: 7, name: 'Overpower Blind', targetScore: 11500, plays: 4, discards: 1, reward: 180 },
  { blind: 8, name: 'Infinite Blind', targetScore: 25000, plays: 4, discards: 1, reward: 250 }
]

export function getArcadeBlind(blindNum = 1) {
  if (blindNum <= BASE_ARCADE_BLINDS.length) {
    return BASE_ARCADE_BLINDS[blindNum - 1]
  }

  // Infinite scaling past blind 8
  const base = BASE_ARCADE_BLINDS[BASE_ARCADE_BLINDS.length - 1]
  const diff = blindNum - BASE_ARCADE_BLINDS.length
  const scaledTarget = Math.floor(base.targetScore * Math.pow(2.2, diff))
  const scaledReward = base.reward + diff * 60

  return {
    blind: blindNum,
    name: `Cosmic Blind ${blindNum}`,
    targetScore: scaledTarget,
    plays: 4,
    discards: Math.max(1, 2 - Math.floor(diff / 3)),
    reward: scaledReward
  }
}
