import { test } from 'node:test'
import assert from 'node:assert/strict'
import { pmt, pv, netMonthlyOf, makeContext, productLimit, eligibility, analyze, homeForLoan, seriousCosts } from './serious.js'

const EOK = 1e8
const MAN = 1e4

const base = {
  incomeSelf: 3500 * MAN,
  incomeSpouse: 0,
  seed: 7000 * MAN,
  living: 100 * MAN,
  otherDebt: 0,
  married: 'no',
  kids: 0,
  babyRecent: false,
  firstHome: true,
  homes: 0,
  region: 'local',
  rateType: 'periodic',
}

test('원리금균등: pmt 와 pv 는 서로 반대', () => {
  const m = pmt(3 * EOK, 0.04, 30)
  assert.ok(Math.abs(m - 1432246) < 1) // 3억, 4%, 30년 ≈ 143.2만
  assert.ok(Math.abs(pv(m, 0.04, 30) - 3 * EOK) < 1)
})

test('세후 월급 추정: 연봉 5천 → 약 352만', () => {
  assert.ok(Math.abs(netMonthlyOf(5000 * MAN) - 3520833) < 1)
})

test('디딤돌: 생애최초 연봉 3,500 → 대상, 한도 2.4억, 집값 5억 이하', () => {
  const ctx = makeContext(base)
  assert.equal(eligibility('didimdol', ctx).ok, true)
  const p = productLimit('didimdol', 4 * EOK, ctx)
  assert.equal(p.parts.product, 2.4 * EOK)
  assert.equal(p.parts.ltv, 4 * EOK * 0.8) // 지방 생애최초 80%
  assert.equal(productLimit('didimdol', 5.5 * EOK, ctx).ok, false)
})

test('디딤돌: 소득 기준 넘으면 대상 아님', () => {
  const ctx = makeContext({ ...base, incomeSelf: 7500 * MAN })
  assert.equal(eligibility('didimdol', ctx).ok, false)
  const newlywed = makeContext({ ...base, incomeSelf: 4000 * MAN, incomeSpouse: 4000 * MAN, married: 'newlywed' })
  assert.equal(eligibility('didimdol', newlywed).ok, true) // 신혼 8.5천 이하
})

test('신생아 특례: 맞벌이 합산 2억 이하·각자 1.3억 이하', () => {
  const ok = makeContext({ ...base, married: 'yes', incomeSelf: 1.2 * EOK, incomeSpouse: 0.7 * EOK, babyRecent: true })
  assert.equal(eligibility('newborn', ok).ok, true)
  const over = makeContext({ ...base, married: 'yes', incomeSelf: 1.4 * EOK, incomeSpouse: 0.5 * EOK, babyRecent: true })
  assert.equal(eligibility('newborn', over).ok, false)
  const single = makeContext({ ...base, incomeSelf: 1.4 * EOK, babyRecent: true })
  assert.equal(eligibility('newborn', single).ok, false)
})

test('은행 주담대: 서울 생애최초 LTV 70%, 금액 상한 6억', () => {
  const ctx = makeContext({ ...base, region: 'seoul', incomeSelf: 3 * EOK })
  const p = productLimit('bank', 12 * EOK, ctx)
  assert.equal(p.parts.ltv, 12 * EOK * 0.7)
  assert.equal(p.limit, 6 * EOK)
  assert.equal(p.binding, 'product') // 생애최초 6억 = 지역 상한 6억, 먼저 나온 쪽
})

test('은행 주담대: 서울 생애최초 아니면 LTV 40%', () => {
  const ctx = makeContext({ ...base, region: 'seoul', incomeSelf: 3 * EOK, firstHome: false })
  assert.equal(productLimit('bank', 10 * EOK, ctx).limit, 4 * EOK)
})

test('은행 주담대: 인천(수도권 비규제)도 금액 상한, 2주택이면 0', () => {
  const ctx = makeContext({ ...base, region: 'capital', incomeSelf: 3 * EOK, firstHome: false })
  assert.equal(productLimit('bank', 20 * EOK, ctx).limit, 4 * EOK) // 70%=14억 → 15~25억 상한 4억
  const multi = makeContext({ ...base, region: 'capital', incomeSelf: 3 * EOK, homes: 2 })
  assert.equal(productLimit('bank', 5 * EOK, multi).limit, 0)
})

test('은행 주담대: 스트레스 금리는 고정금리면 0, 변동이면 수도권 3%', () => {
  const fixed = productLimit('bank', 5 * EOK, makeContext({ ...base, region: 'seoul', rateType: 'fixed' }))
  const variable = productLimit('bank', 5 * EOK, makeContext({ ...base, region: 'seoul', rateType: 'variable' }))
  assert.equal(fixed.stress, 0)
  assert.equal(variable.stress, 0.03)
  assert.ok(fixed.parts.income > variable.parts.income)
})

test('생애최초 취득세 감면 최대 200만', () => {
  const ctx = makeContext(base)
  const c = seriousCosts(5 * EOK, ctx)
  assert.equal(c.relief, 200 * MAN)
  assert.equal(c.tax, 5 * EOK * 0.011 - 200 * MAN)
})

test('종합: 최대 ≥ 빠듯 ≥ 편함, 돈이 맞아떨어짐', () => {
  const r = analyze(base)
  assert.ok(r.max.price >= r.tight.price && r.tight.price >= r.comfortable.price)
  for (const s of [r.max, r.tight, r.comfortable]) {
    const need = s.price + seriousCosts(s.price, r.ctx).total - base.seed
    assert.ok(Math.abs(need - s.loan) < 1 || (s.loan === 0 && need <= 0))
  }
  // 편함: 월 상환액이 여윳돈 70% 이내
  assert.ok(r.comfortable.monthly <= r.ctx.surplus * 0.7 + 1)
})

test('여윳돈이 없으면 적정 대출 0, 종잣돈만큼만', () => {
  const r = analyze({ ...base, living: 1000 * MAN })
  assert.equal(r.comfortable.loan, 0)
  assert.ok(r.comfortable.price > 0 && r.comfortable.price < base.seed)
})

test('슬라이더: 대출 금액 → 집값', () => {
  const ctx = makeContext(base)
  const h = homeForLoan(ctx, 1 * EOK)
  assert.ok(h.price + seriousCosts(h.price, ctx).total <= base.seed + 1 * EOK)
  assert.ok(h.product)
})

test('정책대출 금리: 소득 구간별 금리표, 디딤돌 지방 0.2%p 인하', () => {
  const seoul = makeContext({ ...base, region: 'seoul' }) // 3,500만 → 2천~4천 구간
  assert.equal(productLimit('didimdol', 3 * EOK, seoul).rate, 0.0345)
  assert.equal(productLimit('didimdol', 3 * EOK, makeContext(base)).rate.toFixed(4), '0.0325')
  const nb = makeContext({ ...base, married: 'yes', incomeSelf: 1 * EOK, incomeSpouse: 0.6 * EOK, babyRecent: true })
  assert.equal(productLimit('newborn', 5 * EOK, nb).rate, 0.0415) // 1.5억~1.7억
  assert.equal(productLimit('bank', 5 * EOK, nb).rate, 0.0498)
})

test('스트레스 DSR: 지방 주기형 0.75% × 30%', () => {
  const p = productLimit('bank', 3 * EOK, makeContext({ ...base, rateType: 'periodic' }))
  assert.equal(p.stress.toFixed(5), '0.00225')
  const c = productLimit('bank', 3 * EOK, makeContext({ ...base, region: 'capital', rateType: 'mixed' }))
  assert.equal(c.stress.toFixed(4), '0.0240')
})

test('신혼: 디딤돌은 1인 6천 이하, 보금자리는 1인 7천 이하면 합산 초과도 가능', () => {
  const ctx = makeContext({ ...base, married: 'newlywed', incomeSelf: 5500 * MAN, incomeSpouse: 5000 * MAN })
  assert.equal(eligibility('didimdol', ctx).ok, true)
  assert.equal(eligibility('bogeumjari', ctx).ok, true)
  const over = makeContext({ ...base, married: 'newlywed', incomeSelf: 8000 * MAN, incomeSpouse: 7500 * MAN })
  assert.equal(eligibility('didimdol', over).ok, false)
  assert.equal(eligibility('bogeumjari', over).ok, false)
})
