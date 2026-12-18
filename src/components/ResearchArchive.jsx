import { useMemo, useState } from 'react';
import { ExternalLink, Plus, Search, Tag, Trash2 } from 'lucide-react';
import { PRESET_TAGS } from '../data/sampleData.js';

/**
 * 연구 자료 아카이브 화면
 * - 키워드 검색 및 태그(ESG, 공급망, 조직행동 등) 필터링
 * - 외부 논문 / Google Drive 링크 열람
 * - 관리자 모드 ON 시 새 연구 자료 추가/삭제 가능
 */
export default function ResearchArchive({ items, onAddItem, onDeleteItem, isAdmin }) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTag, setSelectedTag] = useState('전체');
  const [showAddForm, setShowAddForm] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    summary: '',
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
      const matchesTag = selectedTag === '전체' || item.tags.includes(selectedTag);
      const matchesQuery =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.summary.toLowerCase().includes(q) ||
        item.tags.some((t) => t.toLowerCase().includes(q));
      return matchesTag && matchesQuery;
    });
  }, [items, searchQuery, selectedTag]);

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
      tags: tags.length > 0 ? tags : ['연구'],
      externalUrl: formData.externalUrl.trim() || 'https://scholar.google.com',
    });

    setFormData({
      title: '',
      summary: '',
      tagsText: 'ESG, 공급망',
      externalUrl: 'https://scholar.google.com',
    });
    setShowAddForm(false);
  }

  return (
    <section className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-bold text-slate-900">연구 자료 아카이브</h2>
          <p className="mt-1 text-sm text-slate-500">
            주제 태그별로 논문과 드라이브 자료를 모아보고 원문 링크로 바로 이동하세요.
          </p>
        </div>

        {isAdmin && (
          <button
            type="button"
            onClick={() => setShowAddForm((prev) => !prev)}
            className="inline-flex items-center gap-1.5 self-start rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700"
          >
            <Plus className="h-4 w-4" />
            <span>{showAddForm ? '입력창 닫기' : '연구 자료 추가'}</span>
          </button>
        )}
      </div>

      {isAdmin && showAddForm && (
        <form
          onSubmit={handleSubmit}
          className="space-y-4 rounded-2xl border border-indigo-100 bg-white p-5 shadow-sm"
        >
          <h3 className="text-sm font-bold text-slate-800">새 연구 자료 등록</h3>
          <div className="grid gap-4 sm:grid-cols-2">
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
                핵심 요약
              </label>
              <textarea
                rows={2}
                required
                value={formData.summary}
                onChange={(e) => setFormData({ ...formData, summary: e.target.value })}
                placeholder="자료의 주요 내용과 시사점을 간단히 적어주세요."
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
              />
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
            <div>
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
            placeholder="제목, 요약, 태그로 검색..."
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
          <p className="mt-1 text-xs text-slate-400">
            검색어를 지우거나 다른 태그를 선택해 보세요.
          </p>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {filteredItems.map((item) => (
            <article
              key={item.id}
              className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-indigo-200 hover:shadow-md"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div className="flex flex-wrap gap-1.5">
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
              </div>

              <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-3.5">
                <span className="text-xs font-medium text-slate-400">
                  {item.year} · {item.source}
                </span>
                <a
                  href={item.externalUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-indigo-600"
                >
                  <span>원문 / Drive 열람</span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
