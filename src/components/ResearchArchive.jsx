import { useMemo, useState } from 'react';
import {
  ExternalLink,
  Image as ImageIcon,
  Plus,
  Search,
  Sparkles,
  Tag,
  Trash2,
  User,
  UserPlus,
} from 'lucide-react';
import { PRESET_TAGS } from '../data/sampleData.js';

/**
 * 연구 자료 아카이브 화면
 * - 연구자별 업로드 및 연구자별 필터링
 * - 태그/키워드 검색 및 외부 논문·Drive 링크 열람
 * - AI 분석으로 후속 연구 주제 및 업무 파악
 */
export default function ResearchArchive({
  items,
  researchers,
  onAddResearcher,
  onAddItem,
  onDeleteItem,
  onAnalyzeItem,
  onOpenImageStudio,
  analyzingId,
  isAdmin,
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTag, setSelectedTag] = useState('전체');
  const [selectedResearcher, setSelectedResearcher] = useState('전체');
  const [showAddForm, setShowAddForm] = useState(false);
  const [newResearcherInput, setNewResearcherInput] = useState('');
  const [formData, setFormData] = useState({
    title: '',
    summary: '',
    researcher: researchers[0] || '김민수',
    tagsText: 'ESG, 공급망',
    externalUrl: 'https://scholar.google.com',
  });

  const allTags = useMemo(() => {
    const tagSet = new Set(PRESET_TAGS);
    items.forEach((item) => item.tags.forEach((tag) => tagSet.add(tag)));
    return ['전체', ...Array.from(tagSet)];
  }, [items]);

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return items.filter((item) => {
      const matchesResearcher =
        selectedResearcher === '전체' || item.researcher === selectedResearcher;
      const matchesTag = selectedTag === '전체' || item.tags.includes(selectedTag);
      const matchesQuery =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.summary.toLowerCase().includes(q) ||
        (item.researcher || '').toLowerCase().includes(q) ||
        item.tags.some((t) => t.toLowerCase().includes(q));
      return matchesResearcher && matchesTag && matchesQuery;
    });
  }, [items, searchQuery, selectedTag, selectedResearcher]);

  function handleSubmit(e) {
    e.preventDefault();
    if (!formData.title.trim() || !formData.summary.trim()) return;

    const tags = formData.tagsText
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);

    onAddItem({
      title: formData.title.trim(),
      summary: formData.summary.trim(),
      researcher: formData.researcher || researchers[0] || '미지정',
      tags: tags.length > 0 ? tags : ['연구'],
      externalUrl: formData.externalUrl.trim() || 'https://scholar.google.com',
    });

    setFormData({
      title: '',
      summary: '',
      researcher: formData.researcher,
      tagsText: 'ESG, 공급망',
      externalUrl: 'https://scholar.google.com',
    });
    setShowAddForm(false);
  }

  function handleCreateResearcher(e) {
    e.preventDefault();
    const name = newResearcherInput.trim();
    if (!name) return;
    onAddResearcher(name);
    setFormData((prev) => ({ ...prev, researcher: name }));
    setNewResearcherInput('');
  }

  return (
    <section className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-bold text-slate-900">연구자별 연구 자료 아카이브</h2>
          <p className="mt-1 text-sm text-slate-500">
            연구자별로 논문과 드라이브 자료를 올리고 AI 분석으로 후속 연구·업무를 파악하세요.
          </p>
        </div>

        {isAdmin && (
          <button
            type="button"
            onClick={() => setShowAddForm((prev) => !prev)}
            className="inline-flex items-center gap-1.5 self-start rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700"
          >
            <Plus className="h-4 w-4" />
            <span>{showAddForm ? '입력창 닫기' : '연구 자료 올리기'}</span>
          </button>
        )}
      </div>

      {/* 연구자별 필터 바 */}
      <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-slate-200 bg-white p-3.5 shadow-sm">
        <span className="inline-flex items-center gap-1 px-2 text-xs font-bold text-slate-500">
          <User className="h-3.5 w-3.5" />
          연구자:
        </span>
        {['전체', ...researchers].map((name) => {
          const active = selectedResearcher === name;
          return (
            <button
              key={name}
              type="button"
              onClick={() => setSelectedResearcher(name)}
              className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
                active
                  ? 'bg-slate-900 text-white shadow-sm'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {name}
            </button>
          );
        })}

        {isAdmin && (
          <form onSubmit={handleCreateResearcher} className="ml-auto flex items-center gap-1.5">
            <input
              type="text"
              value={newResearcherInput}
              onChange={(e) => setNewResearcherInput(e.target.value)}
              placeholder="새 연구자 이름"
              className="w-28 rounded-lg border border-slate-200 px-2.5 py-1 text-xs outline-none focus:border-indigo-500"
            />
            <button
              type="submit"
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-100"
            >
              <UserPlus className="h-3 w-3" />
              <span>추가</span>
            </button>
          </form>
        )}
      </div>

      {isAdmin && showAddForm && (
        <form
          onSubmit={handleSubmit}
          className="space-y-4 rounded-2xl border border-indigo-100 bg-white p-5 shadow-sm"
        >
          <h3 className="text-sm font-bold text-slate-800">새 연구 자료 업로드</h3>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">
                담당 연구자
              </label>
              <select
                value={formData.researcher}
                onChange={(e) => setFormData({ ...formData, researcher: e.target.value })}
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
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
                태그 (쉼표로 구분)
              </label>
              <input
                type="text"
                value={formData.tagsText}
                onChange={(e) => setFormData({ ...formData, tagsText: e.target.value })}
                placeholder="ESG, 공급망, 조직행동"
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-semibold text-slate-600">
                논문 / 자료 제목
              </label>
              <input
                type="text"
                required
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                placeholder="예: 순환경제 전환이 제조 기업 성과에 미치는 영향"
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-semibold text-slate-600">
                핵심 요약 및 메모
              </label>
              <textarea
                rows={3}
                required
                value={formData.summary}
                onChange={(e) => setFormData({ ...formData, summary: e.target.value })}
                placeholder="자료의 주요 내용, 데이터 범위, 향후 해야 할 일을 적어주세요."
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-semibold text-slate-600">
                외부 논문 / Drive 링크
              </label>
              <input
                type="url"
                value={formData.externalUrl}
                onChange={(e) => setFormData({ ...formData, externalUrl: e.target.value })}
                placeholder="https://..."
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
              />
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50"
            >
              취소
            </button>
            <button
              type="submit"
              className="rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
            >
              저장하기
            </button>
          </div>
        </form>
      )}

      {/* 검색 및 태그 필터 */}
      <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="제목, 요약, 연구자, 태그로 검색..."
            className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pr-4 pl-10 text-sm outline-none transition focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-100"
          />
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {allTags.map((tag) => {
            const active = selectedTag === tag;
            return (
              <button
                key={tag}
                type="button"
                onClick={() => setSelectedTag(tag)}
                className={`inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                  active
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {tag !== '전체' && <Tag className="h-3 w-3" />}
                <span>{tag}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 카드 목록 */}
      {filteredItems.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
          <p className="text-sm font-medium text-slate-600">
            조건에 맞는 연구 자료가 없습니다.
          </p>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {filteredItems.map((item) => {
            const isAnalyzing = analyzingId === item.id;
            return (
              <article
                key={item.id}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-indigo-200 hover:shadow-md"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="inline-flex items-center gap-1 rounded-full bg-slate-900 px-2.5 py-0.5 text-xs font-semibold text-white">
                        <User className="h-3 w-3" />
                        {item.researcher || '미지정'}
                      </span>
                      {item.tags.map((tag) => (
                        <span
                          key={tag}
                          className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-semibold text-indigo-700"
                        >
                          #{tag}
                        </span>
                      ))}
                    </div>
                    {isAdmin && (
                      <button
                        type="button"
                        onClick={() => onDeleteItem(item.id)}
                        title="자료 삭제"
                        className="rounded-lg p-1.5 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>

                  <h3 className="mt-3 text-base font-bold leading-snug text-slate-900">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">
                    {item.summary}
                  </p>

                  {item.generatedImageUrl && (
                    <div className="mt-3 overflow-hidden rounded-xl border border-slate-200 bg-slate-50">
                      <img
                        src={item.generatedImageUrl}
                        alt={item.title}
                        className="h-44 w-full object-cover"
                      />
                    </div>
                  )}

                  {item.aiAnalysis && (
                    <div className="mt-4 space-y-2 rounded-xl border border-violet-100 bg-violet-50/70 p-3.5 text-xs">
                      <div className="flex items-center justify-between font-bold text-violet-800">
                        <span className="inline-flex items-center gap-1">
                          <Sparkles className="h-3.5 w-3.5" />
                          AI 분석 결과 ({item.aiAnalysis.mode === 'gemini' ? 'Gemini' : '스마트 엔진'})
                        </span>
                        <span className="font-normal text-violet-500">
                          {item.aiAnalysis.analyzedAt}
                        </span>
                      </div>
                      <p className="text-slate-700">{item.aiAnalysis.summary}</p>
                      <div>
                        <p className="font-semibold text-violet-900">후속 연구 주제</p>
                        <ul className="mt-1 list-disc space-y-0.5 pl-4 text-slate-700">
                          {item.aiAnalysis.followUpTopics.map((topic, idx) => (
                            <li key={idx}>{topic}</li>
                          ))}
                        </ul>
                      </div>
                      <div>
                        <p className="font-semibold text-violet-900">파악된 후속 업무</p>
                        <ul className="mt-1 list-disc space-y-0.5 pl-4 text-slate-700">
                          {item.aiAnalysis.actionItems.map((task, idx) => (
                            <li key={idx}>{task}</li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  )}
                </div>

                <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3.5">
                  <span className="text-xs font-medium text-slate-400">
                    {item.year} · {item.source}
                  </span>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => onOpenImageStudio({ ...item, _kind: 'research' })}
                      className="inline-flex items-center gap-1 rounded-lg border border-indigo-200 bg-indigo-50 px-2.5 py-1.5 text-xs font-semibold text-indigo-700 transition hover:bg-indigo-100"
                    >
                      <ImageIcon className="h-3.5 w-3.5" />
                      <span>이미지 생성</span>
                    </button>
                    <button
                      type="button"
                      disabled={isAnalyzing}
                      onClick={() => onAnalyzeItem(item)}
                      className="inline-flex items-center gap-1 rounded-lg border border-violet-200 bg-violet-50 px-2.5 py-1.5 text-xs font-semibold text-violet-700 transition hover:bg-violet-100 disabled:opacity-50"
                    >
                      <Sparkles className="h-3.5 w-3.5" />
                      <span>{isAnalyzing ? '분석 중...' : 'AI 분석'}</span>
                    </button>
                    <a
                      href={item.externalUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-indigo-600"
                    >
                      <span>원문 열람</span>
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
