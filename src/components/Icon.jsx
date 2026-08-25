import { memo } from 'react'

/**
 * POCI Cute Icon Component
 * Powered by Google Material Symbols Rounded with cute soft styling
 */
const ICON_ALIASES = {
  sparkles: 'auto_awesome',
  sparkle: 'auto_awesome',
  trash: 'delete',
  coins: 'monetization_on',
  coin: 'monetization_on',
  shop: 'storefront',
  restart: 'restart_alt'
}

export const Icon = memo(function Icon({
  name = 'star',
  size = 18,
  filled = true,
  className = '',
  style = {}
}) {
  const iconGlyph = ICON_ALIASES[name] || name

  return (
    <span
      className={`material-symbols-rounded inline-flex items-center justify-center select-none align-middle shrink-0 leading-none overflow-hidden ${className}`}
      style={{
        fontSize: `${size}px`,
        width: `${size}px`,
        height: `${size}px`,
        fontVariationSettings: `'FILL' ${filled ? 1 : 0}, 'wght' 600, 'GRAD' 0, 'opsz' ${Math.min(48, Math.max(20, size))}`,
        ...style
      }}
      aria-hidden="true"
    >
      {iconGlyph}
    </span>
  )
})

export default Icon
