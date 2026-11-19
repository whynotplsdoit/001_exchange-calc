// 통화 이름, 검색, 사용자 추가 통화 저장을 담당합니다.

// 기본으로 보여줄 자주 쓰는 통화 (한국인이 여행·해외직구에서 많이 쓰는 순)
export const COMMON_CODES = [
  'KRW', 'USD', 'JPY', 'EUR', 'CNY', 'GBP', 'HKD', 'TWD', 'THB', 'VND', 'PHP',
  'SGD', 'AUD', 'CAD', 'NZD', 'CHF', 'MYR', 'IDR', 'MXN', 'TRY', 'AED',
]

// 브라우저에 들어 있는 통화·나라 이름 (한국어, 영어)
const currencyKo = new Intl.DisplayNames(['ko'], { type: 'currency' })
const currencyEn = new Intl.DisplayNames(['en'], { type: 'currency' })
const regionKo = new Intl.DisplayNames(['ko'], { type: 'region' })
const regionEn = new Intl.DisplayNames(['en'], { type: 'region' })

// 기본 이름만으로는 검색되지 않는 별칭 (예: 호주, 터키, 독일)
const ALIASES = {
  USD: '달러 불',
  EUR: '유럽 독일 프랑스 이탈리아 스페인 네덜란드 벨기에 오스트리아 포르투갈 그리스 핀란드 아일랜드',
  CNY: '위안 인민폐',
  GBP: '런던 파운드',
  TWD: '타이완 대만',
  AUD: '호주',
  TRY: '터키',
  AED: '두바이 아부다비',
  HKD: '홍콩',
}

function safe(fn) {
  try {
    return fn() || ''
  } catch {
    return ''
  }
}

// 통화 코드의 앞 두 글자는 대부분 나라 코드입니다. (JPY → JP → 일본)
// X로 시작하는 코드(XAF 등)는 나라가 아니라서 건너뜁니다.
function regionNames(code) {
  const region = code.slice(0, 2)
  if (region.startsWith('X')) return []
  return [regionKo, regionEn]
    .map((names) => safe(() => names.of(region)))
    .filter((name) => name && name !== region)
}

// 화면에 보여줄 한국어 통화 이름. 예: JPY → "일본 엔화"
export function getCurrencyName(code) {
  return safe(() => currencyKo.of(code)) || code
}

// 통화별 소수점 자리수 (국제 표준 ISO 4217 기준). 예: KRW 0, USD 2, KWD 3
export function getDecimals(code) {
  return (
    safe(() =>
      new Intl.NumberFormat('ko-KR', { style: 'currency', currency: code }).resolvedOptions()
        .maximumFractionDigits,
    ) || 0
  )
}

// 검색 대상 문자열: 코드 + 한국어/영어 통화 이름 + 나라 이름 + 별칭 (소문자, 공백 제거)
const searchCache = new Map()
function getSearchText(code) {
  if (!searchCache.has(code)) {
    const parts = [
      code,
      getCurrencyName(code),
      safe(() => currencyEn.of(code)),
      ...regionNames(code),
      ALIASES[code] || '',
    ]
    searchCache.set(code, parts.join(' ').toLowerCase().replace(/\s+/g, ''))
  }
  return searchCache.get(code)
}

// 검색어의 단어가 모두 들어 있으면 일치. 예: "일본 엔화 JPY", "엔", "japan", "호주"
export function matchesQuery(code, query) {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean)
  const text = getSearchText(code)
  return words.every((word) => text.includes(word))
}

// 한국어 이름 가나다순 정렬
export function sortByName(codes) {
  return [...codes].sort((a, b) => getCurrencyName(a).localeCompare(getCurrencyName(b), 'ko'))
}

// 사용자가 추가한 통화는 이 브라우저에 저장합니다. (저장이 막힌 환경이면 저장 없이 동작)
const STORAGE_KEY = 'exchange-calc:added-currencies'

export function loadAddedCodes() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]')
    return Array.isArray(saved) ? saved.filter((c) => typeof c === 'string') : []
  } catch {
    return []
  }
}

export function saveAddedCodes(codes) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(codes))
  } catch {
    // 저장하지 못해도 이번 사용에는 문제없음
  }
}
