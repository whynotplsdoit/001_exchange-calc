import { useEffect, useState } from 'react'
import {
  FALLBACK_RATES,
  convert,
  fetchRates,
  formatAmount,
  formatRate,
  formatTime,
} from './rates.js'
import {
  COMMON_CODES,
  loadAddedCodes,
  saveAddedCodes,
  sortByName,
} from './currencies.js'
import CurrencyPicker from './CurrencyPicker.jsx'
import './App.css'

function App() {
  const [amount, setAmount] = useState('')
  // 한국 사용자 기준: 원화를 외화로 바꾸는 것이 기본
  const [base, setBase] = useState('KRW')
  const [target, setTarget] = useState('USD')

  // 환율 상태: loading(받는 중) → live(받아옴) 또는 fallback(실패, 임시 환율 사용)
  const [rates, setRates] = useState(FALLBACK_RATES)
  const [status, setStatus] = useState('loading')
  const [updatedAt, setUpdatedAt] = useState(null)

  // 사용자가 검색해서 추가한 통화 (이 브라우저에 저장)
  const [addedCodes, setAddedCodes] = useState(loadAddedCodes)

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

  // 같은 통화를 고르면 두 통화를 서로 바꿔서 항상 다른 통화가 되게 합니다.
  const changeBase = (code) => {
    if (code === target) setTarget(base)
    setBase(code)
  }
  const changeTarget = (code) => {
    if (code === base) setBase(target)
    setTarget(code)
  }
  const swap = () => {
    setBase(target)
    setTarget(base)
  }

  // 목록에 보일 통화: 기본 20여 개 + 추가한 통화 (환율이 있는 것만)
  const myCodes = [...new Set([...COMMON_CODES, ...addedCodes])].filter((c) => rates[c])
  // 검색해서 추가할 수 있는 통화: 온라인일 때 받아온 나머지 전부
  const canAdd = status === 'live'
  const extraCodes = canAdd ? sortByName(Object.keys(rates).filter((c) => !myCodes.includes(c))) : []

  const addIfNew = (code, isNew) => {
    if (!isNew) return
    const next = [...addedCodes, code]
    setAddedCodes(next)
    saveAddedCodes(next)
  }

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

      </section>

      <CurrencyPicker
        label="기준 통화"
        value={base}
        myCodes={myCodes}
        extraCodes={extraCodes}
        canAdd={canAdd}
        onSelect={(code, isNew) => {
          addIfNew(code, isNew)
          changeBase(code)
        }}
      />

      <button type="button" className="swap" onClick={swap} aria-label="두 통화 맞바꾸기">
        ⇅ 맞바꾸기
      </button>

      <CurrencyPicker
        label="바꿀 통화"
        value={target}
        myCodes={myCodes}
        extraCodes={extraCodes}
        canAdd={canAdd}
        onSelect={(code, isNew) => {
          addIfNew(code, isNew)
          changeTarget(code)
        }}
      />

      <section className="result" aria-live="polite">
        <div className="result-from">
          {formatAmount(value, base)} {base} =
        </div>
        <div className="result-value">
          {formatAmount(convert(rates, value, base, target), target)} {target}
        </div>
        <div className="result-rate">
          1 {base} = {formatRate(convert(rates, 1, base, target))} {target}
        </div>
      </section>

      <footer className="footer">
        <a href="https://www.exchangerate-api.com" target="_blank" rel="noreferrer">
          Rates By Exchange Rate API
        </a>
      </footer>
    </main>
  )
}

export default App
