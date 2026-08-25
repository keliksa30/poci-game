import { memo } from 'react'

const SVG_MAP = {
  bento: '/stickers/bentomaster_sticker.svg',
  dietchaos: '/stickers/dietchaos_sticker.svg',
  sweettooth: '/stickers/sweettooth_sticker.svg',
  infinite: '/stickers/infinite_sticker.svg',
  toybox: '/stickers/toybox_sticker.svg'
}

export const StickerArt = memo(function StickerArt({ id = 'bento', className = 'w-full h-full' }) {
  const src = SVG_MAP[id] || '/stickers/bentomaster_sticker.svg'

  return (
    <img
      src={src}
      alt={id}
      className={`${className} object-contain select-none pointer-events-none drop-shadow-sm`}
      loading="eager"
    />
  )
})

export default StickerArt
