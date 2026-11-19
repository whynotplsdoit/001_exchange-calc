import { useEffect, useState } from 'react'
import {
  FALLBACK_RATES,
  convert,
  fetchRates,
  formatAmount,
  formatRate,
  formatTime,
} from './rates.js'
import './App.css'

// 계산기에서 쓰는 통화 4개
const CURRENCIES = [
  { code: 'KRW', name: '대한민국 원' },
  { code: 'USD', name: '미국 달러' },
  { code: 'JPY', name: '일본 엔' },
  { code: 'EUR', name: '유로' },
]

function App() {
  const [amount, setAmount] = useState('')
  const [base, setBase] = useState('USD')

  // 환율 상태: loading(받는 중) → live(받아옴) 또는 fallback(실패, 임시 환율 사용)
  const [rates, setRates] = useState(FALLBACK_RATES)
  const [status, setStatus] = useState('loading')
  const [updatedAt, setUpdatedAt] = useState(null)

  // 앱을 열 때 한 번 최신 환율을 받아옵니다.
  useEffect(() => {
    fetchRates()
      .then((result) => {
        setRates(result.rates)
        setUpdatedAt(result.updatedAt)
        setStatus('live')
      })
      .catch(() => setStatus('fallback'))
  }, [])

  // 입력칸이 비어 있거나 숫자가 아니면 0, 음수면 안내 후 0으로 계산
  const parsed = Number(amount)
  const isNegative = parsed < 0
  const value = Number.isFinite(parsed) && !isNegative ? parsed : 0
  const targets = CURRENCIES.filter((c) => c.code !== base)

  return (
    <main className="calc">
      <h1>환율 계산기</h1>

      {status === 'loading' && (
        <p className="notice info" role="status">
          최신 환율을 불러오는 중…
        </p>
      )}
      {status === 'live' && (
        <p className="notice info" role="status">
          환율 기준: {formatTime(updatedAt)}
          <br />
          시장 기준 환율이며, 은행·카드 적용 환율과 다를 수 있습니다.
        </p>
      )}
      {status === 'fallback' && (
        <p className="notice" role="note">
          ⚠️ 최신 환율을 불러오지 못했습니다. 참고용 임시 환율로 계산합니다. 실제
          환율과 다를 수 있습니다.
        </p>
      )}

      <section className="input-row">
        <label htmlFor="amount">금액</label>
        <input
          id="amount"
          type="number"
          inputMode="decimal"
          min="0"
          placeholder="0"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          aria-invalid={isNegative}
        />
        {isNegative && <p className="error">0 이상의 금액을 입력해 주세요.</p>}

        <label htmlFor="base">기준 통화</label>
        <select id="base" value={base} onChange={(e) => setBase(e.target.value)}>
          {CURRENCIES.map((c) => (
            <option key={c.code} value={c.code}>
              {c.code} · {c.name}
            </option>
          ))}
        </select>
      </section>

      <ul className="results">
        {targets.map((c) => (
          <li key={c.code}>
            <div className="result-main">
              <span className="result-code">{c.code}</span>
              <span className="result-value">
                {formatAmount(convert(rates, value, base, c.code), c.code)}
              </span>
            </div>
            <div className="result-rate">
              1 {base} = {formatRate(convert(rates, 1, base, c.code))} {c.code}
            </div>
          </li>
        ))}
      </ul>

      <footer className="footer">
        <a href="https://www.exchangerate-api.com" target="_blank" rel="noreferrer">
          Rates By Exchange Rate API
        </a>
      </footer>
    </main>
  )
}

export default App
