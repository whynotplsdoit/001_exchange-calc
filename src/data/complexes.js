// 유명 아파트 실거래가 (국토교통부 실거래가 공개자료를 옮긴 디아파트 dapt.kr, 뉴스 기사 기준)
// price: 원, exclusive: 전용면적 ㎡, date: 거래일, floor: 층
// pyeong 은 출처에 없어 전용면적으로 환산한 값 (일반 ×1.33, 주상복합 ×1.45)
// uncertain: 날짜·층이 불명확하거나 튀는 거래 (신고값 그대로)
// regulated: 수도권·규제지역 여부 (서울은 전 지역 규제지역)
// kind: "officetel" 이면 오피스텔 세율 적용

export const PRICES_CHECKED_AT = "2026-12-01"

export const COMPLEXES = [
  {
    "name": "시그니엘 레지던스",
    "area": "송파구 신천동",
    "types": [
      {
        "pyeong": "약 79평",
        "exclusive": 181,
        "price": 6100000000,
        "date": "2025-09",
        "source": "https://www.news1.kr/realestate/general/5994372",
        "uncertain": true
      },
      {
        "pyeong": "약 89평",
        "exclusive": 204,
        "price": 6900000000,
        "date": "2025-08",
        "source": "https://www.news1.kr/realestate/general/5994372",
        "uncertain": true
      }
    ],
    "regulated": true,
    "kind": "officetel"
  },
  {
    "name": "한남더힐",
    "area": "용산구 한남동",
    "types": [
      {
        "pyeong": "약 72평",
        "exclusive": 177.76,
        "price": 10000000000,
        "date": "2026-05-18",
        "floor": 6,
        "source": "https://dapt.kr/apt/AuA005.html"
      },
      {
        "pyeong": "약 84평",
        "exclusive": 208.48,
        "price": 13750000000,
        "date": "2026-11-10",
        "floor": 5,
        "source": "https://dapt.kr/apt/AuA005.html"
      },
      {
        "pyeong": "약 95평",
        "exclusive": 235.31,
        "price": 13000000000,
        "date": "2026-05-25",
        "floor": 9,
        "source": "https://dapt.kr/apt/AuA005.html"
      }
    ],
    "regulated": true
  },
  {
    "name": "나인원한남",
    "area": "용산구 한남동",
    "types": [
      {
        "pyeong": "약 83평",
        "exclusive": 206.9,
        "price": 14300000000,
        "date": "2026-10-03",
        "floor": 5,
        "source": "https://dapt.kr/apt/AuA204.html"
      },
      {
        "pyeong": "약 98평",
        "exclusive": 244.35,
        "price": 15650000000,
        "date": "2026-03-23",
        "floor": 4,
        "source": "https://dapt.kr/apt/AuA204.html"
      },
      {
        "pyeong": "약 110평",
        "exclusive": 273.94,
        "price": 26200000000,
        "date": "2026-10-01",
        "floor": 1,
        "source": "https://dapt.kr/apt/AuA204.html"
      }
    ],
    "regulated": true
  },
  {
    "name": "아크로리버파크",
    "area": "서초구 반포동",
    "types": [
      {
        "pyeong": "약 24평",
        "exclusive": 59.98,
        "price": 4560000000,
        "date": "2026-08-04",
        "floor": 14,
        "source": "https://dapt.kr/apt/AoA028.html"
      },
      {
        "pyeong": "약 34평",
        "exclusive": 84.97,
        "price": 5420000000,
        "date": "2026-11-05",
        "floor": 8,
        "source": "https://dapt.kr/apt/AoA028.html",
        "uncertain": true
      },
      {
        "pyeong": "약 52평",
        "exclusive": 129.97,
        "price": 8500000000,
        "date": "2026-08-03",
        "floor": 34,
        "source": "https://dapt.kr/apt/AoA028.html"
      }
    ],
    "regulated": true
  },
  {
    "name": "래미안원베일리",
    "area": "서초구 반포동",
    "types": [
      {
        "pyeong": "약 24평",
        "exclusive": 59.96,
        "price": 4850000000,
        "date": "2026-09-12",
        "floor": 9,
        "source": "https://dapt.kr/apt/AoA940.html"
      },
      {
        "pyeong": "약 34평",
        "exclusive": 84.98,
        "price": 5350000000,
        "date": "2026-11-24",
        "floor": 8,
        "source": "https://dapt.kr/apt/AoA940.html"
      },
      {
        "pyeong": "약 54평",
        "exclusive": 133.91,
        "price": 9600000000,
        "date": "2026-10-20",
        "floor": 34,
        "source": "https://dapt.kr/apt/AoA940.html"
      }
    ],
    "regulated": true
  },
  {
    "name": "압구정 현대1차",
    "area": "강남구 압구정동",
    "types": [
      {
        "pyeong": "약 53평",
        "exclusive": 131.48,
        "price": 6600000000,
        "date": "2026-07-07",
        "floor": 3,
        "source": "https://dapt.kr/apt/AaA077.html"
      },
      {
        "pyeong": "약 65평",
        "exclusive": 161.18,
        "price": 8000000000,
        "date": "2026-08-14",
        "floor": 5,
        "source": "https://dapt.kr/apt/AaA077.html"
      }
    ],
    "regulated": true
  },
  {
    "name": "압구정 현대7차",
    "area": "강남구 압구정동",
    "types": [
      {
        "pyeong": "약 58평",
        "exclusive": 144.2,
        "price": 7100000000,
        "date": "2026-05-23",
        "floor": 6,
        "source": "https://dapt.kr/apt/AaA101.html"
      },
      {
        "pyeong": "약 63평",
        "exclusive": 157.36,
        "price": 8500000000,
        "date": "2026-01-15",
        "floor": 13,
        "source": "https://dapt.kr/apt/AaA101.html"
      }
    ],
    "regulated": true
  },
  {
    "name": "갤러리아포레",
    "area": "성동구 성수동1가",
    "types": [
      {
        "pyeong": "약 86평",
        "exclusive": 195.2,
        "price": 8800000000,
        "date": "2025-09-22",
        "floor": 39,
        "source": "https://dapt.kr/apt/ApA066.html"
      },
      {
        "pyeong": "약 96평",
        "exclusive": 217.86,
        "price": 9200000000,
        "date": "2026-08-12",
        "floor": 34,
        "source": "https://dapt.kr/apt/ApA066.html"
      }
    ],
    "regulated": true
  },
  {
    "name": "아크로서울포레스트",
    "area": "성동구 성수동1가",
    "types": [
      {
        "pyeong": "약 70평",
        "exclusive": 159.6,
        "price": 11700000000,
        "date": "2025-09-08",
        "floor": 8,
        "source": "https://dapt.kr/apt/ApA153.html"
      },
      {
        "pyeong": "약 91평",
        "exclusive": 206.74,
        "price": 14000000000,
        "date": "2026-05-29",
        "floor": 12,
        "source": "https://dapt.kr/apt/ApA153.html"
      },
      {
        "pyeong": "약 120평",
        "exclusive": 273.93,
        "price": 29000000000,
        "date": "2025-06-11",
        "floor": 47,
        "source": "https://dapt.kr/apt/ApA153.html",
        "uncertain": true
      }
    ],
    "regulated": true
  },
  {
    "name": "타워팰리스1차",
    "area": "강남구 도곡동",
    "types": [
      {
        "pyeong": "약 37평",
        "exclusive": 84.15,
        "price": 3200000000,
        "date": "2025-12-22",
        "floor": 39,
        "source": "https://dapt.kr/apt/AaA014.html"
      },
      {
        "pyeong": "약 72평",
        "exclusive": 164.95,
        "price": 5600000000,
        "date": "2026-07-08",
        "floor": 25,
        "source": "https://dapt.kr/apt/AaA014.html"
      },
      {
        "pyeong": "약 107평",
        "exclusive": 244.66,
        "price": 9000000000,
        "date": "2026-05-27",
        "floor": 44,
        "source": "https://dapt.kr/apt/AaA014.html"
      }
    ],
    "regulated": true
  },
  {
    "name": "반포자이",
    "area": "서초구 반포동",
    "types": [
      {
        "pyeong": "약 24평",
        "exclusive": 59.98,
        "price": 3720000000,
        "date": "2026-10-26",
        "floor": 26,
        "source": "https://dapt.kr/apt/AoA001.html"
      },
      {
        "pyeong": "약 34평",
        "exclusive": 84.94,
        "price": 4550000000,
        "date": "2026-10-19",
        "floor": 13,
        "source": "https://dapt.kr/apt/AoA001.html"
      },
      {
        "pyeong": "약 53평",
        "exclusive": 132.44,
        "price": 6150000000,
        "date": "2026-06-20",
        "floor": 24,
        "source": "https://dapt.kr/apt/AoA001.html"
      }
    ],
    "regulated": true
  },
  {
    "name": "헬리오시티",
    "area": "송파구 가락동",
    "types": [
      {
        "pyeong": "약 16평",
        "exclusive": 39.12,
        "price": 1880000000,
        "date": "2026-11-18",
        "floor": 12,
        "source": "https://dapt.kr/apt/ArA085.html"
      },
      {
        "pyeong": "약 24평",
        "exclusive": 59.96,
        "price": 2590000000,
        "date": "2026-10-26",
        "floor": 9,
        "source": "https://dapt.kr/apt/ArA085.html"
      },
      {
        "pyeong": "약 34평",
        "exclusive": 84.95,
        "price": 3000000000,
        "date": "2026-11-13",
        "floor": 17,
        "source": "https://dapt.kr/apt/ArA085.html"
      }
    ],
    "regulated": true
  },
  {
    "name": "은마아파트",
    "area": "강남구 대치동",
    "types": [
      {
        "pyeong": "31평",
        "exclusive": 76.79,
        "price": 3120000000,
        "date": "2026-11-13",
        "floor": 14,
        "source": "https://dapt.kr/apt/AaA002.html"
      },
      {
        "pyeong": "34평",
        "exclusive": 84.43,
        "price": 3400000000,
        "date": "2026-11-20",
        "floor": 5,
        "source": "https://dapt.kr/apt/AaA002.html"
      }
    ],
    "regulated": true
  },
  {
    "name": "트리마제",
    "area": "성동구 성수동1가",
    "types": [
      {
        "pyeong": "약 22평",
        "exclusive": 49.67,
        "price": 2450000000,
        "date": "2026-05-30",
        "floor": 19,
        "source": "https://dapt.kr/apt/ApA086.html"
      },
      {
        "pyeong": "약 37평",
        "exclusive": 84.81,
        "price": 4650000000,
        "date": "2026-07-13",
        "floor": 22,
        "source": "https://dapt.kr/apt/ApA086.html"
      },
      {
        "pyeong": "약 62평",
        "exclusive": 140.31,
        "price": 6500000000,
        "date": "2026-04-23",
        "floor": 9,
        "source": "https://dapt.kr/apt/ApA086.html"
      }
    ],
    "regulated": true
  },
  {
    "name": "잠실엘스",
    "area": "송파구 잠실동",
    "types": [
      {
        "pyeong": "약 24평",
        "exclusive": 59.96,
        "price": 2880000000,
        "date": "2026-10-30",
        "floor": 21,
        "source": "https://dapt.kr/apt/ArA003.html"
      },
      {
        "pyeong": "약 34평",
        "exclusive": 84.8,
        "price": 3150000000,
        "date": "2026-11-11",
        "floor": 9,
        "source": "https://dapt.kr/apt/ArA003.html"
      },
      {
        "pyeong": "약 48평",
        "exclusive": 119.93,
        "price": 4000000000,
        "date": "2026-11-11",
        "floor": 14,
        "source": "https://dapt.kr/apt/ArA003.html"
      }
    ],
    "regulated": true
  },
  {
    "name": "래미안대치팰리스",
    "area": "강남구 대치동",
    "types": [
      {
        "pyeong": "약 34평",
        "exclusive": 84.97,
        "price": 4400000000,
        "date": "2026-06-03",
        "floor": 15,
        "source": "https://dapt.kr/apt/AaA044.html"
      },
      {
        "pyeong": "약 38평",
        "exclusive": 94.49,
        "price": 4670000000,
        "date": "2026-11-12",
        "floor": 31,
        "source": "https://dapt.kr/apt/AaA044.html"
      },
      {
        "pyeong": "약 46평",
        "exclusive": 114.15,
        "price": 6380000000,
        "date": "2026-07-22",
        "floor": 15,
        "source": "https://dapt.kr/apt/AaA044.html"
      }
    ],
    "regulated": true
  }
]
