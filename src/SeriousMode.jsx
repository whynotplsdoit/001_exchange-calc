import { useEffect, useMemo, useState } from 'react'
import { RULES } from './data/rules.js'
import { analyze, homeForLoan, allProducts, seriousCosts, pmt } from './lib/serious.js'
import { formatWon, formatEok } from './lib/calc.js'
import Emoji from './Emoji.jsx'

const MAN = 1e4
const KEY = 'serious-inputs'

const DEFAULTS = {
  married: 'no',
  kids: 0,
  babyRecent: false,
  firstHome: true,
  homes: 0,
  incomeSelfMan: '',
  incomeSpouseMan: '',
  netOverrideMan: '',
  seedMan: '',
  livingMan: '',
  otherDebtMan: '',
  region: 'seoul',
}

function load() {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY)) ?? {}
    const fun = JSON.parse(localStorage.getItem('reality-inputs')) ?? {}
    return { ...DEFAULTS, seedMan: fun.seedMan ?? '', ...saved }
  } catch {
    return DEFAULTS
  }
}

const num = (s) => Number(String(s).replace(/\D/g, '')) || 0
const digits = (s) => s.replace(/\D/g, '')
const pct = (x) => `${Math.round(x * 100)}%`

const STEPS = ['가구', '연봉', '모은 돈', '생활비', '지역']

export default function SeriousMode({ onFun }) {
  const [v, setV] = useState(load)
  const [step, setStep] = useState(0)
  const [showResult, setShowResult] = useState(false)
  const set = (patch) => setV((old) => ({ ...old, ...patch }))

  useEffect(() => {
    localStorage.setItem(KEY, JSON.stringify(v))
  }, [v])

  const married = v.married !== 'no'
  const canNext = [
    true,
    num(v.incomeSelfMan) > 0 || (married && num(v.incomeSpouseMan) > 0),
    v.seedMan !== '',
    v.livingMan !== '',
    true,
  ][step]

  function next() {
    if (step < STEPS.length - 1) setStep(step + 1)
    else setShowResult(true)
    window.scrollTo(0, 0)
  }

  if (showResult) {
    return (
      <Result
        v={v}
        onEdit={() => {
          setShowResult(false)
          setStep(0)
        }}
        onFun={onFun}
      />
    )
  }

  return (
    <section className="card">
      <div className="progress">
        {STEPS.map((s, i) => (
          <button key={s} className={i === step ? 'on' : i < step ? 'done' : ''} onClick={() => i < step && setStep(i)}>
            {s}
          </button>
        ))}
      </div>

      {step === 0 && (
        <>
          <h2>어떤 가구예요?</h2>
          <Choice
            label="결혼"
            value={v.married}
            options={[
              ['no', '안 했어요'],
              ['newlywed', '신혼 (7년 이내)'],
              ['yes', '7년 넘었어요'],
            ]}
            onChange={(married) => set({ married })}
          />
          <Choice
            label="자녀"
            value={v.kids}
            options={[
              [0, '없음'],
              [1, '1명'],
              [2, '2명'],
              [3, '3명 이상'],
            ]}
            onChange={(kids) => set({ kids })}
          />
          <Toggle label="최근 2년 안에 아이가 태어났어요" hint="신생아 특례대출 대상인지 볼게요" value={v.babyRecent} onChange={(babyRecent) => set({ babyRecent })} />
          <Choice
            label="지금 가진 집"
            value={v.homes}
            options={[
              [0, '없어요'],
              [1, '1채 (팔 예정)'],
              [2, '2채 이상'],
            ]}
            onChange={(homes) => set({ homes, firstHome: homes === 0 ? v.firstHome : false })}
          />
          {v.homes === 0 && (
            <Toggle
              label="집을 사는 게 처음이에요 (생애최초)"
              hint="본인·배우자 모두 집을 가져본 적이 없으면 대출을 더 받을 수 있어요"
              value={v.firstHome}
              onChange={(firstHome) => set({ firstHome })}
            />
          )}
        </>
      )}

      {step === 1 && (
        <>
          <h2>연봉이 얼마예요?</h2>
          <p className="hint">세금 떼기 전, 1년 기준이에요.</p>
          <MoneyField label="내 연봉" value={v.incomeSelfMan} placeholder="4000" onChange={(incomeSelfMan) => set({ incomeSelfMan })} />
          {married && <MoneyField label="배우자 연봉" value={v.incomeSpouseMan} placeholder="0" onChange={(incomeSpouseMan) => set({ incomeSpouseMan })} />}
          <details className="breakdown">
            <summary>세후 월급을 정확히 알아요</summary>
            <MoneyField
              label="한 달 실수령액 (부부 합계)"
              value={v.netOverrideMan}
              placeholder="비워두면 연봉으로 대략 계산"
              onChange={(netOverrideMan) => set({ netOverrideMan })}
            />
          </details>
        </>
      )}

      {step === 2 && (
        <>
          <h2>지금 모아둔 돈은요?</h2>
          <p className="hint">집 사는 데 쓸 수 있는 돈 전부 (예금, 적금, 전세 보증금 돌려받을 돈 등)</p>
          <MoneyField label="모아둔 돈" value={v.seedMan} placeholder="5000" onChange={(seedMan) => set({ seedMan })} />
        </>
      )}

      {step === 3 && (
        <>
          <h2>한 달에 얼마 쓰세요?</h2>
          <p className="hint">집을 산 뒤에도 드는 생활비예요. 월세는 빼고, 관리비·식비·보험·용돈 등을 넣어주세요.</p>
          <MoneyField label="한 달 생활비" value={v.livingMan} placeholder="150" onChange={(livingMan) => set({ livingMan })} />
          <MoneyField
            label="이미 갚고 있는 대출 (선택)"
            hint="학자금, 자동차 할부, 신용대출 등 한 달 상환액"
            value={v.otherDebtMan}
            placeholder="0"
            onChange={(otherDebtMan) => set({ otherDebtMan })}
          />
        </>
      )}

      {step === 4 && (
        <>
          <h2>어디에 살고 싶어요?</h2>
          <div className="region-list">
            {Object.entries(RULES.regions).map(([key, r]) => (
              <button key={key} className={`complex ${v.region === key ? 'on' : ''}`} onClick={() => set({ region: key })}>
                <strong>{r.label}</strong>
                <span>{key === 'gyeonggiReg' ? RULES.gyeonggiRegulatedAreas : r.regulated ? '규제지역' : r.capital ? '수도권' : ''}</span>
              </button>
            ))}
          </div>
        </>
      )}

      <div className="row">
        {step > 0 && (
          <button className="ghost" onClick={() => setStep(step - 1)}>
            ← 이전
          </button>
        )}
        <button className="primary" disabled={!canNext} onClick={next}>
          {step === STEPS.length - 1 ? '결과 보기' : '다음'}
        </button>
      </div>
    </section>
  )
}

function Result({ v, onEdit, onFun }) {
  const [rateType, setRateType] = useState('periodic')
  const [rateText, setRateText] = useState('')
  const rateOverride = rateText !== '' && Number(rateText) > 0 ? Number(rateText) / 100 : undefined

  const input = useMemo(
    () => ({
      incomeSelf: num(v.incomeSelfMan) * MAN,
      incomeSpouse: num(v.incomeSpouseMan) * MAN,
      netMonthlyOverride: num(v.netOverrideMan) * MAN || undefined,
      seed: num(v.seedMan) * MAN,
      living: num(v.livingMan) * MAN,
      otherDebt: num(v.otherDebtMan) * MAN,
      married: v.married,
      kids: v.kids,
      babyRecent: v.babyRecent,
      firstHome: v.firstHome,
      homes: v.homes,
      region: v.region,
      rateType,
      rateOverride,
    }),
    [v, rateType, rateOverride],
  )
  const r = useMemo(() => analyze(input), [input])
  const { ctx, max, comfortable, tight } = r

  const [loan, setLoan] = useState(null)
  const sliderLoan = Math.min(loan ?? comfortable.loan, max.loan)
  const home = useMemo(() => homeForLoan(ctx, sliderLoan), [ctx, sliderLoan])
  const sliderRate = home.product?.rate ?? r.max.product?.rate ?? RULES.products.bank.rate
  const sliderMonthly = pmt(sliderLoan, sliderRate)
  const feel =
    sliderLoan === 0
      ? { emoji: '😌', text: '대출 없이' }
      : sliderMonthly <= ctx.surplus * RULES.comfort.comfortable
        ? { emoji: '😌', text: '편하게 갚을 수 있어요' }
        : sliderMonthly <= ctx.surplus
          ? { emoji: '😬', text: '빠듯해요. 저축은 거의 못 해요' }
          : { emoji: '🚨', text: '생활비가 모자라요' }
  const costs = seriousCosts(home.price, ctx)
  const products = allProducts(home.price, ctx)
  const sameAll = max.price === comfortable.price
  const net = ctx.netMonthly

  function toFun() {
    localStorage.setItem('reality-inputs', JSON.stringify({ seedMan: v.seedMan, monthlyMan: String(Math.max(0, Math.round(ctx.surplus / MAN))) }))
    onFun()
  }

  return (
    <section className="card result serious-result">
      <p className="target-line">
        세후 월급 약 <b>{formatWon(net)}</b> · 생활비·기존 대출 빼고 남는 돈 <b>{formatWon(Math.max(0, ctx.surplus))}</b>
      </p>

      {ctx.surplus <= 0 && <p className="warn">생활비와 기존 대출이 월급보다 많아요. 지금은 모아둔 돈으로만 계산했어요.</p>}

      <ol className="answers">
        <li>
          <p className="q">① 은행이 빌려줄 수 있는 최대</p>
          <p className="a">{formatEok(max.loan)}</p>
          <p className="d">
            {max.product ? `${max.product.name} 기준 · ${formatEok(max.price)}짜리 집까지` : '대출 없이 모아둔 돈으로만'}
            {max.loan > 0 && ` · 월 ${formatWon(max.monthly)}`}
          </p>
        </li>
        <li>
          <p className="q">② 내가 감당할 수 있는 대출</p>
          <div className="pair">
            <div>
              <span><Emoji e="😌" /> 편하게</span>
              <b>{formatEok(comfortable.loan)}</b>
              <small>
                월 {formatWon(comfortable.monthly)} {net > 0 && `(월급의 ${pct(comfortable.monthly / net)})`}
              </small>
            </div>
            <div>
              <span><Emoji e="😬" /> 빠듯하게</span>
              <b>{formatEok(tight.loan)}</b>
              <small>
                월 {formatWon(tight.monthly)} {net > 0 && `(월급의 ${pct(tight.monthly / net)})`}
              </small>
            </div>
          </div>
          {sameAll && <p className="d">은행 한도가 먼저 걸려서, 감당할 수 있는 금액보다 대출이 적게 나와요.</p>}
        </li>
        <li className="main">
          <p className="q">③ 그럼 살 수 있는 집</p>
          <p className="a">
            {comfortable.price === tight.price ? `약 ${formatEok(comfortable.price)}` : `약 ${formatEok(comfortable.price)} ~ ${formatEok(tight.price)}`}
          </p>
          <p className="d">모아둔 돈 {formatWon(ctx.seed)} + 대출 − 세금·중개비 등</p>
        </li>
      </ol>

      <div className="slider-box">
        <p className="q">대출 금액을 움직여 보세요</p>
        <input
          type="range"
          min={0}
          max={Math.max(max.loan, 1)}
          step={100 * MAN}
          value={sliderLoan}
          onChange={(e) => setLoan(Number(e.target.value))}
          disabled={max.loan <= 0}
        />
        <div className="slider-out">
          <div>
            <span>대출</span>
            <b>{formatEok(sliderLoan)}</b>
          </div>
          <div>
            <span>월 상환</span>
            <b>{formatWon(sliderMonthly)}</b>
          </div>
          <div>
            <span>살 수 있는 집</span>
            <b>{formatEok(home.price)}</b>
          </div>
        </div>
        <p className="feel">
          <Emoji e={feel.emoji} /> {feel.text}
          {net > 0 && sliderLoan > 0 && ` · 월급의 ${pct(sliderMonthly / net)}`}
        </p>
        {sliderLoan > home.maxHere && <p className="warn">이 집값에서는 대출이 {formatEok(home.maxHere)}까지만 나와요.</p>}
      </div>

      <div className="rate-box">
        <label>
          금리 방식
          <select value={rateType} onChange={(e) => setRateType(e.target.value)}>
            {Object.entries(RULES.rateTypes).map(([k, label]) => (
              <option key={k} value={k}>
                {label}
              </option>
            ))}
          </select>
        </label>
        <label>
          금리 바꿔보기
          <span className="unit-input">
            <input inputMode="decimal" value={rateText} placeholder={`${(sliderRate * 100).toFixed(2)}`} onChange={(e) => setRateText(e.target.value.replace(/[^\d.]/g, ''))} />%
          </span>
        </label>
        <p className="hint">
          {rateOverride ? '모든 대출에 이 금리를 적용했어요.' : '비워두면 대출 종류별 대표 금리로 계산해요.'} 금리 방식은 은행 대출 한도에만 영향을 줘요 (변동금리일수록 한도를 더
          깐깐하게 봐요).
        </p>
      </div>

      <details className="breakdown">
        <summary>왜 이 금액이에요? ({formatEok(home.price)}짜리 집 기준)</summary>
        <ul className="products">
          {products.map((p) => (
            <li key={p.key} className={p.ok ? '' : 'off'}>
              <div className="p-head">
                <strong>{p.name}</strong>
                <b>{p.ok ? formatEok(p.limit) : '대상 아님'}</b>
              </div>
              {p.ok ? (
                <ul className="parts">
                  <Part label="상품 한도" value={p.parts.product} on={p.binding === 'product'} />
                  <Part label={`집값의 ${pct(p.ltv)} (LTV)`} value={p.parts.ltv} on={p.binding === 'ltv'} />
                  <Part label="수도권·규제지역 금액 상한" value={p.parts.region} on={p.binding === 'region'} />
                  <Part
                    label={`연봉 대비 상환액 ${pct(p.incomeRatio)}까지${p.stress ? ` (금리 +${(p.stress * 100).toFixed(1)}%p로 심사)` : ''}`}
                    value={p.parts.income}
                    on={p.binding === 'income'}
                  />
                  <li className="rate">
                    금리 {(p.rate * 100).toFixed(2)}% {p.rateNote && !rateOverride ? `(${p.rateNote})` : ''}
                  </li>
                </ul>
              ) : (
                <p className="hint">{p.why}</p>
              )}
            </li>
          ))}
        </ul>
        <p className="hint">각 대출은 위 조건 중 가장 작은 금액(굵게)까지 나와요.</p>

        <table>
          <tbody>
            <tr>
              <th>집값</th>
              <td>{formatWon(home.price)}</td>
            </tr>
            <tr>
              <th>취득세 등{costs.relief > 0 ? ' (생애최초 감면 반영)' : ''}</th>
              <td>+ {formatWon(costs.tax)}</td>
            </tr>
            <tr>
              <th>중개보수</th>
              <td>+ {formatWon(costs.brokerage)}</td>
            </tr>
            <tr>
              <th>등기·이사 등</th>
              <td>+ {formatWon(costs.etc)}</td>
            </tr>
            <tr>
              <th>대출</th>
              <td>− {formatWon(sliderLoan)}</td>
            </tr>
            <tr className="sum">
              <th>내 돈</th>
              <td>{formatWon(home.price + costs.total - sliderLoan)}</td>
            </tr>
          </tbody>
        </table>
        <p className="hint">
          30년 원리금균등 상환 기준. 세후 월급{v.netOverrideMan ? '은 입력한 값' : '은 연봉으로 대략 계산한 값'}이에요. 정책대출은 실제로는 순자산·면적 등 조건이 더 있어요.
        </p>
      </details>

      <div className="row">
        <button className="ghost" onClick={onEdit}>
          ← 입력 바꾸기
        </button>
        <button className="ghost" onClick={toFun}>
          <Emoji e="🫠" /> 꿈의 집은 몇 년?
        </button>
      </div>
    </section>
  )
}

function Part({ label, value, on }) {
  if (!Number.isFinite(value)) return null
  return (
    <li className={on ? 'on' : ''}>
      <span>{label}</span>
      <span>{formatEok(value)}</span>
    </li>
  )
}

function Choice({ label, value, options, onChange }) {
  return (
    <div className="choice">
      <p>{label}</p>
      <div className="types">
        {options.map(([val, text]) => (
          <button key={String(val)} className={`chip ${value === val ? 'on' : ''}`} onClick={() => onChange(val)}>
            {text}
          </button>
        ))}
      </div>
    </div>
  )
}

function Toggle({ label, hint, value, onChange }) {
  return (
    <label className="toggle">
      <input type="checkbox" checked={value} onChange={(e) => onChange(e.target.checked)} />
      <span>
        {label}
        {hint && <small>{hint}</small>}
      </span>
    </label>
  )
}

function MoneyField({ label, hint, value, placeholder, onChange }) {
  return (
    <label className="field">
      {label}
      {hint && <small>{hint}</small>}
      <span className="unit-input big">
        <input inputMode="numeric" value={value} placeholder={placeholder} onChange={(e) => onChange(digits(e.target.value))} />만 원
      </span>
      {value && <small>{formatWon(Number(value) * MAN)}</small>}
    </label>
  )
}
