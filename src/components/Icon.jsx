import { memo } from 'react'

/**
 * POCI Cute Icon Component
 * Powered by Google Material Symbols Rounded with cute soft styling
 */
export const Icon = memo(function Icon({
  name = 'star',
  size = 18,
  filled = true,
  className = '',
  style = {}
}) {
  return (
    <span
      className={`material-symbols-rounded inline-flex items-center justify-center select-none align-middle shrink-0 leading-none ${className}`}
      style={{
        fontSize: `${size}px`,
        width: `${size}px`,
        height: `${size}px`,
        fontVariationSettings: `'FILL' ${filled ? 1 : 0}, 'wght' 600, 'GRAD' 0, 'opsz' ${Math.min(48, Math.max(20, size))}`,
        ...style
      }}
      aria-hidden="true"
    >
      {name}
    </span>
  )
})

export default Icon
