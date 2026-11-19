import { getDecimals } from './currencies.js'

// 환율 API: 무료, API 키 불필요, 하루 1회 갱신. 화면에 출처 표시 필요.
const API_URL = 'https://open.er-api.com/v6/latest/USD'

// 받아오기에 실패했을 때 쓰는 임시 환율 (참고용, 실제 환율과 다름)
// 모든 값은 "1 USD당 얼마"입니다.
export const FALLBACK_RATES = {
  USD: 1,
  KRW: 1400,
  JPY: 150,
  EUR: 0.92,
}

// 최신 환율(약 160개 통화)을 받아옵니다. 성공하면 { rates, updatedAt }, 실패하면 오류를 던집니다.
export async function fetchRates() {
  const res = await fetch(API_URL)
  if (!res.ok) throw new Error(`HTTP ${res.status}`)
  const data = await res.json()
  if (data.result !== 'success') throw new Error('API 응답 오류')

  const rates = {}
  for (const [code, rate] of Object.entries(data.rates ?? {})) {
    if (typeof rate === 'number' && rate > 0) rates[code] = rate
  }
  for (const code of Object.keys(FALLBACK_RATES)) {
    if (!rates[code]) throw new Error(`${code} 환율 없음`)
  }
  return { rates, updatedAt: new Date(data.time_last_update_unix * 1000) }
}

// amount(from 통화)를 to 통화로 바꿉니다.
// 예: 100 KRW → JPY = 100 ÷ (1 USD당 KRW) × (1 USD당 JPY)
export function convert(rates, amount, from, to) {
  return (amount / rates[from]) * rates[to]
}

// 숫자를 통화에 맞는 소수점과 쉼표로 표시합니다. 예: 1400 → "1,400"
export function formatAmount(value, currency) {
  const digits = getDecimals(currency)
  return value.toLocaleString('ko-KR', {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  })
}

// 환율 한 줄 표시용: 작은 값도 보이도록 유효숫자 4자리. 예: 0.000714, 9.333, 1,400
export function formatRate(value) {
  return value.toLocaleString('ko-KR', { maximumSignificantDigits: 4 })
}

// 기준 시각 표시용. 예: "2026. 11. 19. 오전 9:02"
export function formatTime(date) {
  return date.toLocaleString('ko-KR', {
    year: 'numeric',
    month: 'numeric',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  })
}
