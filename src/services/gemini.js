/**
 * Gemini 3.5 Flash Lite (gemini-3.5-flash-lite) 기반 연구 초고/아이디어 생성 서비스
 * - 브라우저에서 직접 Gemini REST API를 호출합니다.
 * - API 키 누락, 할당량 초과, 네트워크 오류를 쉬운 한국어로 안내합니다.
 */

const GEMINI_LITE_MODEL = 'gemini-3.5-flash-lite';
const GEMINI_LITE_ENDPOINT = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_LITE_MODEL}:generateContent`;

export const DRAFT_TONES = [
  { id: 'abstract', label: '논문 초록 톤', guide: '학술적이고 객관적인 산업경영학 논문 초록 문체' },
  { id: 'sns', label: 'SNS 요약 톤', guide: '입문자도 쉽게 읽는 친근한 카드뉴스·SNS 요약 문체' },
  { id: 'lecture', label: '강의 노트 톤', guide: '핵심 개념과 사례를 짚어주는 대학 강의 노트 문체' },
];

export function mapGeminiErrorToKorean(error, statusCode = null) {
  const msg = String(error?.message || error || '');

  if (msg === 'NO_API_KEY' || !msg) {
    return 'Gemini API 키가 설정되지 않았습니다. 상단 관리자 메뉴에서 API 키를 먼저 저장해 주세요.';
  }
  if (statusCode === 400 || statusCode === 401 || statusCode === 403 || /API_KEY_INVALID|permission/i.test(msg)) {
    return 'API 키가 올바르지 않거나 권한이 없습니다. Google AI Studio에서 발급한 키를 다시 확인해 주세요.';
  }
  if (statusCode === 429 || /quota|rate limit|RESOURCE_EXHAUSTED/i.test(msg)) {
    return '무료 사용량(할당량)을 초과했습니다. 잠시 후 다시 시도하거나 Google AI Studio 할당량을 확인해 주세요.';
  }
  if (error?.name === 'TypeError' || /Failed to fetch|NetworkError|network/i.test(msg)) {
    return '인터넷 연결이 불안정하거나 네트워크 오류가 발생했습니다. 연결 상태를 확인한 뒤 다시 시도해 주세요.';
  }
  return `AI 생성 중 오류가 발생했습니다: ${msg}`;
}

function parseDraftJson(rawText) {
  const cleaned = rawText
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/```\s*$/i, '')
    .trim();
  const parsed = JSON.parse(cleaned);
  return {
    title: String(parsed.title || '').trim(),
    body: String(parsed.body || '').trim(),
  };
}

/**
 * 연구 주제 또는 기존 연구 자료 요약을 바탕으로 콘텐츠 아이디어·초고를 생성합니다.
 */
export async function generateResearchDraft({
  apiKey,
  topic,
  sourceSummary = '',
  tone = 'abstract',
}) {
  const trimmedKey = (apiKey || '').trim();
  if (!trimmedKey) {
    throw new Error(mapGeminiErrorToKorean('NO_API_KEY'));
  }

  const toneInfo = DRAFT_TONES.find((t) => t.id === tone) || DRAFT_TONES[0];
  const contextBlock = sourceSummary
    ? `\n참고 연구 자료 요약 및 태그:\n${sourceSummary}`
    : '';

  const prompt = `당신은 산업경영학과 연구실의 AI 콘텐츠 기획 조교입니다.
아래 주제와 참고 자료를 바탕으로 '제목 + 3문단 요약' 형식의 콘텐츠 아이디어 초고를 작성하세요.
문체 스타일: ${toneInfo.guide}
반드시 아래 JSON 형식으로만 응답하세요(다른 설명 금지):
{
  "title": "명확하고 흥미로운 제목",
  "body": "1문단(배경 및 문제의식)\\n\\n2문단(핵심 분석 및 시사점)\\n\\n3문단(실무/연구 적용 및 다음 단계)"
}

연구 주제: ${topic}${contextBlock}`;

  let res;
  try {
    res = await fetch(
      `${GEMINI_LITE_ENDPOINT}?key=${encodeURIComponent(trimmedKey)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ role: 'user', parts: [{ text: prompt }] }],
          generationConfig: { temperature: 0.5 },
        }),
      }
    );
  } catch (networkErr) {
    throw new Error(mapGeminiErrorToKorean(networkErr));
  }

  if (!res.ok) {
    let detail = `HTTP ${res.status}`;
    try {
      const errJson = await res.json();
      if (errJson?.error?.message) detail = errJson.error.message;
    } catch {
      // JSON 파싱 실패 시 상태 코드 유지
    }
    throw new Error(mapGeminiErrorToKorean(detail, res.status));
  }

  const data = await res.json();
  const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
  if (!rawText) {
    throw new Error('AI 응답이 비어 있습니다. 주제를 조금 더 구체적으로 입력해 보세요.');
  }

  try {
    const parsed = parseDraftJson(rawText);
    if (!parsed.title || !parsed.body) {
      return {
        title: `${topic} — AI 초고`,
        body: rawText,
      };
    }
    return parsed;
  } catch {
    return {
      title: `${topic} — AI 초고`,
      body: rawText,
    };
  }
}
