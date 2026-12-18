import {
  BookOpen,
  CalendarClock,
  Lightbulb,
  LogIn,
  LogOut,
  Settings,
  ShieldCheck,
  ShieldOff,
} from 'lucide-react';

/**
 * 상단 내비게이션 헤더
 * - 연구 자료 / 미팅 & AI 분석 / 아이디어 & 후속연구 메모 탭 전환
 * - AI/DB 설정 및 관리자 인증(Firebase Auth 또는 로컬 관리자 모드)
 */
export default function Header({
  activeTab,
  onChangeTab,
  isAdmin,
  userEmail,
  isFirebaseConfigured,
  onGoogleLogin,
  onLogout,
  onToggleLocalAdmin,
  onOpenSettings,
  hasGeminiKey,
}) {
  const navItems = [
    { id: 'research', label: '연구 자료', icon: BookOpen },
    { id: 'meetings', label: '미팅 & AI 분석', icon: CalendarClock },
    { id: 'ideas', label: '아이디어 & 후속메모', icon: Lightbulb },
  ];

  return (
    <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:px-6">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-sm">
            <BookOpen className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-base font-bold tracking-tight text-slate-900 sm:text-lg">
              산업경영 연구 아카이브
            </h1>
            <p className="text-xs text-slate-500">
              연구자별 자료 · 미팅 AI 분석 · 후속연구 제안
            </p>
          </div>
        </div>

        <nav className="flex flex-wrap items-center gap-1 rounded-xl bg-slate-100 p-1">
          {navItems.map(({ id, label, icon: Icon }) => {
            const isActive = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => onChangeTab(id)}
                className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition sm:text-sm ${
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

        <div className="flex items-center gap-2">
          {isAdmin && (
            <button
              type="button"
              onClick={onOpenSettings}
              className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600 transition hover:bg-slate-50"
              title="관리자 전용 Gemini API 키 및 DB 연동 설정"
            >
              <Settings className="h-3.5 w-3.5" />
              <span>{hasGeminiKey ? 'API 키 설정됨' : 'Gemini API 키 설정'}</span>
            </button>
          )}

          {isFirebaseConfigured ? (
            userEmail ? (
              <button
                type="button"
                onClick={onLogout}
                className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition ${
                  isAdmin
                    ? 'border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                    : 'border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100'
                }`}
              >
                <LogOut className="h-3.5 w-3.5" />
                <span>{isAdmin ? '관리자 로그아웃' : `${userEmail.split('@')[0]} 로그아웃`}</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={onGoogleLogin}
                className="inline-flex items-center gap-1.5 rounded-full bg-slate-900 px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-indigo-600"
              >
                <LogIn className="h-3.5 w-3.5" />
                <span>Google 로그인</span>
              </button>
            )
          ) : (
            <button
              type="button"
              onClick={onToggleLocalAdmin}
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition ${
                isAdmin
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                  : 'border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100'
              }`}
            >
              {isAdmin ? (
                <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
              ) : (
                <ShieldOff className="h-3.5 w-3.5 text-slate-400" />
              )}
              <span>{isAdmin ? '관리자 모드 ON' : '열람 모드'}</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
