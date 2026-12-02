// 대출·세금 규정. 숫자가 바뀌면 이 파일만 고치면 된다.
// 각 항목에 공식 출처와 확인한 날짜를 남긴다. "approx: true" 는 공식 확인 전 대략값.

const EOK = 1e8
const MAN = 1e4

export const RULES = {
  checkedAt: '2026-12-02',

  // ── 지역 ─────────────────────────────────────────────
  // capital: 수도권(서울·경기·인천) / regulated: 규제지역(투기과열지구·조정대상지역)
  // 서울 25개 구 전체 + 경기 15곳 (2025.10.16 12곳, 2026.7.1 구리·용인 기흥·화성 동탄 추가)
  // https://www.korea.kr/news/policyNewsView.do?newsId=148950973 · https://www.korea.kr/news/policyNewsView.do?newsId=148967354
  regions: {
    seoul: { label: '서울', capital: true, regulated: true },
    gyeonggiReg: { label: '경기 규제지역', capital: true, regulated: true },
    capital: { label: '그 외 수도권 (인천·경기)', capital: true, regulated: false },
    local: { label: '지방', capital: false, regulated: false },
  },
  gyeonggiRegulatedAreas: '과천, 광명, 구리, 성남(분당·수정·중원), 수원(영통·장안·팔달), 안양 동안, 용인(수지·기흥), 의왕, 하남, 화성 동탄',

  // ── 일반 은행 주담대 ───────────────────────────────────
  // https://www.fsc.go.kr/po010101/85432 (10.15) · https://www.fsc.go.kr/no010101/84824 (6.27)
  ltv: {
    regulated: 0.4, // 규제지역 무주택·처분조건부 1주택
    other: 0.7,
    firstHomeCapital: 0.7, // 생애최초, 수도권·규제지역 (6.27: 80% → 70%, 10.15 이후에도 유지 — 금융위 FAQ https://www.fsc.go.kr/po020201/85466)
    firstHomeLocal: 0.8, // 생애최초, 지방 (현행 유지)
    multiHomeCapital: 0, // 2주택 이상 또는 처분 안 하는 1주택, 수도권·규제지역 주택구입 주담대 금지 (6.27)
    multiHomeLocal: 0.6,
  },

  // 수도권·규제지역 주택구입 목적 주담대 금액 상한 (시가 기준, 10.15)
  loanCaps: [
    { upTo: 15 * EOK, cap: 6 * EOK },
    { upTo: 25 * EOK, cap: 4 * EOK },
    { upTo: Infinity, cap: 2 * EOK },
  ],
  firstHomeCap: 6 * EOK, // 생애최초 주담대 한도 (지방 포함)

  dsr: 0.4, // 은행권
  // 스트레스 DSR 가산금리: 수도권·규제지역 주담대 하한 3% (10.16~), 지방 0.75% (~2026.12.31, 연장 여부 확인 필요)
  // 금리 유형별 반영 비율 (30년 만기, 5년 고정·5년 주기 기준). 수도권 3단계, 지방 2단계 비율
  // https://www.fsc.go.kr/no010101/84617 · 금융위 공고 제2026-362호
  stress: { capital: 0.03, local: 0.0075 },
  stressFactor: {
    capital: { variable: 1, mixed: 0.8, periodic: 0.4, fixed: 0 },
    local: { variable: 1, mixed: 0.6, periodic: 0.3, fixed: 0 },
  },
  rateTypes: {
    variable: '변동금리',
    mixed: '혼합형 (5년 고정 후 변동)',
    periodic: '주기형 (5년마다 금리 변경)',
    fixed: '완전 고정금리',
  },
  maxYears: 30, // 수도권·규제지역 주담대 만기 30년 이내 (6.27)

  // ── 정책대출 (DSR 대신 DTI 60%) ───────────────────────────
  dtiPolicy: 0.6,
  products: {
    // https://nhuf.molit.go.kr/FP/FP05/FP0503/FP05030801.jsp
    newborn: {
      name: '신생아 특례 디딤돌',
      cap: 4 * EOK,
      priceLimit: 9 * EOK,
      incomeLimit: 1.3 * EOK,
      dualIncomeLimit: 2 * EOK, // 맞벌이 합산, 각자 1.3억 이하
      // 30년 만기 금리, 부부합산 연소득 구간별 (주택도시기금 금리표)
      rates: [
        [2000 * MAN, 0.0205],
        [4000 * MAN, 0.024],
        [6000 * MAN, 0.0265],
        [8500 * MAN, 0.029],
        [1 * EOK, 0.032],
        [1.3 * EOK, 0.035],
        [1.5 * EOK, 0.038],
        [1.7 * EOK, 0.0415],
        [2 * EOK, 0.045],
      ],
      rateNote: '소득별 금리표, 30년'
    },
    // https://nhuf.molit.go.kr/FP/FP05/FP0503/FP05030101.jsp
    didimdol: {
      name: '디딤돌대출',
      caps: { basic: 2 * EOK, firstHome: 2.4 * EOK, newlywedOrTwoKids: 3.2 * EOK },
      priceLimit: { basic: 5 * EOK, newlywedOrTwoKids: 6 * EOK },
      incomeLimit: { basic: 6000 * MAN, firstHomeOrTwoKids: 7000 * MAN, newlywed: 8500 * MAN },
      newlywedOnePerson: 6000 * MAN, // 신혼은 합산 8.5천 넘어도 1인 소득 6천 이하면 가능
      rates: [
        [2000 * MAN, 0.031],
        [4000 * MAN, 0.0345],
        [7000 * MAN, 0.038],
        [8500 * MAN, 0.0415],
      ],
      localDiscount: 0.002, // 지방 0.2%p 인하
      rateNote: '소득별 금리표, 30년'
    },
    // 금융위 FAQ https://www.fsc.go.kr/po020201/85466 · 2026.8.13 대책 https://www.fsc.go.kr/no010101/87517
    // 자녀 수별 소득 완화·다자녀 한도는 공식 확인 못 해서 넣지 않음
    bogeumjari: {
      name: '보금자리론',
      caps: { basic: 3.6 * EOK, firstHome: 4.2 * EOK },
      priceLimit: 6 * EOK,
      incomeLimit: 7000 * MAN,
      newlywedIncomeLimit: 8500 * MAN, // 신혼(7년 이내): 합산 8.5천 이하 또는 1인 7천 이하 (2026.10~)
      newlywedOnePerson: 7000 * MAN,
      rate: 0.052, // 30년, 2026.11 기준 대략 (8.13 대책 4.90~5.20% + 11월 0.1%p 인상)
      rateNote: '30년 대략',
    },
    // 한국은행 예금은행 주택담보대출 신규취급 가중평균금리 (2026.10)
    bank: {
      name: '일반 은행 주담대',
      rate: 0.0498,
      rateNote: '2026년 10월 은행 평균',
    },
  },

  // ── 세금·부대비용 ─────────────────────────────────────
  // 1주택 취득세: 6억 이하 1%, 9억 초과 3%, 그 사이 구간 계산 + 지방교육세(취득세율의 10%) + 85㎡ 초과 농특세 0.2%
  // 생애최초 취득세 감면: 12억 이하 주택, 최대 200만원, 2028.12.31까지 (지방세특례제한법 제36조의3)
  firstHomeTaxRelief: { priceLimit: 12 * EOK, max: 200 * MAN },
  // 중개보수 상한요율 (매매, 부가세 제외)
  brokerage: [
    { upTo: 0.5 * EOK, rate: 0.006 },
    { upTo: 2 * EOK, rate: 0.005 },
    { upTo: 9 * EOK, rate: 0.004 },
    { upTo: 12 * EOK, rate: 0.005 },
    { upTo: 15 * EOK, rate: 0.006 },
    { upTo: Infinity, rate: 0.007 },
  ],
  etcRate: 0.003, // 등기·법무·이사 등 (대략)

  // ── 세후 소득 추정 (대략) ──────────────────────────────
  // 연봉(세전) → 실수령 비율. 4대보험·소득세·지방소득세, 1인 가구 기준 대략값. 사이는 직선 보간.
  takeHome: [
    [0, 0.92],
    [2400 * MAN, 0.9],
    [3000 * MAN, 0.885],
    [4000 * MAN, 0.865],
    [5000 * MAN, 0.845],
    [6000 * MAN, 0.825],
    [7000 * MAN, 0.81],
    [8000 * MAN, 0.795],
    [1 * EOK, 0.765],
    [1.5 * EOK, 0.71],
    [2 * EOK, 0.67],
    [3 * EOK, 0.63],
  ],

  // 적정 대출: (세후 월소득 − 생활비 − 기존 상환) 중 상환에 쓰는 비율
  comfort: { comfortable: 0.7, tight: 1.0 },
}

export const SOURCES = [
  {
    label: '주택시장 안정화를 위한 대출수요 관리 방안 (금융위, 2025.10.15)',
    url: 'https://www.fsc.go.kr/po010101/85432',
  },
  {
    label: '가계부채 관리 강화 방안 (금융위, 2025.6.27)',
    url: 'https://www.fsc.go.kr/no010101/84824',
  },
  {
    label: '주택시장 안정화 대책 (2025.10.15, 관계부처합동)',
    url: 'https://www.korea.kr/briefing/policyBriefingView.do?newsId=156722073',
  },
  {
    label: '주택도시기금 신생아 특례 디딤돌',
    url: 'https://nhuf.molit.go.kr/FP/FP05/FP0503/FP05030801.jsp',
  },
  {
    label: '주택도시기금 내집마련 디딤돌',
    url: 'https://nhuf.molit.go.kr/FP/FP05/FP0503/FP05030101.jsp',
  },
  {
    label: '보금자리론 조건 (금융위 FAQ, 2025.10.17)',
    url: 'https://www.fsc.go.kr/po020201/85466',
  },
  {
    label: '스트레스 DSR 3단계 (금융위)',
    url: 'https://www.fsc.go.kr/no010101/84617',
  },
  {
    label: '은행 주택담보대출 금리 (한국은행 경제통계)',
    url: 'https://ecos.bok.or.kr',
  },
]
