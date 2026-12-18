import { BookOpen, Lightbulb, ShieldCheck, ShieldOff } from 'lucide-react';

/**
 * 상단 내비게이션 헤더
 * - 연구 자료 아카이브 / 콘텐츠 아이디어 탭 전환
 * - 관리자 모드 UI 토글 (추후 Firebase Auth 연동 지점)
 */
export default function Header({ activeTab, onChangeTab, isAdmin, onToggleAdmin }) {
  const navItems = [
    { id: 'research', label: '연구 자료 아카이브', icon: BookOpen },
    { id: 'ideas', label: '콘텐츠 아이디어', icon: Lightbulb },
  ];

  return (
    <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-6">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-sm">
            <BookOpen className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-lg font-bold tracking-tight text-slate-900">
              산업경영 연구 아카이브
            </h1>
            <p className="text-xs text-slate-500">
              Research Archive &amp; Content Idea Studio
            </p>
          </div>
        </div>

        <nav className="flex items-center gap-2 rounded-xl bg-slate-100 p-1">
          {navItems.map(({ id, label, icon: Icon }) => {
            const isActive = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => onChangeTab(id)}
                className={`flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-sm font-medium transition ${
                  isActive
                    ? 'bg-white text-indigo-700 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Icon className="h-4 w-4" />
                <span>{label}</span>
              </button>
            );
          })}
        </nav>

        <button
          type="button"
          onClick={onToggleAdmin}
          title="추후 Firebase Auth 로그인 상태와 연결되는 관리자 UI 토글"
          className={`flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition ${
            isAdmin
              ? 'border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
              : 'border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100'
          }`}
        >
          {isAdmin ? (
            <ShieldCheck className="h-4 w-4 text-emerald-600" />
          ) : (
            <ShieldOff className="h-4 w-4 text-slate-400" />
          )}
          <span>{isAdmin ? '관리자 모드 ON' : '열람 모드 (관리자 OFF)'}</span>
        </button>
      </div>
    </header>
  );
}
