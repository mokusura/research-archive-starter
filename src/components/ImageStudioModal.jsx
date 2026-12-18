import { useEffect, useState } from 'react';
import {
  Check,
  Download,
  Image as ImageIcon,
  KeyRound,
  Sparkles,
  X,
} from 'lucide-react';
import {
  buildDefaultImagePrompt,
  generateResearchImage,
  IMAGE_STYLE_PRESETS,
} from '../services/aiImageGenerator.js';

/**
 * 연구 자료 · 아이디어 기반 이미지 생성 모달 (gemini-3.1-flash-image)
 */
export default function ImageStudioModal({
  target,
  apiKey,
  onClose,
  onOpenSettings,
  onAttachImage,
}) {
  const [styleId, setStyleId] = useState('infographic');
  const [aspectRatio, setAspectRatio] = useState('16:9');
  const [prompt, setPrompt] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [result, setResult] = useState(null);
  const [attached, setAttached] = useState(false);

  useEffect(() => {
    if (!target) return;
    setPrompt(
      buildDefaultImagePrompt({
        title: target.title,
        summary: target.summary || target.body || target.memoBody || '',
        tags: target.tags || [],
        styleId,
      })
    );
    setResult(null);
    setErrorMsg('');
    setAttached(false);
  }, [target, styleId]);

  if (!target) return null;

  async function handleGenerate(e) {
    e.preventDefault();
    if (!apiKey?.trim()) {
      setErrorMsg('먼저 Gemini API 키를 입력해 주세요.');
      return;
    }

    setIsGenerating(true);
    setErrorMsg('');
    setAttached(false);

    try {
      const generated = await generateResearchImage({
        apiKey,
        prompt,
        aspectRatio,
        imageSize: '1K',
      });
      setResult(generated);
    } catch (err) {
      setErrorMsg(
        err.message === 'NO_API_KEY'
          ? 'Gemini API 키가 설정되지 않았습니다.'
          : err.message
      );
    } finally {
      setIsGenerating(false);
    }
  }

  function handleSaveToCard() {
    if (!result?.dataUrl || !onAttachImage) return;
    onAttachImage(target, result.dataUrl);
    setAttached(true);
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs">
      <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div>
            <h3 className="flex items-center gap-2 text-base font-bold text-slate-900">
              <ImageIcon className="h-4 w-4 text-indigo-600" />
              자료 맞춤 이미지 생성 (gemini-3.1-flash-image)
            </h3>
            <p className="mt-0.5 text-xs text-slate-500">
              선택한 자료: {target.title}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {!apiKey?.trim() && (
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-900">
            <span className="flex items-center gap-1.5 font-medium">
              <KeyRound className="h-4 w-4 text-amber-600" />
              이미지 생성을 사용하려면 본인의 Gemini API 키가 필요합니다.
            </span>
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenSettings();
              }}
              className="rounded-lg bg-amber-600 px-3 py-1.5 font-semibold text-white hover:bg-amber-700"
            >
              API 키 입력하기
            </button>
          </div>
        )}

        <form onSubmit={handleGenerate} className="mt-4 space-y-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-bold text-slate-700">
                이미지 스타일
              </label>
              <div className="flex flex-wrap gap-1.5">
                {IMAGE_STYLE_PRESETS.map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => setStyleId(preset.id)}
                    className={`rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition ${
                      styleId === preset.id
                        ? 'border-indigo-600 bg-indigo-600 text-white'
                        : 'border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-bold text-slate-700">
                화면 비율
              </label>
              <div className="flex gap-1.5">
                {[
                  { id: '16:9', label: '16:9 (발표)' },
                  { id: '1:1', label: '1:1 (카드뉴스)' },
                  { id: '4:3', label: '4:3 (보고서)' },
                ].map((ratio) => (
                  <button
                    key={ratio.id}
                    type="button"
                    onClick={() => setAspectRatio(ratio.id)}
                    className={`rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition ${
                      aspectRatio === ratio.id
                        ? 'border-slate-900 bg-slate-900 text-white'
                        : 'border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    {ratio.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-bold text-slate-700">
              이미지 생성 프롬프트 (자유롭게 수정 가능)
            </label>
            <textarea
              rows={3}
              required
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-xs leading-relaxed outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
            />
          </div>

          {errorMsg && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700">
              {errorMsg}
            </div>
          )}

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50"
            >
              닫기
            </button>
            <button
              type="submit"
              disabled={isGenerating}
              className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 disabled:opacity-50"
            >
              <Sparkles className="h-4 w-4" />
              <span>{isGenerating ? '이미지 생성 중...' : '이미지 생성하기'}</span>
            </button>
          </div>
        </form>

        {result && (
          <div className="mt-6 space-y-3 border-t border-slate-100 pt-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-700">
                생성된 이미지 ({result.model})
              </span>
              <div className="flex items-center gap-2">
                <a
                  href={result.dataUrl}
                  download={`research-visual-${Date.now()}.png`}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>다운로드</span>
                </a>
                {onAttachImage && (
                  <button
                    type="button"
                    onClick={handleSaveToCard}
                    className={`inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-semibold text-white transition ${
                      attached
                        ? 'bg-emerald-600'
                        : 'bg-slate-900 hover:bg-indigo-600'
                    }`}
                  >
                    <Check className="h-3.5 w-3.5" />
                    <span>{attached ? '자료에 저장됨' : '이 자료에 이미지 첨부'}</span>
                  </button>
                )}
              </div>
            </div>

            <div className="overflow-hidden rounded-xl border border-slate-200 bg-slate-50">
              <img
                src={result.dataUrl}
                alt={target.title}
                className="max-h-96 w-full object-contain"
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
