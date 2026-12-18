/**
 * 연구자료 · 미팅기록 AI 분석 및 후속연구 제안 메모 생성 서비스
 * - Gemini API 키가 설정된 경우 Gemini 2.5 Flash REST API 호출
 * - API 키가 없거나 오프라인인 경우 내장 스마트 규칙 기반 분석 엔진으로 즉시 동작
 */

const GEMINI_ENDPOINT =
  'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent';

function parseJsonFromText(rawText) {
  const cleaned = rawText
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/```\s*$/i, '')
    .trim();
  return JSON.parse(cleaned);
}

function buildBuiltinAnalysis({ type, title, text, researcher, tags = [] }) {
  const combined = `${title} ${text} ${tags.join(' ')}`.toLowerCase();
  const followUpTopics = [];
  const actionItems = [];

  if (combined.includes('esg') || combined.includes('탄소') || combined.includes('cbam')) {
    followUpTopics.push(
      '협력사 규모별 ESG 공시 대응 비용과 정부 지원 정책 효과 비교 연구',
      '탄소국경조정제도(CBAM)가 1·2차 제조 협력사 수익성에 미치는 시뮬레이션'
    );
    actionItems.push(
      `[${researcher}] ESG/탄소 관련 핵심 지표 데이터셋 1차 정리 및 출처 표기`,
      '협력사 대상 설문 또는 공개 공시 자료 5건 추가 수집'
    );
  }

  if (combined.includes('공급망') || combined.includes('재고') || combined.includes('물류')) {
    followUpTopics.push(
      '공급망 다변화 수준에 따른 리드타임 변동성 및 회복탄력성 실증 분석'
    );
    actionItems.push(
      `[${researcher}] 공급망 리스크 사례(안전재고 vs JIT) 비교표 작성`
    );
  }

  if (
    combined.includes('조직') ||
    combined.includes('인터뷰') ||
    combined.includes('작업자') ||
    combined.includes('피드백') ||
    combined.includes('ai')
  ) {
    followUpTopics.push(
      'AI·자동화 도입 단계별 현장 작업자의 심리적 안전감과 직무 만족도 변화 추적'
    );
    actionItems.push(
      `[${researcher}] 인터뷰/설문 문항 초안 점검 및 파일럿 테스트 일정 확정`
    );
  }

  if (followUpTopics.length === 0) {
    followUpTopics.push(
      `"${title}" 주제의 국내외 최신 선행연구 3편 비교 문헌고찰`,
      '실무 적용 가능성 검증을 위한 소규모 파일럿 사례 연구 설계'
    );
  }

  if (actionItems.length === 0) {
    actionItems.push(
      `[${researcher}] 핵심 주장 3줄 요약 및 참고 링크 아카이브 업데이트`,
      '다음 주 랩미팅에서 후속 연구 질문 1건 발표 준비'
    );
  }

  // 텍스트 내 기한/할일 키워드(까지, 예정, 필요, 보완, 제출 등) 문장 추출
  const sentenceCandidates = text
    .split(/[.。\n]+/)
    .map((s) => s.trim())
    .filter(
      (s) =>
        s.length > 8 &&
        /(까지|예정|필요|보완|제출|진행|검토|수집|정리)/.test(s)
    )
    .slice(0, 2);

  sentenceCandidates.forEach((sentence) => {
    if (!actionItems.some((item) => item.includes(sentence))) {
      actionItems.unshift(`[추출된 업무] ${sentence}`);
    }
  });

  const typeLabel = type === 'meeting' ? '미팅 기록' : '연구 자료';
  return {
    mode: 'builtin',
    summary: `${researcher} 연구원의 ${typeLabel}("${title}")를 분석한 결과, ${
      tags.length > 0 ? tags.join(', ') : '산업경영'
    } 영역의 실증 확장 및 후속 실행 과제가 도출되었습니다.`,
    followUpTopics: followUpTopics.slice(0, 3),
    actionItems: actionItems.slice(0, 4),
    analyzedAt: new Date().toISOString().slice(0, 16).replace('T', ' '),
  };
}

function buildBuiltinFollowUpMemo(idea) {
  const author = idea.researcher || '연구실 공동';
  return {
    mode: 'builtin',
    title: `[후속연구 제안] ${idea.title} 확장 연구`,
    researcher: author,
    researchQuestion: `"${idea.title}"에서 제시한 핵심 가설이 실제 기업/조직 현장에서 어떤 정량적 성과 차이로 이어지는가?`,
    methodology: '선행 문헌 고찰 → 파일럿 인터뷰/설문 설계 → 실증 데이터 회귀/사례 분석',
    expectedOutcome: '학술 논문 초고 1편 도출 및 연구실 콘텐츠·정책 제언 자료화',
    memoBody: `기존 아이디어("${idea.body.slice(0, 90)}${
      idea.body.length > 90 ? '...' : ''
    }")를 바탕으로, ${author} 연구원이 주도하여 실제 현장 데이터를 결합한 후속 연구로 발전시킬 것을 제안합니다.`,
  };
}

export async function analyzeContent({
  type,
  title,
  text,
  researcher,
  tags = [],
  apiKey = '',
}) {
  const trimmedKey = apiKey.trim();
  if (!trimmedKey) {
    return buildBuiltinAnalysis({ type, title, text, researcher, tags });
  }

  const prompt = `당신은 산업경영학과 연구실의 AI 연구 조교입니다.
아래 ${type === 'meeting' ? '미팅 기록' : '연구 자료'}를 분석해 반드시 JSON 객체로만 응답하세요.
형식:
{
  "summary": "핵심 내용 2문장 요약",
  "followUpTopics": ["후속 연구 주제 제안 1", "후속 연구 주제 제안 2"],
  "actionItems": ["후속 업무/할일 1", "후속 업무/할일 2"]
}

제목: ${title}
담당 연구자: ${researcher}
태그: ${tags.join(', ')}
내용: ${text}`;

  try {
    const res = await fetch(`${GEMINI_ENDPOINT}?key=${encodeURIComponent(trimmedKey)}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: { temperature: 0.4 },
      }),
    });

    if (!res.ok) {
      throw new Error(`Gemini API HTTP ${res.status}`);
    }

    const data = await res.json();
    const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text ?? '';
    const parsed = parseJsonFromText(rawText);

    return {
      mode: 'gemini',
      summary: parsed.summary || '요약을 생성했습니다.',
      followUpTopics: Array.isArray(parsed.followUpTopics) ? parsed.followUpTopics : [],
      actionItems: Array.isArray(parsed.actionItems) ? parsed.actionItems : [],
      analyzedAt: new Date().toISOString().slice(0, 16).replace('T', ' '),
    };
  } catch (err) {
    console.warn('Gemini API 호출 실패로 내장 분석 엔진으로 전환합니다:', err);
    return buildBuiltinAnalysis({ type, title, text, researcher, tags });
  }
}

export async function generateFollowUpMemo({ idea, apiKey = '' }) {
  const trimmedKey = apiKey.trim();
  if (!trimmedKey) {
    return buildBuiltinFollowUpMemo(idea);
  }

  const prompt = `당신은 산업경영학과 연구실의 AI 연구 기획자입니다.
아래 연구실 아이디어를 바탕으로 후속 연구 제안 메모를 반드시 JSON 객체로만 작성하세요.
형식:
{
  "title": "[후속연구 제안] ...",
  "researchQuestion": "핵심 연구 질문 1문장",
  "methodology": "권장 연구 방법론",
  "expectedOutcome": "기대 성과 및 산출물",
  "memoBody": "제안 배경과 구체적 실행 방향 2~3문장"
}

아이디어 제목: ${idea.title}
제안 연구자: ${idea.researcher || '미지정'}
아이디어 내용: ${idea.body}`;

  try {
    const res = await fetch(`${GEMINI_ENDPOINT}?key=${encodeURIComponent(trimmedKey)}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: { temperature: 0.5 },
      }),
    });

    if (!res.ok) {
      throw new Error(`Gemini API HTTP ${res.status}`);
    }

    const data = await res.json();
    const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text ?? '';
    const parsed = parseJsonFromText(rawText);

    return {
      mode: 'gemini',
      title: parsed.title || `[후속연구 제안] ${idea.title}`,
      researcher: idea.researcher || '연구실 공동',
      researchQuestion: parsed.researchQuestion || '',
      methodology: parsed.methodology || '',
      expectedOutcome: parsed.expectedOutcome || '',
      memoBody: parsed.memoBody || '',
    };
  } catch (err) {
    console.warn('Gemini 메모 생성 실패로 내장 엔진으로 전환합니다:', err);
    return buildBuiltinFollowUpMemo(idea);
  }
}
