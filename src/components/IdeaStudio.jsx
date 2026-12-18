import { useMemo, useState } from 'react';
import {
  Check,
  Edit3,
  FileText,
  Image as ImageIcon,
  KeyRound,
  Plus,
  Sparkles,
  Trash2,
  User,
  Wand2,
  X,
} from 'lucide-react';
import { IDEA_STATUSES } from '../data/sampleData.js';
import { DRAFT_TONES, generateResearchDraft } from '../services/gemini.js';

const STATUS_STYLE = {
  초고: 'bg-amber-50 text-amber-700 border-amber-200',
  검토중: 'bg-sky-50 text-sky-700 border-sky-200',
  발행준비: 'bg-emerald-50 text-emerald-700 border-emerald-200',
};

/**
 * 연구실 콘텐츠 아이디어 & 후속연구 제안 메모 스튜디오
 * - 아이디어 작성·수정·삭제 (관리자 권한 시)
 * - 아이디어에서 '후속연구 제안 메모' 자동 생성 및 별도 보드 관리
 */
export default function IdeaStudio({
  ideas,
  memos,
  researchers,
  researchItems = [],
  geminiKey = '',
  onOpenSettings,
  onAddIdea,
  onUpdateIdea,
  onDeleteIdea,
  onGenerateMemoFromIdea,
  onAddMemo,
  onDeleteMemo,
  onOpenImageStudio,
  generatingIdeaId,
  isAdmin,
}) {
  const [statusFilter, setStatusFilter] = useState('전체');
  const [isCreating, setIsCreating] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [draftForm, setDraftForm] = useState({
    title: '',
    body: '',
    status: '초고',
    researcher: researchers[0] || '김민수',
  });

  const [showMemoForm, setShowMemoForm] = useState(false);
  const [memoForm, setMemoForm] = useState({
    title: '',
    researcher: researchers[0] || '김민수',
    researchQuestion: '',
    methodology: '',
    expectedOutcome: '',
    memoBody: '',
  });

  // 관리자 전용 gemini-3.5-flash-lite AI 초고 생성 상태
  const [showAiGenerator, setShowAiGenerator] = useState(false);
  const [aiSourceId, setAiSourceId] = useState('');
  const [aiTopic, setAiTopic] = useState('');
  const [aiTone, setAiTone] = useState('abstract');
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState('');
  const [aiDraft, setAiDraft] = useState(null);
  const [aiSavedNotice, setAiSavedNotice] = useState(false);

  async function handleGenerateAiDraft(e) {
    e.preventDefault();
    const selectedSource = researchItems.find((r) => r.id === aiSourceId);
    const topicText = aiTopic.trim() || selectedSource?.title || '';
    if (!topicText) {
      setAiError('연구 주제를 입력하거나 참고할 연구 자료를 선택해 주세요.');
      return;
    }

    const sourceSummary = selectedSource
      ? `제목: ${selectedSource.title}\n태그: ${(selectedSource.tags || []).join(', ')}\n요약: ${selectedSource.summary}`
      : '';

    setAiLoading(true);
    setAiError('');
    setAiSavedNotice(false);

    try {
      const generated = await generateResearchDraft({
        apiKey: geminiKey,
        topic: topicText,
        sourceSummary,
        tone: aiTone,
      });
      setAiDraft({
        title: generated.title,
        body: generated.body,
        researcher: selectedSource?.researcher || researchers[0] || '김민수',
      });
    } catch (err) {
      setAiError(err.message);
    } finally {
      setAiLoading(false);
    }
  }

  function handleSaveAiDraft() {
    if (!aiDraft?.title.trim() || !aiDraft?.body.trim()) return;
    onAddIdea({
      title: aiDraft.title.trim(),
      body: aiDraft.body.trim(),
      status: '초고',
      researcher: aiDraft.researcher,
    });
    setAiSavedNotice(true);
    setAiDraft(null);
    setAiTopic('');
  }

  const filteredIdeas = useMemo(() => {
    if (statusFilter === '전체') return ideas;
    return ideas.filter((idea) => idea.status === statusFilter);
  }, [ideas, statusFilter]);

  function openCreateForm() {
    setEditingId(null);
    setDraftForm({
      title: '',
      body: '',
      status: '초고',
      researcher: researchers[0] || '김민수',
    });
    setIsCreating(true);
  }

  function openEditForm(idea) {
    setIsCreating(false);
    setEditingId(idea.id);
    setDraftForm({
      title: idea.title,
      body: idea.body,
      status: idea.status,
      researcher: idea.researcher || researchers[0] || '김민수',
    });
  }

  function handleSaveIdea(e) {
    e.preventDefault();
    if (!draftForm.title.trim() || !draftForm.body.trim()) return;

    const payload = {
      title: draftForm.title.trim(),
      body: draftForm.body.trim(),
      status: draftForm.status,
      researcher: draftForm.researcher,
    };

    if (editingId) {
      onUpdateIdea(editingId, payload);
      setEditingId(null);
    } else {
      onAddIdea(payload);
      setIsCreating(false);
    }
    setDraftForm({
      title: '',
      body: '',
      status: '초고',
      researcher: researchers[0] || '김민수',
    });
  }

  function handleSaveManualMemo(e) {
    e.preventDefault();
    if (!memoForm.title.trim() || !memoForm.memoBody.trim()) return;
    onAddMemo({
      sourceIdeaId: null,
      sourceIdeaTitle: '직접 작성한 제안 메모',
      ...memoForm,
    });
    setMemoForm({
      title: '',
      researcher: researchers[0] || '김민수',
      researchQuestion: '',
      methodology: '',
      expectedOutcome: '',
      memoBody: '',
    });
    setShowMemoForm(false);
  }

  return (
    <div className="space-y-12">
      {/* 1. 연구실 아이디어 보드 */}
      <section className="space-y-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-xl font-bold text-slate-900">연구실 아이디어 &amp; 콘텐츠 초고</h2>
            <p className="mt-1 text-sm text-slate-500">
              아이디어에서 버튼 한 번으로 후속 연구 제안 메모를 생성할 수 있습니다.
            </p>
          </div>

          {isAdmin && (
            <div className="flex flex-wrap items-center gap-2 self-start">
              <button
                type="button"
                onClick={() => {
                  setShowAiGenerator((prev) => !prev);
                  setAiSavedNotice(false);
                }}
                className="inline-flex items-center gap-1.5 rounded-xl border border-violet-200 bg-violet-50 px-4 py-2.5 text-sm font-semibold text-violet-800 shadow-sm transition hover:bg-violet-100"
              >
                <Wand2 className="h-4 w-4" />
                <span>{showAiGenerator ? 'AI 생성기 닫기' : 'AI 초고 생성 (3.5 Flash Lite)'}</span>
              </button>
              <button
                type="button"
                onClick={openCreateForm}
                className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700"
              >
                <Plus className="h-4 w-4" />
                <span>새 아이디어 작성</span>
              </button>
            </div>
          )}
        </div>

        {/* 관리자 전용 gemini-3.5-flash-lite AI 초고 생성 패널 */}
        {isAdmin && showAiGenerator && (
          <div className="space-y-4 rounded-2xl border border-violet-200 bg-violet-50/40 p-5 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="flex items-center gap-1.5 text-sm font-bold text-violet-950">
                  <Sparkles className="h-4 w-4 text-violet-600" />
                  AI 연구 아이디어·초고 생성기 (gemini-3.5-flash-lite)
                </h3>
                <p className="mt-0.5 text-xs text-slate-600">
                  연구 주제를 입력하거나 기존 연구 자료를 고르면 제목과 3문단 요약을 자동으로 작성해 드립니다.
                </p>
              </div>
              {!geminiKey?.trim() && (
                <button
                  type="button"
                  onClick={onOpenSettings}
                  className="inline-flex items-center gap-1 rounded-lg bg-amber-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-amber-700"
                >
                  <KeyRound className="h-3.5 w-3.5" />
                  <span>API 키 먼저 입력하기</span>
                </button>
              )}
            </div>

            <form onSubmit={handleGenerateAiDraft} className="grid gap-3 sm:grid-cols-3">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  참고 연구 자료 (선택)
                </label>
                <select
                  value={aiSourceId}
                  onChange={(e) => setAiSourceId(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs outline-none focus:border-violet-500"
                >
                  <option value="">직접 주제만 입력</option>
                  {researchItems.map((item) => (
                    <option key={item.id} value={item.id}>
                      [{item.researcher}] {item.title.slice(0, 32)}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  글쓰기 톤
                </label>
                <select
                  value={aiTone}
                  onChange={(e) => setAiTone(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs outline-none focus:border-violet-500"
                >
                  {DRAFT_TONES.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  연구 주제 / 키워드
                </label>
                <input
                  type="text"
                  value={aiTopic}
                  onChange={(e) => setAiTopic(e.target.value)}
                  placeholder="예: 중소 제조업 공급망 탄소감축 전략"
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs outline-none focus:border-violet-500"
                />
              </div>

              <div className="flex items-center justify-end gap-2 sm:col-span-3">
                <button
                  type="submit"
                  disabled={aiLoading}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-violet-600 px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-violet-700 disabled:opacity-50"
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>{aiLoading ? 'AI 초고 작성 중...' : 'AI 초고 생성'}</span>
                </button>
              </div>
            </form>

            {aiError && (
              <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700">
                {aiError}
              </div>
            )}

            {aiSavedNotice && (
              <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs font-semibold text-emerald-700">
                초고가 저장되었습니다! 아래 목록에서 바로 확인할 수 있습니다.
              </div>
            )}

            {aiDraft && (
              <div className="space-y-3 rounded-xl border border-violet-200 bg-white p-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-violet-900">
                    생성된 초고 검토 및 수정
                  </span>
                  <span className="text-xs text-slate-400">
                    담당: {aiDraft.researcher}
                  </span>
                </div>
                <input
                  type="text"
                  value={aiDraft.title}
                  onChange={(e) => setAiDraft({ ...aiDraft, title: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm font-semibold outline-none focus:border-violet-500"
                />
                <textarea
                  rows={5}
                  value={aiDraft.body}
                  onChange={(e) => setAiDraft({ ...aiDraft, body: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-xs leading-relaxed outline-none focus:border-violet-500"
                />
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setAiDraft(null)}
                    className="rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-medium text-slate-600 hover:bg-slate-50"
                  >
                    버리기
                  </button>
                  <button
                    type="button"
                    onClick={handleSaveAiDraft}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white shadow-sm hover:bg-emerald-700"
                  >
                    <Check className="h-3.5 w-3.5" />
                    <span>Firestore에 초고 저장</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {isAdmin && (isCreating || editingId) && (
          <form
            onSubmit={handleSaveIdea}
            className="space-y-4 rounded-2xl border border-indigo-200 bg-white p-5 shadow-sm"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-800">
                {editingId ? '아이디어 초고 수정' : '새 연구실 아이디어 작성'}
              </h3>
              <button
                type="button"
                onClick={() => {
                  setIsCreating(false);
                  setEditingId(null);
                }}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600">
                  제안 연구자
                </label>
                <select
                  value={draftForm.researcher}
                  onChange={(e) => setDraftForm({ ...draftForm, researcher: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm outline-none focus:border-indigo-500"
                >
                  {researchers.map((name) => (
                    <option key={name} value={name}>
                      {name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600">
                  진행 상태
                </label>
                <div className="flex flex-wrap gap-2">
                  {IDEA_STATUSES.map((status) => (
                    <button
                      key={status}
                      type="button"
                      onClick={() => setDraftForm({ ...draftForm, status })}
                      className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
                        draftForm.status === status
                          ? 'border-indigo-600 bg-indigo-600 text-white'
                          : 'border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100'
                      }`}
                    >
                      {status}
                    </button>
                  ))}
                </div>
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-semibold text-slate-600">
                  아이디어 제목
                </label>
                <input
                  type="text"
                  required
                  value={draftForm.title}
                  onChange={(e) => setDraftForm({ ...draftForm, title: e.target.value })}
                  placeholder="예: ESG 공시 의무화에 따른 중소기업 대응 가이드"
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm outline-none focus:border-indigo-500"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-semibold text-slate-600">
                  아이디어 내용
                </label>
                <textarea
                  rows={3}
                  required
                  value={draftForm.body}
                  onChange={(e) => setDraftForm({ ...draftForm, body: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm outline-none focus:border-indigo-500"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  setIsCreating(false);
                  setEditingId(null);
                }}
                className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50"
              >
                취소
              </button>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
              >
                <Check className="h-4 w-4" />
                <span>{editingId ? '수정 완료' : '등록하기'}</span>
              </button>
            </div>
          </form>
        )}

        {/* 상태 필터 */}
        <div className="flex flex-wrap items-center gap-2">
          {['전체', ...IDEA_STATUSES].map((status) => (
            <button
              key={status}
              type="button"
              onClick={() => setStatusFilter(status)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                statusFilter === status
                  ? 'bg-slate-900 text-white shadow-sm'
                  : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
              }`}
            >
              {status}
            </button>
          ))}
        </div>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filteredIdeas.map((idea) => {
            const isGenerating = generatingIdeaId === idea.id;
            return (
              <article
                key={idea.id}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:shadow-md"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5">
                      <span
                        className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
                          STATUS_STYLE[idea.status] ?? 'bg-slate-100 text-slate-700'
                        }`}
                      >
                        {idea.status}
                      </span>
                      {idea.researcher && (
                        <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-500">
                          <User className="h-3 w-3" />
                          {idea.researcher}
                        </span>
                      )}
                    </div>
                    <span className="text-xs text-slate-400">{idea.updatedAt}</span>
                  </div>

                  <h3 className="mt-3 text-base font-bold leading-snug text-slate-900">
                    {idea.title}
                  </h3>
                  <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-slate-600">
                    {idea.body}
                  </p>
                  {idea.generatedImageUrl && (
                    <div className="mt-3 overflow-hidden rounded-xl border border-slate-200 bg-slate-50">
                      <img
                        src={idea.generatedImageUrl}
                        alt={idea.title}
                        className="h-36 w-full object-cover"
                      />
                    </div>
                  )}
                </div>

                {isAdmin && (
                  <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <button
                        type="button"
                        disabled={isGenerating}
                        onClick={() => onGenerateMemoFromIdea(idea)}
                        className="inline-flex items-center gap-1 rounded-lg bg-amber-50 px-2.5 py-1.5 text-xs font-semibold text-amber-800 transition hover:bg-amber-100 disabled:opacity-50"
                      >
                        <Sparkles className="h-3.5 w-3.5 text-amber-600" />
                        <span>{isGenerating ? '제안 생성 중...' : '후속연구 메모'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onOpenImageStudio({ ...idea, _kind: 'idea' })}
                        className="inline-flex items-center gap-1 rounded-lg border border-indigo-200 bg-indigo-50 px-2.5 py-1.5 text-xs font-semibold text-indigo-700 transition hover:bg-indigo-100"
                      >
                        <ImageIcon className="h-3.5 w-3.5" />
                        <span>이미지</span>
                      </button>
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => openEditForm(idea)}
                        className="inline-flex items-center gap-1 rounded-lg px-2 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-100"
                      >
                        <Edit3 className="h-3.5 w-3.5" />
                        <span>수정</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteIdea(idea.id)}
                        className="inline-flex items-center gap-1 rounded-lg px-2 py-1.5 text-xs font-semibold text-rose-600 hover:bg-rose-50"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        <span>삭제</span>
                      </button>
                    </div>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      </section>

      {/* 2. 후속 연구 제안 메모 전용 섹션 */}
      <section className="space-y-5 border-t border-slate-200 pt-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="flex items-center gap-2 text-xl font-bold text-slate-900">
              <FileText className="h-5 w-5 text-amber-600" />
              <span>후속 연구 제안 메모</span>
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              연구실 아이디어에서 확장된 후속 연구 제안서 초안 메모를 따로 모아 관리합니다.
            </p>
          </div>

          {isAdmin && (
            <button
              type="button"
              onClick={() => setShowMemoForm((prev) => !prev)}
              className="inline-flex items-center gap-1.5 self-start rounded-xl border border-amber-200 bg-amber-50 px-4 py-2 text-sm font-semibold text-amber-900 transition hover:bg-amber-100"
            >
              <Plus className="h-4 w-4" />
              <span>{showMemoForm ? '작성창 닫기' : '제안 메모 직접 작성'}</span>
            </button>
          )}
        </div>

        {isAdmin && showMemoForm && (
          <form
            onSubmit={handleSaveManualMemo}
            className="space-y-3 rounded-2xl border border-amber-200 bg-amber-50/40 p-5"
          >
            <h3 className="text-sm font-bold text-slate-800">새 후속 연구 제안 메모</h3>
            <div className="grid gap-3 sm:grid-cols-2">
              <input
                type="text"
                required
                value={memoForm.title}
                onChange={(e) => setMemoForm({ ...memoForm, title: e.target.value })}
                placeholder="제안 제목 (예: [후속연구 제안] ...)"
                className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm outline-none focus:border-amber-500"
              />
              <select
                value={memoForm.researcher}
                onChange={(e) => setMemoForm({ ...memoForm, researcher: e.target.value })}
                className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm outline-none focus:border-amber-500"
              >
                {researchers.map((name) => (
                  <option key={name} value={name}>
                    담당: {name}
                  </option>
                ))}
              </select>
              <input
                type="text"
                value={memoForm.researchQuestion}
                onChange={(e) => setMemoForm({ ...memoForm, researchQuestion: e.target.value })}
                placeholder="핵심 연구 질문 (Research Question)"
                className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm outline-none focus:border-amber-500 sm:col-span-2"
              />
              <input
                type="text"
                value={memoForm.methodology}
                onChange={(e) => setMemoForm({ ...memoForm, methodology: e.target.value })}
                placeholder="권장 방법론 (예: 패널 회귀분석, 현장 인터뷰)"
                className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm outline-none focus:border-amber-500"
              />
              <input
                type="text"
                value={memoForm.expectedOutcome}
                onChange={(e) => setMemoForm({ ...memoForm, expectedOutcome: e.target.value })}
                placeholder="기대 성과 (예: 학술지 투고, 정책 제언)"
                className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm outline-none focus:border-amber-500"
              />
              <textarea
                rows={3}
                required
                value={memoForm.memoBody}
                onChange={(e) => setMemoForm({ ...memoForm, memoBody: e.target.value })}
                placeholder="구체적인 제안 메모 내용을 입력하세요."
                className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm outline-none focus:border-amber-500 sm:col-span-2"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="submit"
                className="rounded-xl bg-amber-600 px-4 py-2 text-sm font-semibold text-white hover:bg-amber-700"
              >
                메모 저장
              </button>
            </div>
          </form>
        )}

        {memos.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500">
            아직 생성된 후속 연구 제안 메모가 없습니다. 위 아이디어 카드에서{' '}
            <strong>&apos;후속연구 메모 생성&apos;</strong> 버튼을 눌러 보세요!
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {memos.map((memo) => (
              <article
                key={memo.id}
                className="rounded-2xl border border-amber-200 bg-amber-50/40 p-5 shadow-sm"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="inline-block rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-800">
                      연결 아이디어: {memo.sourceIdeaTitle}
                    </span>
                    <h3 className="mt-2 text-base font-bold text-slate-900">{memo.title}</h3>
                  </div>
                  {isAdmin && (
                    <button
                      type="button"
                      onClick={() => onDeleteMemo(memo.id)}
                      title="메모 삭제"
                      className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>

                <div className="mt-3 space-y-2 rounded-xl bg-white p-3.5 text-xs text-slate-700">
                  {memo.researchQuestion && (
                    <p>
                      <strong className="text-slate-900">연구 질문:</strong> {memo.researchQuestion}
                    </p>
                  )}
                  {memo.methodology && (
                    <p>
                      <strong className="text-slate-900">방법론:</strong> {memo.methodology}
                    </p>
                  )}
                  {memo.expectedOutcome && (
                    <p>
                      <strong className="text-slate-900">기대 성과:</strong> {memo.expectedOutcome}
                    </p>
                  )}
                  <p className="border-t border-slate-100 pt-2 leading-relaxed text-slate-600">
                    {memo.memoBody}
                  </p>
                </div>

                <div className="mt-3 flex items-center justify-between text-xs text-slate-500">
                  <span>제안 담당: {memo.researcher}</span>
                  <span>{memo.createdAt}</span>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
