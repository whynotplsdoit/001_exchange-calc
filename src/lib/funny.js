// 결과를 웃기게 풀어주는 말들

const NOW_YEAR = new Date().getFullYear()
const LIFESPAN = 83.5 // 한국인 기대수명 (대략)

// [연도, 사건] — 오래된 것부터
const EVENTS = [
  [-2333, '고조선 건국'],
  [-57, '신라 건국'],
  [427, '고구려 평양 천도'],
  [676, '신라 삼국통일'],
  [918, '고려 건국'],
  [1251, '팔만대장경 완성'],
  [1392, '조선 건국'],
  [1446, '훈민정음 반포'],
  [1592, '임진왜란'],
  [1636, '병자호란'],
  [1776, '정조 즉위'],
  [1876, '강화도 조약'],
  [1910, '경술국치'],
  [1945, '광복'],
  [1950, '6·25 전쟁'],
  [1988, '서울 올림픽'],
  [2002, '한일 월드컵'],
]

/** 그 해가 어떤 때인지: "훈민정음 반포 62년 뒤" / "임진왜란 무렵" */
export function eraOf(startYear) {
  let found = null
  for (const ev of EVENTS) if (startYear >= ev[0]) found = ev
  if (!found) return `고조선 건국보다 ${(-2333 - startYear).toLocaleString()}년 전`
  const diff = startYear - found[0]
  return diff <= 5 ? `${found[1]} 무렵` : `${found[1]} ${diff}년 뒤`
}

export function formatYear(y) {
  return y < 0 ? `기원전 ${-y}년` : `${y}년`
}

export function verdict(result) {
  if (result.never) {
    return {
      emoji: '🫠',
      title: '평생 불가능',
      line: '집값이 내 저축보다 빨리 달려요.\n영원히 못 따라잡아요.',
    }
  }
  const y = result.years + result.months / 12
  if (y === 0) return { emoji: '🤑', title: '지금 바로 살 수 있어요', line: '…혹시 부자세요? 이 계산기는 필요 없으시겠어요.' }
  if (y < 3) return { emoji: '😮', title: `${label(result)}`, line: '어? 생각보다 현실적인데요?' }
  if (y < 10) return { emoji: '🙂', title: `${label(result)}`, line: '허리띠 졸라매면 해볼 만해요.' }
  if (y < 30) return { emoji: '😅', title: `${label(result)}`, line: '청춘을 갈아 넣으면 가능해요.' }
  if (y < LIFESPAN) return { emoji: '👴', title: `${label(result)}`, line: '입주 축하 파티는 손주가 열어줄 거예요.' }
  const start = NOW_YEAR - Math.ceil(y)
  return {
    emoji: '🪦',
    title: `${label(result)}`,
    line: `${formatYear(start)}(${eraOf(start)})부터 모았으면\n지금 샀어요.`,
  }
}

export function label(result) {
  if (result.never) return '평생 불가능'
  const { years, months } = result
  if (years === 0 && months === 0) return '0년'
  if (years === 0) return `${months}개월`
  if (years >= 100 || months === 0) return `${years.toLocaleString()}년`
  return `${years.toLocaleString()}년 ${months}개월`
}

export function lifetimes(result) {
  if (result.never) return null
  const y = result.years + result.months / 12
  if (y < LIFESPAN) return null
  const n = y / LIFESPAN
  return `인생 ${n >= 10 ? Math.round(n).toLocaleString() : n.toFixed(1)}번을 통째로 바쳐야 해요.`
}
