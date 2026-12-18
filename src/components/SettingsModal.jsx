import { useEffect, useState } from 'react';
import { Database, KeyRound, Sparkles, Trash2, X } from 'lucide-react';
import { ADMIN_EMAIL } from '../firebase.js';

/**
 * AI(Gemini) 키 및 DB 연동 상태 설정 모달
 * - Gemini API 키는 브라우저 localStorage에만 안전하게 저장됩니다.
 * - 키가 없어도 내장 스마트 분석 엔진으로 모든 AI 기능이 즉시 동작합니다.
 */
export default function SettingsModal({
  isOpen,
  onClose,
  geminiKey,
  onSaveGeminiKey,
  isFirebaseConfigured,
  isAdmin,
  onSeedFirestore,
}) {
  const [keyInput, setKeyInput] = useState(geminiKey);

  useEffect(() => {
    setKeyInput(geminiKey);
  }, [geminiKey, isOpen]);

  if (!isOpen) return null;

  function handleSubmit(e) {
    e.preventDefault();
    onSaveGeminiKey(keyInput);
    onClose();
  }

  function handleDeleteKey() {
    setKeyInput('');
    onSaveGeminiKey('');
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs">
      <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <h3 className="flex items-center gap-2 text-base font-bold text-slate-900">
            <Sparkles className="h-4 w-4 text-indigo-600" />
            AI &amp; 데이터베이스 설정
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-5">
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-xs text-slate-600">
            <div className="flex items-center gap-1.5 font-bold text-slate-800">
              <Database className="h-4 w-4 text-indigo-600" />
              <span>현재 DB 연동 상태:</span>
              <span
                className={
                  isFirebaseConfigured ? 'text-emerald-700' : 'text-indigo-700'
                }
              >
                {isFirebaseConfigured
                  ? 'Firebase Firestore + 로컬 DB 동기화'
                  : '로컬 브라우저 DB (Firestore 준비됨)'}
              </span>
            </div>
            <p className="mt-1 leading-relaxed">
              관리자 이메일: <code>{ADMIN_EMAIL}</code>
              {!isFirebaseConfigured &&
                ' · src/firebase.js에 firebaseConfig를 넣으면 여러 연구자가 실시간으로 공유할 수 있습니다.'}
            </p>
          </div>

          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label className="flex items-center gap-1.5 text-xs font-bold text-slate-700">
                <KeyRound className="h-3.5 w-3.5 text-violet-600" />
                Gemini API 키 (텍스트 분석 · gemini-3.1-flash-image 이미지 생성 공용)
              </label>
              <a
                href="https://aistudio.google.com/apikey"
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs font-semibold text-indigo-600 hover:underline"
              >
                키 발급받기 ↗
              </a>
            </div>
            <input
              type="password"
              value={keyInput}
              onChange={(e) => setKeyInput(e.target.value)}
              placeholder="AIza... (입력 시 Gemini 분석 및 이미지 생성 활성화)"
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
            />
            <p className="mt-1.5 text-xs text-slate-500">
              입력한 API 키는 서버나 GitHub에 올라가지 않고 현재 브라우저(`localStorage`)에만 안전하게 저장됩니다.
            </p>
          </div>

          {isFirebaseConfigured && isAdmin && (
            <div className="flex items-center justify-between rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs">
              <span className="font-medium text-amber-900">
                초기 샘플 데이터를 Firestore에 한 번에 올릴 수 있습니다.
              </span>
              <button
                type="button"
                onClick={onSeedFirestore}
                className="rounded-lg bg-amber-600 px-3 py-1.5 font-semibold text-white hover:bg-amber-700"
              >
                샘플 데이터 채우기
              </button>
            </div>
          )}

          <div className="flex items-center justify-between gap-2 pt-2">
            {geminiKey ? (
              <button
                type="button"
                onClick={handleDeleteKey}
                className="inline-flex items-center gap-1 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-100"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>저장된 키 삭제</span>
              </button>
            ) : (
              <span />
            )}
            <div className="flex gap-2">
              <button
                type="button"
                onClick={onClose}
                className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50"
              >
                닫기
              </button>
              <button
                type="submit"
                className="rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
              >
                설정 저장
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
