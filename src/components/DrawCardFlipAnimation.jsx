import { memo } from 'react'
import { motion } from 'framer-motion'
import CardArt from './CardArt.jsx'

export const DrawCardFlipAnimation = memo(function DrawCardFlipAnimation({
  card = null,
  isPlayer = true,
  onComplete = () => {}
}) {
  if (!card) return null

  const isLucky = card.num === 8
  const isBadluck = card.num === 0

  return (
    <div className="fixed inset-0 pointer-events-none z-50 flex items-center justify-center overflow-hidden">
      {/* 3D Flying & Flipping Card Container */}
      <motion.div
        initial={{
          opacity: 0,
          scale: 0.45,
          x: 75, // Matches the Drawer position on the playmat
          y: -50,
          rotate: -12
        }}
        animate={{
          opacity: [0, 1, 1, 1, 0.95],
          scale: isPlayer ? [0.45, 1.25, 1.2, 1, 0.98] : [0.45, 1.1, 1, 0.9, 0.75],
          x: isPlayer ? [75, 30, 0, 0] : [75, 30, 0, 0],
          y: isPlayer ? [-50, -20, 50, 155] : [-50, -90, -150, -200],
          rotate: isPlayer ? [-12, 0, -2, 2] : [-12, 0, 2, -4]
        }}
        transition={{
          duration: 0.6,
          times: [0, 0.25, 0.65, 0.9, 1],
          ease: 'easeInOut'
        }}
        onAnimationComplete={onComplete}
        className="w-[84px] sm:w-[92px] aspect-[0.68] relative"
        style={{ perspective: 1200 }}
      >
        {/* 3D RotateY Flip Wrapper */}
        <motion.div
          initial={{ rotateY: 180 }}
          animate={{ rotateY: 0 }}
          transition={{
            duration: 0.55,
            times: [0, 1],
            ease: [0.22, 1, 0.36, 1] // Snappy easeOutBack feel
          }}
          className="w-full h-full relative"
          style={{ transformStyle: 'preserve-3d' }}
        >
          {/* Card Back (Face Down) - Visible when rotateY is between 90-180deg */}
          <div
            className="w-full h-full absolute inset-0 rounded-[22px] shadow-2xl overflow-hidden"
            style={{
              backfaceVisibility: 'hidden',
              WebkitBackfaceVisibility: 'hidden',
              transform: 'rotateY(180deg)'
            }}
          >
            <CardArt isBack={true} />
          </div>

          {/* Card Front (Face Up) - Visible when rotateY is between 0-90deg */}
          <div
            className={`w-full h-full absolute inset-0 rounded-[22px] shadow-2xl overflow-hidden
              ${isLucky ? 'ring-4 ring-[#FFD93D] shadow-[0_0_30px_rgba(245,158,11,0.9)]' : ''}
              ${isBadluck ? 'ring-4 ring-[#8B5CF6] shadow-[0_0_30px_rgba(139,92,246,0.9)]' : ''}`}
            style={{
              backfaceVisibility: 'hidden',
              WebkitBackfaceVisibility: 'hidden',
              transform: 'rotateY(0deg)'
            }}
          >
            <CardArt type={card.type} num={card.num} />
          </div>
        </motion.div>

        {/* Special Sparkle / Glow Aura for Lucky 8 */}
        {isLucky && (
          <motion.div
            initial={{ scale: 0.6, opacity: 0 }}
            animate={{ scale: [0.6, 1.5, 1.2], opacity: [0, 0.9, 0] }}
            transition={{ duration: 0.6 }}
            className="absolute -inset-4 rounded-[32px] bg-gradient-to-r from-[#FFD93D]/60 via-[#F59E0B]/50 to-[#FFD93D]/60 blur-md pointer-events-none -z-10 animate-pulse"
          />
        )}

        {/* Special Dark Violet Aura for Badluck 0 */}
        {isBadluck && (
          <motion.div
            initial={{ scale: 0.6, opacity: 0 }}
            animate={{ scale: [0.6, 1.4, 1.1], opacity: [0, 0.85, 0] }}
            transition={{ duration: 0.6 }}
            className="absolute -inset-4 rounded-[32px] bg-gradient-to-r from-[#7C3AED]/60 via-[#4C1D95]/50 to-[#7C3AED]/60 blur-md pointer-events-none -z-10"
          />
        )}
      </motion.div>
    </div>
  )
})

export default DrawCardFlipAnimation
