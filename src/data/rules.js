// 대출·세금 규정. 숫자가 바뀌면 이 파일만 고치면 된다.
// 각 항목에 공식 출처와 확인한 날짜를 남긴다.

export const RULES = {
  checkedAt: '2026-12-01',

  // 2025.10.15 주택시장 안정화 대책 (10.16 시행)
  // https://www.korea.kr/briefing/policyBriefingView.do?newsId=156722073
  ltv: {
    regulated: 0.4, // 규제지역(서울 25개 구 전체 + 경기 12곳)
    other: 0.7,
  },

  // 수도권·규제지역 주택구입 목적 주담대 금액 상한 (시가 기준)
  // https://www.korea.kr/news/policyNewsView.do?newsId=148950959
  loanCaps: [
    { upTo: 15e8, cap: 6e8 },
    { upTo: 25e8, cap: 4e8 },
    { upTo: Infinity, cap: 2e8 },
  ],

  // 1주택 취득세 (대략). 6억 이하 1%, 9억 초과 3%, 그 사이는 구간 계산.
  // 지방교육세 = 취득세율의 10%, 전용 85㎡ 초과면 농어촌특별세 0.2% 추가.
  // 중개보수 상한요율 (매매). 부가세 제외.
  brokerage: [
    { upTo: 0.5e8, rate: 0.006 },
    { upTo: 2e8, rate: 0.005 },
    { upTo: 9e8, rate: 0.004 },
    { upTo: 12e8, rate: 0.005 },
    { upTo: 15e8, rate: 0.006 },
    { upTo: Infinity, rate: 0.007 },
  ],

  // 등기·법무·이사 등 기타 비용 (대략)
  etcRate: 0.003,
}

export const SOURCES = [
  {
    label: '주택시장 안정화 대책 (2025.10.15, 관계부처합동)',
    url: 'https://www.korea.kr/briefing/policyBriefingView.do?newsId=156722073',
  },
  {
    label: '서울·경기 12곳 주담대 한도 축소 (정책브리핑)',
    url: 'https://www.korea.kr/news/policyNewsView.do?newsId=148950959',
  },
]
