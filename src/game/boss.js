/**
 * POCI - 9 Stairs Bosses + Endless Boss System & Intelligent Boss AI Engine
 * Integrates official SVG character assets, unique AI personalities, and tactical decision-making.
 */

import { evaluatePlayedCards } from './comboEngine.js'
import { TYPE_TIERS } from './deck.js'

export const BOSSES = [
  {
    id: 'sloaine',
    stair: 1,
    svgFile: 'sloaine.svg',
    name: 'Sloaine',
    title: 'Kukang Santai',
    desc: 'Pemanasan! Sloaine bermain santai dengan waktu 60 detik.',
    duration: 60,
    theme: 'garden',
    aiTrait: 'balanced',
    greeting: 'Halo... santai saja ya, kita main kartu pelan-pelan...'
  },
  {
    id: 'mico',
    stair: 2,
    svgFile: 'mico.svg',
    name: 'Mico',
    title: 'Rakun Rakus',
    desc: 'Mico sangat suka camilan manis! Waktu 55 detik.',
    duration: 55,
    theme: 'garden',
    aiTrait: 'snack_lover',
    greeting: 'Kriuk! Aku siap merebut semua kartu di meja!'
  },
  {
    id: 'prince_paw',
    stair: 3,
    svgFile: 'prince_paw.svg',
    name: 'Prince Paw',
    title: 'Kucing Rewel',
    desc: 'Kucing bangsawan yang suka mainan mewah! Waktu 50 detik.',
    duration: 50,
    theme: 'garden',
    aiTrait: 'toy_lover',
    greeting: 'Nyaa~ Jangan harap kau bisa menimpa kartuku!'
  },
  {
    id: 'foxance',
    stair: 4,
    svgFile: 'foxance.svg',
    name: 'Foxance',
    title: 'Rubah Hoki',
    desc: 'Rubah licik yang pandai mencari kartu Lucky 8! Waktu 45 detik.',
    duration: 45,
    theme: 'picnic',
    aiTrait: 'lucky_seeker',
    greeting: 'Bintang keberuntungan selalu berada di pihakku!'
  },
  {
    id: 'gummy',
    stair: 5,
    svgFile: 'gummy.svg',
    name: 'Gummy',
    title: 'Koki Beruang',
    desc: 'Koki handal yang mengincar combo Dopamine & Makanan lezat! Waktu 45 detik.',
    duration: 45,
    theme: 'picnic',
    aiTrait: 'dopamine_master',
    greeting: 'Hmm! Racikan kombo kartuku dijamin sangat bergizi!'
  },
  {
    id: 'ralphen',
    stair: 6,
    svgFile: 'ralphen.svg',
    name: 'Ralphen',
    title: 'Gagak Jahil',
    desc: 'Gagak jahil yang gemar melempar kartu Badluck 0! Waktu 40 detik.',
    duration: 40,
    theme: 'picnic',
    aiTrait: 'disruptor',
    greeting: 'Gaaak! Awas kartumu kuhanguskan dengan Badluck 0!'
  },
  {
    id: 'shibarashi',
    stair: 7,
    svgFile: 'shibarashi.svg',
    name: 'Shibarashi',
    title: 'Shiba Turbo',
    desc: 'Anjing Shiba berkecepatan tinggi! Waktu hanya 35 detik.',
    duration: 35,
    theme: 'royal',
    aiTrait: 'turbo_speed',
    greeting: 'Guk guk! Cepat ambil giliranmu sebelum waktu habis!'
  },
  {
    id: 'owly',
    stair: 8,
    svgFile: 'owly.svg',
    name: 'Owly',
    title: 'Burung Hantu Bijak',
    desc: 'Burung Hantu master kalkulasi deret kartu urut! Waktu 35 detik.',
    duration: 35,
    theme: 'royal',
    aiTrait: 'grandmaster',
    greeting: 'Hoo-hoo... Aku sudah membaca seluruh kombo di tanganmu.'
  },
  {
    id: 'capyrez',
    stair: 9,
    svgFile: 'capyrez.svg',
    name: 'Capyrez',
    title: 'Sang Raja Capybara',
    desc: 'FINAL BOSS: Raja Capybara dengan strategi sempurna! Waktu 30 detik.',
    duration: 30,
    theme: 'royal',
    aiTrait: 'grandmaster',
    greeting: 'Selamat datang di puncak istana. Tunjukkan kekuatan terbaikmu!'
  }
]

export function getBoss(stair) {
  if (stair <= 9) {
    return BOSSES.find(b => b.stair === stair) || BOSSES[0]
  }

  // Endless Boss (Stair 10+): Teamons
  const endlessLvl = stair - 9
  return {
    id: 'teamons',
    stair,
    svgFile: 'teamons.svg',
    name: 'Teamons',
    title: `Sang Penjaga Abadi (Lvl ${stair})`,
    desc: 'Endless Domain: Waktu semakin ketat (25s) dan AI semakin agresif!',
    duration: Math.max(20, 30 - endlessLvl),
    theme: 'celestial',
    aiTrait: 'grandmaster',
    greeting: 'Waktu dan takdir berada di genggamanku... Bisakah kau bertahan?',
    isEndless: true
  }
}

export function getBossDialogue(bossId, eventType) {
  const dialogues = {
    sloaine: {
      greet: 'Halo... santai saja ya, kita main pelan-pelan...',
      play: 'Aku letakkan kartu ini di meja...',
      combo: 'Wah... kombo yang tidak terduga...',
      draw: 'Belum ada kartu cocok... aku ambil satu dulu...',
      burned: 'Aduh... kartuku hangus kena nol...',
      win: 'Hebat... kamu boleh naik ke lantai berikutnya...'
    },
    mico: {
      greet: 'Kriuk! Aku mencium aroma camilan lezat!',
      play: 'Nyam! Makan kartu ini!',
      combo: 'Hahaha! Kombo renyah andalanku keluar!',
      draw: 'Hmm... cari kartu yang lebih enak di drawer...',
      burned: 'Ugh! Siapa yang buang kartu basi ini?!',
      win: 'Keren! Sampai jumpa di atas!'
    },
    prince_paw: {
      greet: 'Nyaa~ Jangan harap bisa mengalahkan pangeran kucing!',
      play: 'Terimalah kartu bangsawan ini nyaa!',
      combo: 'Kombo mewah yang tiada tandingannya nyaa~',
      draw: 'Sedang mencari mainan terbaik...',
      burned: 'Hiss! Poin kerajaanku berkurang!',
      win: 'Kau cukup mahir... kuizinkan kau lewat!'
    },
    foxance: {
      greet: 'Bintang keberuntungan tersenyum padaku hari ini!',
      play: 'Langkah cerdik dari sang rubah!',
      combo: 'Lihatlah keajaiban bintang Lucky 8!',
      draw: 'Menunggu momen keberuntungan tiba...',
      burned: 'Argh! Sial sekali kena Badluck 0!',
      win: 'Hoki sejati ternyata ada di tanganmu!'
    },
    gummy: {
      greet: 'Hmm! Dapur kartu sudah siap dimasak!',
      play: 'Bahan masakan terbaik disajikan di meja!',
      combo: 'Resep Bento Trio kombo yang sempurna!',
      draw: 'Ambil bahan tambahan dari drawer...',
      burned: 'Dapur tercemar oleh angka nol!',
      win: 'Masakan kartumu benar-benar lezat!'
    },
    ralphen: {
      greet: 'Gaaak! Awas kena jebakan gagak jahil!',
      play: 'Gaaak! Rasakan kartu ini!',
      combo: 'Gaaak! Kombinasi jahil beraksi!',
      draw: 'Gaaak... cari amunisi baru...',
      burned: 'Gaaak! Kartuku sendiri hangus?!',
      win: 'Gaaak! Kau mengalahkanku!'
    },
    shibarashi: {
      greet: 'Guk guk! Kecepatan adalah segalanya!',
      play: 'TURBO PLAY! Kilat!',
      combo: 'KOMBO CEPAT SHIBA!',
      draw: 'Ambil cepat dari drawer!',
      burned: 'Aduh! Lariku tersandung angka nol!',
      win: 'Guk guk! Lari yang luar biasa!'
    },
    owly: {
      greet: 'Hoo-hoo... Aku sudah membaca seluruh kombo di tanganmu.',
      play: 'Langkah logis sesuai kalkulasi.',
      combo: 'Kombinasi matematis tingkat tinggi.',
      draw: 'Mengamati aliran kartu berikutnya...',
      burned: 'Ketiadaan nol mengacaukan rencana...',
      win: 'Kebijaksanaanmu terbukti. Naiklah ke puncak.'
    },
    capyrez: {
      greet: 'Selamat datang di puncak kerajaan. Tunjukkan kemampuanmu!',
      play: 'Perjamuan agung dimulai di atas meja.',
      combo: 'KOMBO MAHA KARYA KERAJAAN!',
      draw: 'Tetap tenang dan ambil kartu...',
      burned: 'Tenang saja... semua bisa dibalikkan.',
      win: 'LUAR BIASA! Kau dinobatkan sebagai Juara Sejati!'
    },
    teamons: {
      greet: 'Waktu dan takdir berada di genggamanku...',
      play: 'Kartu keabadian terpanggil.',
      combo: 'DIMENSI KOMBO TAK TERBATAS!',
      draw: 'Menyerap kartu dari void...',
      burned: 'Void bereaksi...',
      win: 'Keabadian terus berlanjut ke tingkat berikutnya...'
    }
  }

  const b = dialogues[bossId] || dialogues.sloaine
  return b[eventType] || b.greet
}

/**
 * Intelligent AI Algorithm for Boss decision making
 */
export function calculateBossMove(bossHand, tableCard, bossBuffs = {}, playerBuffs = {}, bossProfile = null) {
  if (!bossHand || bossHand.length === 0) return { action: 'draw' }

  const trait = bossProfile?.aiTrait || 'balanced'
  const validPlays = []

  // --- STEP 0: CHECK 5-CARD & 4-CARD COMBOS (Straights 4/5, Quads 4/5, Multi 0/8) ---
  if (bossHand.length >= 5) {
    for (let i = 0; i < bossHand.length; i++) {
      for (let j = i + 1; j < bossHand.length; j++) {
        for (let k = j + 1; k < bossHand.length; k++) {
          for (let l = k + 1; l < bossHand.length; l++) {
            for (let m = l + 1; m < bossHand.length; m++) {
              const quint = [bossHand[i], bossHand[j], bossHand[k], bossHand[l], bossHand[m]]
              const res = evaluatePlayedCards(quint, tableCard, bossBuffs)
              if (res.isValid) {
                let priority = 250 + res.finalScore
                if (quint.length === bossHand.length) priority += 700
                validPlays.push({ cards: quint, result: res, priority, comboName: res.comboName })
              }
            }
          }
        }
      }
    }
  }

  if (bossHand.length >= 4) {
    for (let i = 0; i < bossHand.length; i++) {
      for (let j = i + 1; j < bossHand.length; j++) {
        for (let k = j + 1; k < bossHand.length; k++) {
          for (let l = k + 1; l < bossHand.length; l++) {
            const quad = [bossHand[i], bossHand[j], bossHand[k], bossHand[l]]
            const res = evaluatePlayedCards(quad, tableCard, bossBuffs)
            if (res.isValid) {
              let priority = 180 + res.finalScore
              if (quad.length === bossHand.length) priority += 600
              validPlays.push({ cards: quad, result: res, priority, comboName: res.comboName })
            }
          }
        }
      }
    }
  }

  // --- STEP 1: CHECK 3-CARD COMBOS (Dopamine, Fundrenaline, Straights, Multi 0/8) ---
  for (let i = 0; i < bossHand.length; i++) {
    for (let j = i + 1; j < bossHand.length; j++) {
      for (let k = j + 1; k < bossHand.length; k++) {
        const trio = [bossHand[i], bossHand[j], bossHand[k]]
        const res = evaluatePlayedCards(trio, tableCard, bossBuffs)
        if (res.isValid) {
          let priority = 120 + res.finalScore

          // Hand clearing boost
          if (trio.length === bossHand.length) {
            priority += 500
          }

          // Trait synergies
          if (res.comboName === 'dopamine' && (trait === 'dopamine_master' || trait === 'grandmaster')) {
            priority += 60
          }
          if (res.comboName.includes('lucky') && (trait === 'lucky_seeker' || trait === 'grandmaster')) {
            priority += 50
          }
          if (res.comboName.includes('badluck') && (trait === 'disruptor' || trait === 'grandmaster')) {
            priority += 70
          }

          validPlays.push({ cards: trio, result: res, priority, comboName: res.comboName })
        }
      }
    }
  }

  // --- STEP 2: CHECK 2-CARD COMBOS (Funnytricks, Double 0, Double 8) ---
  for (let i = 0; i < bossHand.length; i++) {
    for (let j = i + 1; j < bossHand.length; j++) {
      const pair = [bossHand[i], bossHand[j]]
      const res = evaluatePlayedCards(pair, tableCard, bossBuffs)
      if (res.isValid) {
        let priority = 70 + res.finalScore

        if (pair.length === bossHand.length) {
          priority += 400
        }

        if (res.comboName === 'badluck_double') {
          priority += trait === 'disruptor' ? 80 : 40
        }
        if (res.comboName === 'lucky_double') {
          priority += 60
        }

        validPlays.push({ cards: pair, result: res, priority, comboName: res.comboName })
      }
    }
  }

  // --- STEP 3: CHECK SINGLE CARD PLAYS ---
  for (const card of bossHand) {
    const res = evaluatePlayedCards([card], tableCard, bossBuffs)
    if (res.isValid) {
      let priority = 20 + res.finalScore

      if (bossHand.length === 1) {
        priority += 300 // Last card win!
      }

      // If playing 0 as single disruptor / table reset:
      if (card.num === 0) {
        if (playerBuffs.dopamineMultiplier > 1) {
          priority = 95 // High priority to break player's 5x buff!
        } else if (tableCard && (tableCard.num >= 6 || tableCard.type === 'Toy')) {
          priority = 80 // High priority to reset locked/high table!
        } else {
          priority = trait === 'disruptor' ? 45 : 15
        }
      } else {
        // AI Card Conservation Strategy:
        // Prefer playing the lowest valid card that beats the table
        const cardTier = TYPE_TIERS[card.type] || 1
        const tierPenalty = cardTier * 2
        priority -= tierPenalty
      }

      validPlays.push({ cards: [card], result: res, priority, comboName: res.comboName })
    }
  }

  // --- STEP 4: DECISION RESOLUTION ---
  if (validPlays.length === 0) {
    return { action: 'draw' }
  }

  // Sort by priority descending
  validPlays.sort((a, b) => b.priority - a.priority)

  const chosen = validPlays[0]
  return {
    action: 'play',
    cards: chosen.cards,
    comboResult: chosen.result
  }
}

/**
 * Chooses the best card for Boss to discard when hand exceeds 5 cards
 */
export function chooseBossDiscardCard(bossHand) {
  if (!bossHand || bossHand.length <= 5) return null

  // 1. Keep Lucky 8s (they lead to instant win)
  // 2. Discard lowest value card that is least useful
  const nonLucky = bossHand.filter(c => c.num !== 8)
  const candidatePool = nonLucky.length > 0 ? nonLucky : bossHand

  // Sort by lowest tier and lowest number
  const sorted = [...candidatePool].sort((a, b) => {
    const tierA = TYPE_TIERS[a.type] || 1
    const tierB = TYPE_TIERS[b.type] || 1
    if (tierA !== tierB) return tierA - tierB
    return a.num - b.num
  })

  return sorted[0]
}

