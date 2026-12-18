/**
 * 산업경영 연구 아카이브 · 미팅 · 아이디어 · 후속연구 제안 메모 샘플 데이터
 */

export const INITIAL_RESEARCHERS = ['김민수', '이서연', '박지훈', '최유진'];

export const PRESET_TAGS = ['ESG', '공급망', '조직행동'];

export const INITIAL_RESEARCH_ITEMS = [
  {
    id: 'res-1',
    title: '글로벌 공급망 리스크와 ESG 경영 성과의 상관관계 분석',
    summary:
      '제조 기업의 공급망 다변화 전략이 탄소 배출 저감 및 ESG 등급 개선에 미치는 실증적 영향을 분석한 연구 자료입니다.',
    tags: ['ESG', '공급망'],
    researcher: '김민수',
    externalUrl: 'https://scholar.google.com',
    year: '2025',
    source: 'Google Scholar',
    aiAnalysis: null,
  },
  {
    id: 'res-2',
    title: '하이브리드 근무 환경에서의 조직행동과 심리적 안전감',
    summary:
      '원격·출근 병행 조직에서 리더의 피드백 방식이 팀원의 몰입도와 이직 의도에 미치는 영향을 다룬 사례 연구입니다.',
    tags: ['조직행동'],
    researcher: '이서연',
    externalUrl: 'https://drive.google.com',
    year: '2024',
    source: 'Google Drive',
    aiAnalysis: null,
  },
  {
    id: 'res-3',
    title: '탄소중립 규제가 국내 중소 제조업 공급망에 미치는 비용 구조 변화',
    summary:
      '유럽 CBAM(탄소국경조정제도) 도입 이후 1·2차 협력사의 원가 부담과 대응 전략을 정리한 리포트입니다.',
    tags: ['ESG', '공급망'],
    researcher: '박지훈',
    externalUrl: 'https://scholar.google.com',
    year: '2025',
    source: 'Google Scholar',
    aiAnalysis: null,
  },
  {
    id: 'res-4',
    title: 'AI 도입기 현장 작업자의 기술 수용성과 직무 재설계',
    summary:
      '스마트팩토리 전환 과정에서 작업자 저항을 줄이고 자발적 혁신 행동을 이끌어내는 조직 변화 관리 프레임워크입니다.',
    tags: ['조직행동', '스마트팩토리'],
    researcher: '최유진',
    externalUrl: 'https://drive.google.com',
    year: '2024',
    source: 'Google Drive',
    aiAnalysis: null,
  },
];

export const INITIAL_MEETINGS = [
  {
    id: 'meet-1',
    title: '12월 3주차 공급망 ESG 데이터 수집 주간 미팅',
    date: '2026-12-16',
    researcher: '김민수',
    attendees: ['김민수', '박지훈'],
    tags: ['ESG', '공급망'],
    notes:
      '국내 1차 협력사 Scope 3 배출량 공시 현황을 1차 정리함. 박지훈 연구원은 자동차 부품사 15곳의 설문 문항을 다음 주 수요일까지 보완하고, 김민수 연구원은 CBAM 비용 전가율 비교 논문 2편을 추가 아카이빙하기로 함.',
    aiAnalysis: null,
  },
  {
    id: 'meet-2',
    title: '스마트팩토리 현장 작업자 인터뷰 설계 회의',
    date: '2026-12-17',
    researcher: '이서연',
    attendees: ['이서연', '최유진'],
    tags: ['조직행동', '스마트팩토리'],
    notes:
      '현장 반장급 대상 심층 인터뷰 질문지 초안을 검토함. AI 설비 도입 초기 심리적 저항 지표와 직무 자율성 문항을 추가해야 하며, 다음 주 금요일 전까지 IRB 수정본 제출 및 파일럿 인터뷰 2건 진행 예정.',
    aiAnalysis: null,
  },
];

export const IDEA_STATUSES = ['초고', '검토중', '발행준비'];

export const INITIAL_IDEAS = [
  {
    id: 'idea-1',
    title: '중소기업을 위한 실전 ESG 공급망 체크리스트 카드뉴스',
    body: '대기업 협력사 평가에서 자주 요구하는 환경·안전·지배구조 핵심 5가지 항목을 입문자 눈높이로 쉽게 풀어낸 요약 콘텐츠.',
    status: '발행준비',
    researcher: '김민수',
    updatedAt: '2026-12-15',
  },
  {
    id: 'idea-2',
    title: '조직행동론 관점에서 본 Z세대 팀원의 피드백 선호도',
    body: '분기별 공식 평가보다 주간 단위 짧은 1:1 체크인이 직무 만족도에 어떤 차이를 만드는지 논문 2편을 비교해 정리하기.',
    status: '검토중',
    researcher: '이서연',
    updatedAt: '2026-12-17',
  },
  {
    id: 'idea-3',
    title: '공급망 붕괴 사례로 배우는 안전재고 vs 적시생산(JIT)',
    body: '최근 글로벌 물류 지연 사례를 바탕으로 효율성과 회복탄력성(Resilience) 사이의 균형점을 설명하는 블로그 글 초안.',
    status: '초고',
    researcher: '박지훈',
    updatedAt: '2026-12-18',
  },
];

export const INITIAL_PROPOSAL_MEMOS = [
  {
    id: 'memo-1',
    sourceIdeaId: 'idea-1',
    sourceIdeaTitle: '중소기업을 위한 실전 ESG 공급망 체크리스트 카드뉴스',
    title: '[후속연구 제안] 중소 협력사 ESG 자가진단 도구 도입 효과 실증 연구',
    researcher: '김민수',
    researchQuestion:
      '체크리스트 기반 ESG 자가진단이 1·2차 중소 협력사의 실제 탄소·안전 지표 개선에 유의미한 영향을 미치는가?',
    methodology: '패널 설문조사 + 대기업 협력사 평가 점수 전후 비교 (DID 분석)',
    expectedOutcome: '중소기업 맞춤형 경량 ESG 진단 프레임워크 논문 1편 및 실무 가이드라인 도출',
    memoBody:
      '기존 카드뉴스 아이디어를 학술 연구로 확장하여, 실제 중소 제조업체 30곳에 체크리스트를 배포한 뒤 6개월 후 평가 등급 변화를 추적하는 후속 연구를 제안합니다.',
    createdAt: '2026-12-18',
  },
];
