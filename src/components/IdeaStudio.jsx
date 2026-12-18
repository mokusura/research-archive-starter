import { useMemo, useState } from 'react';
import { Check, Edit3, Plus, Trash2, X } from 'lucide-react';
import { IDEA_STATUSES } from '../data/sampleData.js';

const STATUS_STYLE = {
  초고: 'bg-amber-50 text-amber-700 border-amber-200',
  검토중: 'bg-sky-50 text-sky-700 border-sky-200',
  발행준비: 'bg-emerald-50 text-emerald-700 border-emerald-200',
};

/**
 * 콘텐츠 초고 및 아이디어 관리 화면
 * - 새 아이디어 작성, 기존 초고 수정, 삭제
 * - 진행 상태(초고 / 검토중 / 발행준비) 필터링
 */
export default function IdeaStudio({ ideas, onAddIdea, onUpdateIdea, onDeleteIdea }) {
  const [statusFilter, setStatusFilter] = useState('전체');
  const [isCreating, setIsCreating] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [draftForm, setDraftForm] = useState({
    title: '',
    body: '',
    status: '초고',
  });

  const filteredIdeas = useMemo(() => {
    if (statusFilter === '전체') return ideas;
    return ideas.filter((idea) => idea.status === statusFilter);
  }, [ideas, statusFilter]);

  function openCreateForm() {
    setEditingId(null);
    setDraftForm({ title: '', body: '', status: '초고' });
    setIsCreating(true);
  }

  function openEditForm(idea) {
    setIsCreating(false);
    setEditingId(idea.id);
    setDraftForm({
      title: idea.title,
      body: idea.body,
      status: idea.status,
    });
  }

  function handleSave(e) {
    e.preventDefault();
    if (!draftForm.title.trim() || !draftForm.body.trim()) return;

    const payload = {
      title: draftForm.title.trim(),
      body: draftForm.body.trim(),
      status: draftForm.status,
    };

    if (editingId) {
      onUpdateIdea(editingId, payload);
      setEditingId(null);
    } else {
      onAddIdea(payload);
      setIsCreating(false);
    }
    setDraftForm({ title: '', body: '', status: '초고' });
  }

  function handleCancel() {
    setIsCreating(false);
    setEditingId(null);
    setDraftForm({ title: '', body: '', status: '초고' });
  }

  return (
    <section className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-bold text-slate-900">콘텐츠 아이디어 &amp; 초고</h2>
          <p className="mt-1 text-sm text-slate-500">
            연구 자료를 바탕으로 카드뉴스, 블로그, 발표 콘텐츠 초고를 작성하고 관리하세요.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateForm}
          className="inline-flex items-center gap-1.5 self-start rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700"
        >
          <Plus className="h-4 w-4" />
          <span>새 아이디어 작성</span>
        </button>
      </div>

      {/* 작성 / 수정 폼 */}
      {(isCreating || editingId) && (
        <form
          onSubmit={handleSave}
          className="space-y-4 rounded-2xl border border-indigo-200 bg-white p-5 shadow-sm"
        >
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-800">
              {editingId ? '아이디어 초고 수정' : '새 콘텐츠 아이디어 작성'}
            </h3>
            <button
              type="button"
              onClick={handleCancel}
              className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="space-y-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">
                아이디어 제목
              </label>
              <input
                type="text"
                required
                value={draftForm.title}
                onChange={(e) => setDraftForm({ ...draftForm, title: e.target.value })}
                placeholder="예: ESG 공시 의무화에 따른 중소기업 대응 가이드"
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">
                초고 내용
              </label>
              <textarea
                rows={4}
                required
                value={draftForm.body}
                onChange={(e) => setDraftForm({ ...draftForm, body: e.target.value })}
                placeholder="핵심 메시지, 참고할 논문 포인트, 예상 독자 등을 자유롭게 적어주세요."
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
              />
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
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={handleCancel}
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
        {['전체', ...IDEA_STATUSES].map((status) => {
          const active = statusFilter === status;
          return (
            <button
              key={status}
              type="button"
              onClick={() => setStatusFilter(status)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                active
                  ? 'bg-slate-900 text-white shadow-sm'
                  : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
              }`}
            >
              {status}
            </button>
          );
        })}
      </div>

      {/* 아이디어 목록 */}
      {filteredIdeas.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
          <p className="text-sm font-medium text-slate-600">
            등록된 아이디어 초고가 없습니다.
          </p>
          <p className="mt-1 text-xs text-slate-400">
            오른쪽 위의 &apos;새 아이디어 작성&apos; 버튼을 눌러 첫 초고를 만들어 보세요.
          </p>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filteredIdeas.map((idea) => (
            <article
              key={idea.id}
              className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:shadow-md"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
                      STATUS_STYLE[idea.status] ?? 'bg-slate-100 text-slate-700'
                    }`}
                  >
                    {idea.status}
                  </span>
                  <span className="text-xs text-slate-400">{idea.updatedAt}</span>
                </div>

                <h3 className="mt-3 text-base font-bold leading-snug text-slate-900">
                  {idea.title}
                </h3>
                <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-slate-600">
                  {idea.body}
                </p>
              </div>

              <div className="mt-5 flex items-center justify-end gap-2 border-t border-slate-100 pt-3">
                <button
                  type="button"
                  onClick={() => openEditForm(idea)}
                  className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-slate-600 transition hover:bg-slate-100 hover:text-indigo-700"
                >
                  <Edit3 className="h-3.5 w-3.5" />
                  <span>수정</span>
                </button>
                <button
                  type="button"
                  onClick={() => onDeleteIdea(idea.id)}
                  className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-rose-600 transition hover:bg-rose-50"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>삭제</span>
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
