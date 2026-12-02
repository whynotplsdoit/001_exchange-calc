// 진지 모드 계산: 내 상황 → 최대 대출 / 적정 대출 / 살 수 있는 집값
import { RULES } from '../data/rules.js'
import { acquisitionTaxRate, brokerageRate } from './calc.js'

const EOK = 1e8
const STEP = 100 * 1e4 // 집값 탐색 간격 100만 원
const MAX_PRICE = 100 * EOK

// ── 금융 계산 ─────────────────────────────────────────
/** 원리금균등 월 상환액 */
export function pmt(principal, rate, years = RULES.maxYears) {
  if (principal <= 0) return 0
  const r = rate / 12
  const n = years * 12
  if (r === 0) return principal / n
  return (principal * r * (1 + r) ** n) / ((1 + r) ** n - 1)
}

/** 월 상환액으로 빌릴 수 있는 원금 */
export function pv(payment, rate, years = RULES.maxYears) {
  if (payment <= 0) return 0
  const r = rate / 12
  const n = years * 12
  if (r === 0) return payment * n
  return (payment * ((1 + r) ** n - 1)) / (r * (1 + r) ** n)
}

/** 연봉(세전) → 세후 월급 (대략) */
export function netMonthlyOf(annual) {
  if (annual <= 0) return 0
  const t = RULES.takeHome
  let ratio = t[t.length - 1][1]
  for (let i = 0; i < t.length - 1; i++) {
    const [a0, r0] = t[i]
    const [a1, r1] = t[i + 1]
    if (annual <= a1) {
      ratio = r0 + ((r1 - r0) * (annual - a0)) / (a1 - a0)
      break
    }
  }
  return (annual * ratio) / 12
}

// ── 입력 정리 ─────────────────────────────────────────
/**
 * input: {
 *   incomeSelf, incomeSpouse (연, 세전, 원), netMonthlyOverride?, seed, living (월), otherDebt (월 상환),
 *   married: 'no'|'newlywed'|'yes', kids, babyRecent, firstHome, homes (0|1|2), region, rateType, rateOverride?
 * }
 */
export function makeContext(input) {
  const region = RULES.regions[input.region] ?? RULES.regions.seoul
  const incomeSelf = input.incomeSelf || 0
  const incomeSpouse = input.married !== 'no' ? input.incomeSpouse || 0 : 0
  const income = incomeSelf + incomeSpouse
  const netMonthly = input.netMonthlyOverride || netMonthlyOf(incomeSelf) + netMonthlyOf(incomeSpouse)
  const otherDebt = input.otherDebt || 0
  const surplus = netMonthly - (input.living || 0) - otherDebt
  return {
    ...input,
    regionInfo: region,
    capital: region.capital,
    regulated: region.regulated,
    income,
    incomeSelf,
    incomeSpouse,
    dual: incomeSelf > 0 && incomeSpouse > 0,
    newlywed: input.married === 'newlywed',
    kids: input.kids || 0,
    homes: input.homes || 0,
    firstHome: !!input.firstHome && (input.homes || 0) === 0,
    netMonthly,
    otherDebt,
    surplus,
    rateType: input.rateType || 'periodic',
  }
}

function rateOf(key, ctx) {
  if (ctx.rateOverride) return ctx.rateOverride
  const p = RULES.products[key]
  if (!p.rates) return p.rate
  const band = p.rates.find(([upTo]) => ctx.income <= upTo) ?? p.rates[p.rates.length - 1]
  const local = !ctx.capital && !ctx.regulated
  return band[1] - (local && p.localDiscount ? p.localDiscount : 0)
}

function regionCap(price, ctx) {
  if (!ctx.capital && !ctx.regulated) return Infinity
  return RULES.loanCaps.find((c) => price <= c.upTo).cap
}

function policyLtv(ctx) {
  if (ctx.firstHome) return ctx.capital || ctx.regulated ? RULES.ltv.firstHomeCapital : RULES.ltv.firstHomeLocal
  return RULES.ltv.other
}

/** 소득 기준 한도: 정책대출은 DTI 60%, 일반대출은 스트레스 DSR 40% */
function incomeLimit(key, ctx) {
  const rate = rateOf(key, ctx)
  if (key === 'bank') {
    const yearly = ctx.income * RULES.dsr - ctx.otherDebt * 12
    const area = ctx.capital || ctx.regulated ? 'capital' : 'local'
    const stress = RULES.stress[area] * RULES.stressFactor[area][ctx.rateType]
    return { amount: Math.max(0, pv(yearly / 12, rate + stress)), ratio: RULES.dsr, stress }
  }
  const yearly = ctx.income * RULES.dtiPolicy - ctx.otherDebt * 12
  return { amount: Math.max(0, pv(yearly / 12, rate)), ratio: RULES.dtiPolicy, stress: 0 }
}

// ── 상품별 대상 여부 (집값과 무관한 조건) ─────────────────────
export function eligibility(key, ctx) {
  const P = RULES.products
  if (key === 'newborn') {
    if (!ctx.babyRecent) return { ok: false, why: '최근 2년 안에 출산한 가구만 돼요' }
    if (ctx.homes > 0) return { ok: false, why: '무주택만 돼요 (1주택은 갈아타기 대출만)' }
    const p = P.newborn
    const okIncome = ctx.dual
      ? ctx.income <= p.dualIncomeLimit && ctx.incomeSelf <= p.incomeLimit && ctx.incomeSpouse <= p.incomeLimit
      : ctx.income <= p.incomeLimit
    if (!okIncome) return { ok: false, why: `소득이 기준(${ctx.dual ? '맞벌이 2억' : '1.3억'})을 넘어요` }
    return { ok: true }
  }
  if (key === 'didimdol') {
    if (ctx.homes > 0) return { ok: false, why: '무주택만 돼요' }
    const lim = P.didimdol.incomeLimit
    const limit = Math.max(lim.basic, ctx.firstHome || ctx.kids >= 2 ? lim.firstHomeOrTwoKids : 0, ctx.newlywed ? lim.newlywed : 0)
    const onePersonOk = ctx.newlywed && Math.min(ctx.incomeSelf, ctx.incomeSpouse) > 0 && Math.max(ctx.incomeSelf, ctx.incomeSpouse) <= P.didimdol.newlywedOnePerson
    if (ctx.income > limit && !onePersonOk) return { ok: false, why: `부부 합산 소득이 ${limit / 1e4}만 원을 넘어요` }
    return { ok: true }
  }
  if (key === 'bogeumjari') {
    if (ctx.homes > 1) return { ok: false, why: '무주택이나 1주택만 돼요' }
    const b = P.bogeumjari
    const limit = ctx.newlywed ? b.newlywedIncomeLimit : b.incomeLimit
    // "부부 중 1인 소득 7천 이하" → 부부 각자 7천 이하로 해석 (결혼 페널티 해소 취지)
    const onePersonOk = ctx.newlywed && Math.max(ctx.incomeSelf, ctx.incomeSpouse) <= b.newlywedOnePerson
    if (ctx.income > limit && !onePersonOk) return { ok: false, why: `부부 합산 소득이 ${limit / 1e4}만 원을 넘어요` }
    return { ok: true }
  }
  return { ok: true }
}

const KEYS = ['newborn', 'didimdol', 'bogeumjari', 'bank']

/** 이 집값에서 상품별 대출 한도와 그 이유 */
export function productLimit(key, price, ctx) {
  const P = RULES.products
  const el = eligibility(key, ctx)
  const base = { key, name: P[key].name, rate: rateOf(key, ctx), rateNote: P[key].rateNote }
  if (!el.ok) return { ...base, ok: false, why: el.why, limit: 0 }

  let cap, priceLimit, ltv
  if (key === 'newborn') {
    cap = P.newborn.cap
    priceLimit = P.newborn.priceLimit
    ltv = policyLtv(ctx)
  } else if (key === 'didimdol') {
    const special = ctx.newlywed || ctx.kids >= 2
    cap = special ? P.didimdol.caps.newlywedOrTwoKids : ctx.firstHome ? P.didimdol.caps.firstHome : P.didimdol.caps.basic
    priceLimit = special ? P.didimdol.priceLimit.newlywedOrTwoKids : P.didimdol.priceLimit.basic
    ltv = policyLtv(ctx)
  } else if (key === 'bogeumjari') {
    cap = ctx.firstHome ? P.bogeumjari.caps.firstHome : P.bogeumjari.caps.basic
    priceLimit = P.bogeumjari.priceLimit
    ltv = RULES.ltv.other
  } else {
    priceLimit = Infinity
    if (ctx.homes >= 2) ltv = ctx.capital || ctx.regulated ? RULES.ltv.multiHomeCapital : RULES.ltv.multiHomeLocal
    else if (ctx.firstHome) ltv = ctx.capital || ctx.regulated ? RULES.ltv.firstHomeCapital : RULES.ltv.firstHomeLocal
    else ltv = ctx.regulated ? RULES.ltv.regulated : RULES.ltv.other
    cap = ctx.firstHome ? RULES.firstHomeCap : Infinity
  }

  if (price > priceLimit) {
    return { ...base, ok: false, why: `집값 ${priceLimit / EOK}억 이하만 돼요`, limit: 0, priceLimit }
  }
  const byIncome = incomeLimit(key, ctx)
  const parts = {
    product: cap,
    ltv: price * ltv,
    region: regionCap(price, ctx),
    income: byIncome.amount,
  }
  const limit = Math.max(0, Math.floor(Math.min(parts.product, parts.ltv, parts.region, parts.income)))
  const binding = Object.entries(parts).reduce((a, b) => (b[1] < a[1] ? b : a))[0]
  return { ...base, ok: true, limit, parts, binding, ltv, priceLimit, incomeRatio: byIncome.ratio, stress: byIncome.stress }
}

export function allProducts(price, ctx) {
  return KEYS.map((k) => productLimit(k, price, ctx))
}

// ── 부대비용 ─────────────────────────────────────────
export function seriousCosts(price, ctx, exclusiveM2 = 84) {
  let tax = Math.round(price * acquisitionTaxRate(price, exclusiveM2))
  let relief = 0
  if (ctx.firstHome && price <= RULES.firstHomeTaxRelief.priceLimit) {
    relief = Math.min(tax, RULES.firstHomeTaxRelief.max)
    tax -= relief
  }
  const brokerage = Math.round(price * brokerageRate(price))
  const etc = Math.round(price * RULES.etcRate)
  return { tax, relief, brokerage, etc, total: tax + brokerage + etc }
}

/**
 * 살 수 있는 가장 비싼 집 찾기.
 * monthlyBudget 이 있으면 그 월 상환액 안에서, 없으면 은행 한도 끝까지.
 */
export function findBestHome(ctx, monthlyBudget = null) {
  let best = null
  for (let price = STEP; price <= MAX_PRICE; price += STEP) {
    const need = price + seriousCosts(price, ctx).total - ctx.seed
    if (need <= 0) {
      best = { price, loan: 0, product: null, monthly: 0 }
      continue
    }
    let pick = null
    for (const p of allProducts(price, ctx)) {
      if (!p.ok) continue
      const affordable = monthlyBudget == null ? Infinity : pv(monthlyBudget, p.rate)
      if (need <= Math.min(p.limit, affordable) && (!pick || p.rate < pick.rate)) pick = p
    }
    if (pick) best = { price, loan: need, product: pick, monthly: pmt(need, pick.rate) }
  }
  return best ?? { price: 0, loan: 0, product: null, monthly: 0 }
}

/** 대출 금액을 정했을 때 살 수 있는 집값 (슬라이더용) */
export function homeForLoan(ctx, loan) {
  let lo = 0
  let hi = MAX_PRICE
  const cash = ctx.seed + loan
  for (let i = 0; i < 60; i++) {
    const mid = (lo + hi) / 2
    if (mid + seriousCosts(mid, ctx).total <= cash) lo = mid
    else hi = mid
  }
  const price = Math.floor(lo / 1e5) * 1e5
  const products = allProducts(price, ctx).filter((p) => p.ok && p.limit >= loan)
  const product = products.sort((a, b) => a.rate - b.rate)[0] ?? null
  const maxHere = Math.max(0, ...allProducts(price, ctx).map((p) => p.limit))
  return { price, product, maxHere, monthly: product ? pmt(loan, product.rate) : null }
}

/** 결과 한 번에 */
export function analyze(input) {
  const ctx = makeContext(input)
  const max = findBestHome(ctx)
  const budget = Math.max(0, ctx.surplus)
  const comfortable = findBestHome(ctx, budget * RULES.comfort.comfortable)
  const tight = findBestHome(ctx, budget * RULES.comfort.tight)
  return { ctx, max, comfortable, tight, productsAtMax: allProducts(max.price, ctx) }
}
