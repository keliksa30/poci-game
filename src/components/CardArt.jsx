import { memo } from 'react'

const CARD_SVGS = {
  Food: '/card/food_card.svg',
  Snack: '/card/snack_card.svg',
  Toy: '/card/toy_card.svg',
  Back: '/card/back_card.svg'
}

const BORDER_COLORS = {
  Toy: '#C4CE02',
  Food: '#FE8FA3',
  Snack: '#5ED7F4'
}

const CardArt = memo(function CardArt({
  type = 'Toy',
  num = 1,
  isBack = false,
  className = ''
}) {
  if (isBack) {
    return (
      <div className={`w-full h-full relative select-none rounded-[22px] overflow-hidden shadow-md bg-[#370E54] border-[2.5px] border-[#480E60] ${className}`}>
        <img
          src={CARD_SVGS.Back}
          alt="Card Back"
          className="w-full h-full object-cover pointer-events-none"
          loading="eager"
        />
      </div>
    )
  }

  const svgSrc = CARD_SVGS[type] || CARD_SVGS.Toy
  const borderColor = BORDER_COLORS[type] || '#C4CE02'
  const isLucky8 = num === 8
  const isBadLuck0 = num === 0

  return (
    <div
      className={`w-full h-full relative select-none rounded-[22px] overflow-hidden bg-[#FFFBE2] border-[3px] shadow-md flex flex-col justify-between ${className}`}
      style={{ borderColor: borderColor }}
    >
      {/* 1. Base Card Illustration with native crisp typography */}
      <img
        src={svgSrc}
        alt={`${type} Card`}
        className="w-full h-full object-cover pointer-events-none absolute inset-0"
        loading="eager"
      />

      {/* 2. Top-Left Corner: Number Badge */}
      <div className="absolute top-2 left-2 z-20 flex flex-col items-center pointer-events-none">
        <div
          className={`px-1.5 py-0.5 min-w-[24px] h-[24px] rounded-lg flex items-center justify-center border shadow-sm backdrop-blur-sm
            ${isLucky8
              ? 'bg-[#FFF9C4]/95 border-[#F59E0B] text-[#B45309] shadow-[0_0_8px_rgba(245,158,11,0.5)]'
              : isBadLuck0
                ? 'bg-[#EDE9FE]/95 border-[#7C3AED] text-[#5B21B6] shadow-[0_0_8px_rgba(124,58,237,0.4)]'
                : 'bg-[#FFFBE2]/95 border-[#480e60]/20 text-[#480e60]'}`}
        >
          <span
            className="font-black text-xs sm:text-sm leading-none"
            style={{ fontFamily: 'JetBrains Mono, monospace' }}
          >
            {num}
          </span>
        </div>
      </div>

      {/* 3. Top-Right Special Badges (LUCKY / BADLUCK) */}
      <div className="absolute top-2 right-2 z-20 flex flex-col items-end gap-0.5 pointer-events-none">
        {isLucky8 && (
          <div className="bg-gradient-to-r from-[#F59E0B] to-[#D97706] text-white px-1.5 py-0.5 rounded-md text-[7px] font-black tracking-wider flex items-center gap-0.5 shadow-md animate-pulse">
            <span className="material-symbols-outlined text-[9px] leading-none">star</span>
            <span>LUCKY</span>
          </div>
        )}

        {isBadLuck0 && (
          <div className="bg-gradient-to-r from-[#7C3AED] to-[#4C1D95] text-white px-1.5 py-0.5 rounded-md text-[7px] font-black tracking-wider flex items-center gap-0.5 shadow-md">
            <span className="material-symbols-outlined text-[9px] leading-none">sentiment_dissatisfied</span>
            <span>BADLUCK</span>
          </div>
        )}
      </div>
    </div>
  )
})

export default CardArt
