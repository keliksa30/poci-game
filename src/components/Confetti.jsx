import React, { useMemo } from 'react'
import { motion } from 'framer-motion'

const COLORS = ['#FF8FA3', '#FFD6A5', '#FFD93D', '#80BDA7', '#9DD8C4', '#FFA2B3', '#FFF7D6']

export const Confetti = React.memo(function Confetti({ count = 28 }) {
  const particles = useMemo(() => {
    return Array.from({ length: count }).map((_, i) => ({
      id: i,
      x: (Math.random() - 0.5) * 320,
      y: -80 - Math.random() * 260,
      rotate: Math.random() * 720 - 360,
      scale: 0.6 + Math.random() * 0.8,
      color: COLORS[i % COLORS.length],
      isStar: i % 3 === 0,
      delay: Math.random() * 0.2,
      duration: 1.2 + Math.random() * 0.6,
    }))
  }, [count])

  return (
    <div className="fixed inset-0 pointer-events-none z-[100] flex items-center justify-center overflow-hidden">
      {particles.map(p => (
        <motion.div
          key={p.id}
          initial={{ x: 0, y: 40, opacity: 1, scale: 0, rotate: 0 }}
          animate={{
            x: p.x,
            y: p.y,
            opacity: [0, 1, 1, 0],
            scale: [0, p.scale, p.scale * 0.9, 0],
            rotate: p.rotate,
          }}
          transition={{
            duration: p.duration,
            delay: p.delay,
            ease: [0.25, 0.9, 0.35, 1],
          }}
          style={{ willChange: 'transform, opacity' }}
          className="absolute"
        >
          {p.isStar ? (
            <span className="material-symbols-outlined text-xl" style={{ color: p.color, filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.15))' }}>
              star
            </span>
          ) : (
            <div
              className="w-3.5 h-3.5 rounded-md shadow-sm"
              style={{
                backgroundColor: p.color,
                transform: `rotate(${p.id * 35}deg)`,
              }}
            />
          )}
        </motion.div>
      ))}
    </div>
  )
})
