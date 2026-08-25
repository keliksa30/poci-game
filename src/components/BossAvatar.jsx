import { memo } from 'react'

const BOSS_SVG_MAP = {
  sloaine: '/bosses/sloaine.svg',
  mico: '/bosses/mico.svg',
  prince_paw: '/bosses/prince_paw.svg',
  foxance: '/bosses/foxance.svg',
  gummy: '/bosses/gummy.svg',
  ralphen: '/bosses/ralphen.svg',
  shibarashi: '/bosses/shibarashi.svg',
  owly: '/bosses/owly.svg',
  capyrez: '/bosses/capyrez.svg',
  teamons: '/bosses/teamons.svg'
}

export const BossAvatar = memo(function BossAvatar({ id = 'sloaine', className = 'w-full h-full' }) {
  const src = BOSS_SVG_MAP[id] || (id.startsWith('endless') ? '/bosses/teamons.svg' : '/bosses/sloaine.svg')

  return (
    <img
      src={src}
      alt={`Boss ${id}`}
      className={`${className} object-contain select-none pointer-events-none drop-shadow-sm`}
      loading="eager"
    />
  )
})

export default BossAvatar
