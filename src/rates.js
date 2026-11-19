// v1 고정 환율 (참고용 임시 값, 실제 환율과 다름)
// 모든 값은 "1 USD당 얼마"입니다.
export const RATES = {
  USD: 1,
  KRW: 1400,
  JPY: 150,
  EUR: 0.92,
}

// 통화별 소수점 자리수
export const DECIMALS = {
  KRW: 0,
  JPY: 0,
  USD: 2,
  EUR: 2,
}

// amount(from 통화)를 to 통화로 바꿉니다.
// 예: 100 KRW → JPY = 100 ÷ 1400 × 150
export function convert(amount, from, to) {
  return (amount / RATES[from]) * RATES[to]
}

// 숫자를 통화에 맞는 소수점과 쉼표로 표시합니다. 예: 1400 → "1,400"
export function formatAmount(value, currency) {
  return value.toLocaleString('ko-KR', {
    minimumFractionDigits: DECIMALS[currency],
    maximumFractionDigits: DECIMALS[currency],
  })
}

// 환율 한 줄 표시용: 작은 값도 보이도록 유효숫자 4자리. 예: 0.000714, 9.333, 1,400
export function formatRate(value) {
  return value.toLocaleString('ko-KR', { maximumSignificantDigits: 4 })
}
