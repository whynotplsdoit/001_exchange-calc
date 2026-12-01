import { test } from 'node:test'
import assert from 'node:assert/strict'
import { acquisitionTaxRate, maxLoan, extraCosts, yearsToBuy, formatWon, formatEok } from './calc.js'
import { eraOf, verdict } from './funny.js'

const EOK = 1e8

test('취득세: 6억 1%, 9억 3%, 그 사이는 구간 계산 (지방교육세 포함)', () => {
  assert.equal(acquisitionTaxRate(5 * EOK, 84).toFixed(4), '0.0110')
  assert.equal(acquisitionTaxRate(7.5 * EOK, 84).toFixed(4), '0.0220')
  assert.equal(acquisitionTaxRate(30 * EOK, 84).toFixed(4), '0.0330')
  assert.equal(acquisitionTaxRate(30 * EOK, 120).toFixed(4), '0.0350') // 85㎡ 초과 농특세
})

test('대출 최대: LTV 40%와 금액 상한 중 작은 값', () => {
  assert.equal(maxLoan(10 * EOK), 4 * EOK) // 40% = 4억 < 6억
  assert.equal(maxLoan(15 * EOK), 6 * EOK) // 40% = 6억 = 상한
  assert.equal(maxLoan(20 * EOK), 4 * EOK) // 15~25억 상한 4억
  assert.equal(maxLoan(50 * EOK), 2 * EOK) // 25억 초과 2억
  assert.equal(maxLoan(10 * EOK, false), 7 * EOK) // 비규제 70%
})

test('부대비용 합계', () => {
  const c = extraCosts(30 * EOK, 84)
  assert.equal(c.tax, 0.99 * EOK)
  assert.equal(c.brokerage, 0.21 * EOK)
  assert.equal(c.total, c.tax + c.brokerage + c.etc)
})

test('몇 년: 집값 그대로', () => {
  // 10억, 85㎡ 이하: 세금 3.3% + 중개 0.5% + 기타 0.3% = 4.1억...
  const r = yearsToBuy({ price: 10 * EOK, seed: 0, monthlySaving: 100e4, exclusiveM2: 84, useLoan: false })
  const need = 10 * EOK * (1 + 0.033 + 0.005 + 0.003)
  assert.equal(r.totalMonths, Math.ceil(need / 100e4))
  assert.equal(r.never, false)
})

test('몇 년: 이미 돈이 충분하면 0년', () => {
  const r = yearsToBuy({ price: 5 * EOK, seed: 10 * EOK, monthlySaving: 0, exclusiveM2: 84, useLoan: true })
  assert.deepEqual([r.years, r.months], [0, 0])
})

test('몇 년: 저축 0이면 평생 불가', () => {
  assert.equal(yearsToBuy({ price: 5 * EOK, seed: 0, monthlySaving: 0, exclusiveM2: 84 }).never, true)
})

test('몇 년: 집값 상승이 저축을 이기면 평생 불가', () => {
  const r = yearsToBuy({ price: 50 * EOK, seed: 0, monthlySaving: 100e4, exclusiveM2: 84, useLoan: true, growth: 0.03 })
  assert.equal(r.never, true)
})

test('몇 년: 대출 끼면 더 빨라짐', () => {
  const base = { price: 10 * EOK, seed: 1 * EOK, monthlySaving: 200e4, exclusiveM2: 84 }
  const a = yearsToBuy({ ...base, useLoan: false })
  const b = yearsToBuy({ ...base, useLoan: true })
  assert.ok(b.totalMonths < a.totalMonths)
})

test('표시 형식', () => {
  assert.equal(formatWon(52.3 * EOK), '52억 3,000만 원')
  assert.equal(formatWon(3500e4), '3,500만 원')
  assert.equal(formatEok(52.3 * EOK), '52.3억')
  assert.equal(formatEok(8 * EOK), '8억')
})

test('시대 비유', () => {
  assert.equal(eraOf(1594), '임진왜란 무렵')
  assert.equal(eraOf(1508), '훈민정음 반포 62년 뒤')
  assert.equal(eraOf(-3000), '고조선 건국보다 667년 전')
  assert.equal(verdict({ years: 400, months: 0, never: false }).emoji, '🪦')
})

test('오피스텔은 취득세 4.6%', () => {
  assert.equal(acquisitionTaxRate(60 * EOK, 181, 'officetel'), 0.046)
})
