// ERAS 하이라이트 카드 데이터 (report_last.md 기반)

export interface HighlightCard {
  order: number
  title: string
  body: string[]
}

export interface TypeHighlightCards {
  [typeCode: string]: HighlightCard[]
}

// 하이라이트 카드 데이터 (8장 구성)
export const highlightCards: TypeHighlightCards = {
  'srKv': [
    {
      order: 1,
      title: '환영',
      body: [
        '감정 여정에 도착했어요.',
        '당신이 균형을 지켜온 방식을 찾았습니다.'
      ]
    },
    {
      order: 2,
      title: '유형',
      body: [
        '당신의 유형은 \'은은한 온기를 품은 등잔(srKv)\'이에요.',
        '크게 타오르진 않아도 오래 비춰요.'
      ]
    },
    {
      order: 3,
      title: '감정 기본 리듬',
      body: [
        '감정은 조용히 지나가요.',
        '대신 피로가 천천히 쌓일 수 있어요.'
      ]
    },
    {
      order: 4,
      title: '감정 흐름',
      body: [
        '낮은 반응 → 내부 누적 → 회복으로 정리.',
        '안정은 \'참음\'이 아니라 \'복구\'에 가까워요.'
      ]
    },
    {
      order: 5,
      title: '관계',
      body: [
        '곁에 있으면 편안한 사람.',
        '힘든 티가 덜 나서 혼자 감당할 때가 있어요.'
      ]
    },
    {
      order: 6,
      title: '일/학업',
      body: [
        '지속 가능한 루틴에서 강해요.',
        '경계가 분명한 일정이 성과를 지켜줘요.'
      ]
    },
    {
      order: 7,
      title: '번아웃 신호',
      body: [
        '무너짐보다 \'천천히 식는 느낌\'.',
        '충전이 안 된다면 신호예요.'
      ]
    },
    {
      order: 8,
      title: '회복 루틴',
      body: [
        '멈춤 10분, 빈칸 1개, 감정 1단어.',
        '"나는 꺼지지 않아."'
      ]
    }
  ],
  'SrKV': [
    {
      order: 1,
      title: '환영',
      body: [
        '당신의 감정 시스템이 어떤 방식으로 균형을 만드는지 찾았어요.'
      ]
    },
    {
      order: 2,
      title: '유형',
      body: [
        '\'고요 속에서 자라는 정원사(SrKV)\'',
        '고요 위에서 천천히 자라요.'
      ]
    },
    {
      order: 3,
      title: '감정 기본 리듬',
      body: [
        '급하지 않게 정리돼요.',
        '안정은 당신의 토양이에요.'
      ]
    },
    {
      order: 4,
      title: '감정 흐름',
      body: [
        '중요도 판단 → 선택적 반응.',
        '필요할 때만 확장해요.'
      ]
    },
    {
      order: 5,
      title: '관계',
      body: [
        '신뢰감이 큰 사람.',
        '표현이 적어 거리감으로 보일 수 있어요.'
      ]
    },
    {
      order: 6,
      title: '일/학업',
      body: [
        '안정 루틴 위에 개선을 얹을 때 강해요.'
      ]
    },
    {
      order: 7,
      title: '번아웃 신호',
      body: [
        '생동감이 줄어들면 환기 신호예요.'
      ]
    },
    {
      order: 8,
      title: '회복 루틴',
      body: [
        '작은 변화 1개 + 감정 \'느끼기\'.',
        '"필요할 때만 움직여도 괜찮아."'
      ]
    }
  ],
  'SRKV': [
    {
      order: 1,
      title: '환영',
      body: [
        '감정 여정에 도착했어요.',
        '당신의 에너지가 어떻게 흐르는지 찾았습니다.'
      ]
    },
    {
      order: 2,
      title: '유형',
      body: [
        '당신의 유형을 만나보세요.',
        '빠르게 느끼고, 다시 회복하는 힘.'
      ]
    },
    {
      order: 3,
      title: '감정 기본 리듬',
      body: [
        '감정이 빠르게 올라오고,',
        '에너지로 전환돼요.'
      ]
    },
    {
      order: 4,
      title: '감정 흐름',
      body: [
        '자극 → 반응 → 회복.',
        '순환이 빠른 시스템이에요.'
      ]
    },
    {
      order: 5,
      title: '관계',
      body: [
        '생동감을 주는 사람.',
        '다만 회복 시간이 필요해요.'
      ]
    },
    {
      order: 6,
      title: '일/학업',
      body: [
        '추진력이 강해요.',
        '회복을 함께 배치하면 오래 가요.'
      ]
    },
    {
      order: 7,
      title: '번아웃 신호',
      body: [
        '회복보다 자극이 많아질 때.',
        '예민함이 올라오는 신호예요.'
      ]
    },
    {
      order: 8,
      title: '회복 루틴',
      body: [
        '감정 정리 → 빈 시간 확보.',
        '"내 불꽃을 내가 지킨다."'
      ]
    }
  ]
  // 다른 유형들은 필요시 추가
}
