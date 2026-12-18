/**
 * Gemini 3.1 Flash Image (gemini-3.1-flash-image) 이미지 생성 서비스
 * - 사용자가 브라우저 설정에 입력한 Gemini API 키를 사용합니다.
 */

const IMAGE_MODELS = [
  'gemini-3.1-flash-image',
  'gemini-3.1-flash-image-preview',
];

export const IMAGE_STYLE_PRESETS = [
  {
    id: 'infographic',
    label: '인포그래픽 / 도식',
    instruction:
      'Clean modern academic infographic illustration, structured visual diagram, soft indigo and slate palette, crisp flat vector style, no messy text.',
  },
  {
    id: 'presentation',
    label: '발표자료 표지',
    instruction:
      'Modern executive presentation cover visual, clean geometric shapes, subtle depth, professional industrial management theme, high clarity.',
  },
  {
    id: 'cardnews',
    label: '카드뉴스 일러스트',
    instruction:
      'Friendly editorial illustration for research blog and card news, warm minimal aesthetic, clear focal subject, balanced composition.',
  },
  {
    id: 'minimal',
    label: '미니멀 비즈니스 삽화',
    instruction:
      'Minimalist isometric business concept illustration on light neutral background, crisp lines, modern tech-management feel.',
  },
];

export function buildDefaultImagePrompt({ title, summary, tags = [], styleId = 'infographic' }) {
  const style =
    IMAGE_STYLE_PRESETS.find((s) => s.id === styleId) || IMAGE_STYLE_PRESETS[0];
  const tagText = tags.length > 0 ? `Keywords: ${tags.join(', ')}. ` : '';
  return `Create a visual illustration representing the industrial management research topic: "${title}". Context: ${summary.slice(
    0,
    240
  )}. ${tagText}Visual style: ${style.instruction}`;
}

export async function generateResearchImage({
  apiKey,
  prompt,
  aspectRatio = '16:9',
  imageSize = '1K',
}) {
  const trimmedKey = (apiKey || '').trim();
  if (!trimmedKey) {
    throw new Error('NO_API_KEY');
  }

  let lastError = null;

  for (const model of IMAGE_MODELS) {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(
      trimmedKey
    )}`;

    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [
          {
            role: 'user',
            parts: [{ text: prompt }],
          },
        ],
        generationConfig: {
          responseModalities: ['TEXT', 'IMAGE'],
          imageConfig: {
            aspectRatio,
            imageSize,
          },
        },
      }),
    });

    if (res.status === 404) {
      lastError = new Error(`모델(${model})을 찾을 수 없습니다.`);
      continue;
    }

    if (!res.ok) {
      let errMsg = `이미지 생성 실패 (HTTP ${res.status})`;
      try {
        const errJson = await res.json();
        if (errJson?.error?.message) {
          errMsg = errJson.error.message;
        }
      } catch {
        // JSON 파싱 실패 시 기본 메시지 유지
      }
      throw new Error(errMsg);
    }

    const data = await res.json();
    const parts = data?.candidates?.[0]?.content?.parts || [];
    const imagePart = parts.find((p) => p.inlineData?.data);
    const textPart = parts.find((p) => p.text);

    if (!imagePart) {
      throw new Error(
        textPart?.text || '응답에 이미지가 포함되지 않았습니다. 프롬프트를 조금 더 구체적으로 입력해 보세요.'
      );
    }

    const mimeType = imagePart.inlineData.mimeType || 'image/png';
    return {
      model,
      dataUrl: `data:${mimeType};base64,${imagePart.inlineData.data}`,
      caption: textPart?.text || '',
    };
  }

  throw lastError || new Error('이미지 생성 모델 호출에 실패했습니다.');
}
