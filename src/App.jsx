import { useEffect, useState } from 'react'
import FunMode from './FunMode.jsx'
import SeriousMode from './SeriousMode.jsx'
import { PRICES_CHECKED_AT } from './data/complexes.js'
import { RULES, SOURCES } from './data/rules.js'

const MODES = ['home', 'fun', 'serious']

function modeFromHash() {
  const h = location.hash.replace('#', '')
  return MODES.includes(h) ? h : 'home'
}

export default function App() {
  const [mode, setMode] = useState(modeFromHash)

  useEffect(() => {
    const onHash = () => setMode(modeFromHash())
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])

  function go(next) {
    location.hash = next === 'home' ? '' : next
    setMode(next)
    window.scrollTo(0, 0)
  }

  const title = mode === 'serious' ? '나는 얼마짜리 집을 살 수 있을까?' : '저 집 사려면 몇 년?'
  const kicker = mode === 'serious' ? '진지 모드' : mode === 'fun' ? '현타 모드' : '내 집 계산기'
  const sub =
    mode === 'serious' ? '은행 한도 말고, 내가 감당할 수 있는 만큼' : mode === 'fun' ? '실거래가로 계산하는, 내 월급의 현실' : '첫 집, 감부터 잡아봐요'

  return (
    <main className="app">
      <header className="hero" onClick={() => go('home')}>
        <p className="kicker">{kicker}</p>
        <h1>{mode === 'home' ? '내 집, 얼마면 돼?' : title}</h1>
        <p className="sub">{sub}</p>
      </header>

      {mode === 'home' && (
        <section className="mode-pick">
          <button className="mode-card serious-card" onClick={() => go('serious')}>
            <span className="mode-emoji">🧮</span>
            <strong>진지 모드</strong>
            <span>대출은 얼마나 나오고, 얼마까지 빌려야 괜찮고, 그럼 얼마짜리 집을 살 수 있는지</span>
          </button>
          <button className="mode-card" onClick={() => go('fun')}>
            <span className="mode-emoji">🫠</span>
            <strong>현타 모드</strong>
            <span>시그니엘, 한남더힐… 저 집 사려면 나는 몇 년 걸릴까?</span>
          </button>
        </section>
      )}
      {mode === 'fun' && <FunMode onSerious={() => go('serious')} />}
      {mode === 'serious' && <SeriousMode onFun={() => go('fun')} />}

      <footer className="foot">
        <p>
          참고용 계산이에요. 실제 대출 한도와 금리는 은행 심사로 정해져요. 대출 규정은 {RULES.checkedAt} 기준 공식 자료, 아파트 시세는 실거래가(조사일{' '}
          {PRICES_CHECKED_AT})로 계산했고, 세금·중개보수·세후 월급은 대략이에요.
        </p>
        <p>
          {SOURCES.map((s) => (
            <a key={s.url} href={s.url} target="_blank" rel="noreferrer">
              {s.label}
            </a>
          ))}
        </p>
      </footer>
    </main>
  )
}
