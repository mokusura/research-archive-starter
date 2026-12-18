import { useMemo, useState } from 'react';
import { Calendar, CheckCircle2, Plus, Sparkles, Trash2, User } from 'lucide-react';

/**
 * 연구자별 미팅 기록 & AI 후속연구/업무 분석 화면
 */
export default function MeetingHub({
  meetings,
  researchers,
  onAddMeeting,
  onDeleteMeeting,
  onAnalyzeMeeting,
  analyzingId,
  isAdmin,
}) {
  const [selectedResearcher, setSelectedResearcher] = useState('전체');
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    date: new Date().toISOString().slice(0, 10),
    researcher: researchers[0] || '김민수',
    attendeesText: researchers.slice(0, 2).join(', '),
    tagsText: 'ESG, 공급망',
    notes: '',
  });

  const filteredMeetings = useMemo(() => {
    if (selectedResearcher === '전체') return meetings;
    return meetings.filter(
      (m) =>
        m.researcher === selectedResearcher ||
        (m.attendees || []).includes(selectedResearcher)
    );
  }, [meetings, selectedResearcher]);

  function handleSubmit(e) {
    e.preventDefault();
    if (!formData.title.trim() || !formData.notes.trim()) return;

    const attendees = formData.attendeesText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    const tags = formData.tagsText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    onAddMeeting({
      title: formData.title.trim(),
      date: formData.date,
      researcher: formData.researcher,
      attendees: attendees.length > 0 ? attendees : [formData.researcher],
      tags: tags.length > 0 ? tags : ['미팅'],
      notes: formData.notes.trim(),
    });

    setFormData({
      title: '',
      date: new Date().toISOString().slice(0, 10),
      researcher: formData.researcher,
      attendeesText: formData.researcher,
      tagsText: 'ESG, 공급망',
      notes: '',
    });
    setShowForm(false);
  }

  return (
    <section className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-bold text-slate-900">미팅 기록 &amp; AI 업무 파악</h2>
          <p className="mt-1 text-sm text-slate-500">
            연구자별 미팅 내용을 올리고 AI 분석으로 후속 연구 주제와 실행 업무를 자동 추출하세요.
          </p>
        </div>

        {isAdmin && (
          <button
            type="button"
            onClick={() => setShowForm((prev) => !prev)}
            className="inline-flex items-center gap-1.5 self-start rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700"
          >
            <Plus className="h-4 w-4" />
            <span>{showForm ? '입력창 닫기' : '미팅 기록 올리기'}</span>
          </button>
        )}
      </div>

      {/* 연구자별 필터 */}
      <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-slate-200 bg-white p-3.5 shadow-sm">
        <span className="inline-flex items-center gap-1 px-2 text-xs font-bold text-slate-500">
          <User className="h-3.5 w-3.5" />
          연구자별 미팅:
        </span>
        {['전체', ...researchers].map((name) => (
          <button
            key={name}
            type="button"
            onClick={() => setSelectedResearcher(name)}
            className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
              selectedResearcher === name
                ? 'bg-slate-900 text-white shadow-sm'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            {name}
          </button>
        ))}
      </div>

      {isAdmin && showForm && (
        <form
          onSubmit={handleSubmit}
          className="space-y-4 rounded-2xl border border-indigo-100 bg-white p-5 shadow-sm"
        >
          <h3 className="text-sm font-bold text-slate-800">새 미팅 기록 등록</h3>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">
                주관 연구자
              </label>
              <select
                value={formData.researcher}
                onChange={(e) => setFormData({ ...formData, researcher: e.target.value })}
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
                미팅 날짜
              </label>
              <input
                type="date"
                value={formData.date}
                onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm outline-none focus:border-indigo-500"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-semibold text-slate-600">
                미팅 제목
              </label>
              <input
                type="text"
                required
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                placeholder="예: 12월 4주차 공급망 설문 문항 검토 미팅"
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm outline-none focus:border-indigo-500"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">
                참석 연구자 (쉼표로 구분)
              </label>
              <input
                type="text"
                value={formData.attendeesText}
                onChange={(e) => setFormData({ ...formData, attendeesText: e.target.value })}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm outline-none focus:border-indigo-500"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">
                주제 태그 (쉼표로 구분)
              </label>
              <input
                type="text"
                value={formData.tagsText}
                onChange={(e) => setFormData({ ...formData, tagsText: e.target.value })}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm outline-none focus:border-indigo-500"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-semibold text-slate-600">
                미팅 내용 및 결정사항
              </label>
              <textarea
                rows={4}
                required
                value={formData.notes}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                placeholder="논의된 내용, 누구까지 언제 무엇을 할지 등을 적으면 AI가 후속 업무와 연구를 추출해 줍니다."
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm outline-none focus:border-indigo-500"
              />
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50"
            >
              취소
            </button>
            <button
              type="submit"
              className="rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
            >
              미팅 저장
            </button>
          </div>
        </form>
      )}

      {filteredMeetings.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
          <p className="text-sm font-medium text-slate-600">
            해당 연구자의 미팅 기록이 아직 없습니다.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredMeetings.map((meeting) => {
            const isAnalyzing = analyzingId === meeting.id;
            return (
              <article
                key={meeting.id}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:shadow-md"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="inline-flex items-center gap-1 rounded-full bg-slate-900 px-2.5 py-0.5 text-xs font-semibold text-white">
                        <User className="h-3 w-3" />
                        주관: {meeting.researcher}
                      </span>
                      <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-500">
                        <Calendar className="h-3.5 w-3.5" />
                        {meeting.date}
                      </span>
                      {(meeting.tags || []).map((tag) => (
                        <span
                          key={tag}
                          className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-semibold text-indigo-700"
                        >
                          #{tag}
                        </span>
                      ))}
                    </div>
                    <h3 className="mt-2.5 text-base font-bold text-slate-900">
                      {meeting.title}
                    </h3>
                    <p className="mt-1 text-xs text-slate-500">
                      참석자: {(meeting.attendees || []).join(', ')}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={isAnalyzing}
                      onClick={() => onAnalyzeMeeting(meeting)}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-violet-600 px-3.5 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-violet-700 disabled:opacity-50"
                    >
                      <Sparkles className="h-3.5 w-3.5" />
                      <span>
                        {isAnalyzing
                          ? 'AI 분석 중...'
                          : meeting.aiAnalysis
                          ? 'AI 재분석'
                          : 'AI로 후속연구·업무 분석'}
                      </span>
                    </button>
                    {isAdmin && (
                      <button
                        type="button"
                        onClick={() => onDeleteMeeting(meeting.id)}
                        title="미팅 삭제"
                        className="rounded-lg p-2 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                </div>

                <p className="mt-3 whitespace-pre-line rounded-xl bg-slate-50 p-3.5 text-sm leading-relaxed text-slate-700">
                  {meeting.notes}
                </p>

                {meeting.aiAnalysis && (
                  <div className="mt-4 grid gap-4 rounded-xl border border-violet-200 bg-violet-50/60 p-4 md:grid-cols-2">
                    <div>
                      <h4 className="flex items-center gap-1.5 text-xs font-bold text-violet-900">
                        <Sparkles className="h-3.5 w-3.5" />
                        도출된 후속 연구 주제
                      </h4>
                      <ul className="mt-2 list-disc space-y-1 pl-4 text-xs leading-relaxed text-slate-700">
                        {meeting.aiAnalysis.followUpTopics.map((topic, idx) => (
                          <li key={idx}>{topic}</li>
                        ))}
                      </ul>
                    </div>
                    <div>
                      <h4 className="flex items-center gap-1.5 text-xs font-bold text-emerald-900">
                        <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                        파악된 후속 업무 (Action Items)
                      </h4>
                      <ul className="mt-2 space-y-1.5 text-xs text-slate-700">
                        {meeting.aiAnalysis.actionItems.map((task, idx) => (
                          <li
                            key={idx}
                            className="rounded-lg border border-emerald-100 bg-white px-2.5 py-1.5"
                          >
                            {task}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
