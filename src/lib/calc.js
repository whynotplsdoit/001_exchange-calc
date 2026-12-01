import { RULES } from '../data/rules.js'

const EOK = 1e8
const MAX_YEARS = 1000

/** 1주택자 취득세 + 지방교육세 + 농특세 합계 비율 */
export function acquisitionTaxRate(price, exclusiveM2 = 84, kind = 'apt') {
  if (kind === 'officetel') return 0.046 // 오피스텔: 취득세 4% + 지방교육세 0.4% + 농특세 0.2%
  let base
  if (price <= 6 * EOK) base = 0.01
  else if (price <= 9 * EOK) base = ((price / EOK) * (2 / 3) - 3) / 100
  else base = 0.03
  const education = base * 0.1
  const rural = exclusiveM2 > 85 ? 0.002 : 0
  return base + education + rural
}

export function brokerageRate(price) {
  return RULES.brokerage.find((b) => price <= b.upTo).rate
}

/** 집값 외에 드는 돈 (세금·중개보수·기타) */
export function extraCosts(price, exclusiveM2, kind) {
  const tax = Math.round(price * acquisitionTaxRate(price, exclusiveM2, kind))
  const brokerage = Math.round(price * brokerageRate(price))
  const etc = Math.round(price * RULES.etcRate)
  return { tax, brokerage, etc, total: tax + brokerage + etc }
}

/** 은행 주담대 최대 (LTV와 금액 상한 중 작은 값). 소득 심사는 통과했다고 가정. */
export function maxLoan(price, regulated = true) {
  const ltv = regulated ? RULES.ltv.regulated : RULES.ltv.other
  const byLtv = price * ltv
  // 금액 상한은 수도권·규제지역에만 적용
  const cap = regulated ? RULES.loanCaps.find((c) => price <= c.upTo).cap : Infinity
  return Math.round(Math.min(byLtv, cap))
}

/** 이 집을 사는 데 필요한 내 현금 */
export function cashNeeded(price, { exclusiveM2, kind, regulated = true, useLoan }) {
  const costs = extraCosts(price, exclusiveM2, kind).total
  const loan = useLoan ? maxLoan(price, regulated) : 0
  return price + costs - loan
}

/**
 * 몇 년 걸리는지. 매년 저축이 쌓이고, 집값은 growth 만큼 오른다.
 * 반환: { years, months, never } (never = MAX_YEARS 안에 못 삼)
 */
export function yearsToBuy({ price, seed, monthlySaving, exclusiveM2, kind, regulated = true, useLoan, growth = 0 }) {
  const opts = { exclusiveM2, kind, regulated, useLoan }
  if (seed >= cashNeeded(price, opts)) return { years: 0, months: 0, never: false }
  if (monthlySaving <= 0) return { never: true }

  if (growth === 0) {
    const gap = cashNeeded(price, opts) - seed
    const totalMonths = Math.ceil(gap / monthlySaving)
    return { years: Math.floor(totalMonths / 12), months: totalMonths % 12, never: false, totalMonths }
  }

  // 집값이 오르는 경우: 한 달씩 따라가 본다
  const monthlyGrowth = Math.pow(1 + growth, 1 / 12)
  let p = price
  let money = seed
  for (let m = 1; m <= MAX_YEARS * 12; m++) {
    p *= monthlyGrowth
    money += monthlySaving
    if (money >= cashNeeded(p, opts)) {
      return { years: Math.floor(m / 12), months: m % 12, never: false, totalMonths: m, finalPrice: p }
    }
  }
  return { never: true }
}

export function formatWon(won) {
  const n = Math.round(won)
  if (Math.abs(n) >= EOK) {
    const eok = Math.floor(n / EOK)
    const man = Math.round((n % EOK) / 1e4)
    return man > 0 ? `${eok.toLocaleString()}억 ${man.toLocaleString()}만 원` : `${eok.toLocaleString()}억 원`
  }
  if (Math.abs(n) >= 1e4) return `${Math.round(n / 1e4).toLocaleString()}만 원`
  return `${n.toLocaleString()}원`
}

/** 억 단위 짧게: 52.3억 */
export function formatEok(won) {
  const v = won / EOK
  const digits = v >= 10 ? 1 : 2
  return `${Number(v.toFixed(digits)).toLocaleString()}억`
}
