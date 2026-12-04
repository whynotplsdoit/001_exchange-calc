// 이모지는 폰·브라우저마다 모양이 다르거나 깨져 보여서 이미지로 넣는다.
// 이미지: Microsoft Fluent Emoji 3D (MIT) https://github.com/microsoft/fluentui-emoji → public/emoji/*.png (160px)
export const EMOJI_FILES = {
  '🫠': 'melting',
  '😬': 'grimacing',
  '😌': 'relieved',
  '🎯': 'target',
  '🏦': 'bank',
  '📈': 'chart',
  '🪦': 'headstone',
  '🧮': 'abacus',
  '✍️': 'writing',
  '✍': 'writing',
  '💵': 'money',
  '☕': 'coffee',
  '🚨': 'siren',
  '🤑': 'rich',
  '😮': 'wow',
  '🙂': 'smile',
  '😅': 'sweat',
  '👴': 'old',
  '👛': 'purse',
}

export function emojiSrc(e) {
  const name = EMOJI_FILES[e]
  return name ? `/emoji/${name}.png` : null
}

// 글자 크기에 맞춰 줄 안에 들어가는 이모지 이미지. 없는 이모지는 글자 그대로.
export default function Emoji({ e, className = '' }) {
  const src = emojiSrc(e)
  if (!src) return e
  return <img className={`emoji-img ${className}`} src={src} alt="" aria-hidden="true" draggable="false" />
}
