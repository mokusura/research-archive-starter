import { useEffect, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut } from 'firebase/auth';
import Header from './components/Header.jsx';
import ResearchArchive from './components/ResearchArchive.jsx';
import MeetingHub from './components/MeetingHub.jsx';
import IdeaStudio from './components/IdeaStudio.jsx';
import SettingsModal from './components/SettingsModal.jsx';
import ImageStudioModal from './components/ImageStudioModal.jsx';
import {
  INITIAL_IDEAS,
  INITIAL_MEETINGS,
  INITIAL_PROPOSAL_MEMOS,
  INITIAL_RESEARCHERS,
  INITIAL_RESEARCH_ITEMS,
} from './data/sampleData.js';
import {
  ADMIN_EMAIL,
  auth,
  googleProvider,
  isFirebaseConfigured,
} from './firebase.js';
import { analyzeContent, generateFollowUpMemo } from './services/aiAnalyzer.js';
import {
  deleteDocFromFirestore,
  fetchCollectionFromFirestore,
  loadGeminiKey,
  loadLocal,
  saveGeminiKey,
  saveLocal,
  upsertDocToFirestore,
} from './services/dbService.js';

/**
 * 루트 애플리케이션 컴포넌트
 * - 연구자별 자료 업로드 & 필터, 미팅 기록 & AI 분석, 아이디어 → 후속연구 제안 메모
 * - 로컬 브라우저 DB 즉시 영구 저장 + Firebase Auth/Firestore 연동 지원
 */
export default function App() {
  const [activeTab, setActiveTab] = useState('research');
  const [localAdmin, setLocalAdmin] = useState(true);
  const [userEmail, setUserEmail] = useState('');
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [geminiKey, setGeminiKey] = useState(() => loadGeminiKey());

  const [researchers, setResearchers] = useState(() =>
    loadLocal('researchers', INITIAL_RESEARCHERS)
  );
  const [researchItems, setResearchItems] = useState(() =>
    loadLocal('research_items', INITIAL_RESEARCH_ITEMS)
  );
  const [meetings, setMeetings] = useState(() =>
    loadLocal('meetings', INITIAL_MEETINGS)
  );
  const [ideas, setIdeas] = useState(() =>
    loadLocal('content_ideas', INITIAL_IDEAS)
  );
  const [memos, setMemos] = useState(() =>
    loadLocal('proposal_memos', INITIAL_PROPOSAL_MEMOS)
  );

  const [analyzingId, setAnalyzingId] = useState(null);
  const [generatingIdeaId, setGeneratingIdeaId] = useState(null);
  const [imageTarget, setImageTarget] = useState(null);

  const isAdmin = isFirebaseConfigured
    ? userEmail.toLowerCase() === ADMIN_EMAIL.toLowerCase()
    : localAdmin;

  useEffect(() => {
    if (!isFirebaseConfigured || !auth) return undefined;
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setUserEmail(user?.email || '');
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (!isFirebaseConfigured) return;
    (async () => {
      const [remoteRes, remoteMeet, remoteIdeas, remoteMemos] = await Promise.all([
        fetchCollectionFromFirestore('research_items'),
        fetchCollectionFromFirestore('meetings'),
        fetchCollectionFromFirestore('content_ideas'),
        fetchCollectionFromFirestore('proposal_memos'),
      ]);
      if (remoteRes && remoteRes.length > 0) setResearchItems(remoteRes);
      if (remoteMeet && remoteMeet.length > 0) setMeetings(remoteMeet);
      if (remoteIdeas && remoteIdeas.length > 0) setIdeas(remoteIdeas);
      if (remoteMemos && remoteMemos.length > 0) setMemos(remoteMemos);
    })();
  }, []);

  useEffect(() => saveLocal('researchers', researchers), [researchers]);
  useEffect(() => saveLocal('research_items', researchItems), [researchItems]);
  useEffect(() => saveLocal('meetings', meetings), [meetings]);
  useEffect(() => saveLocal('content_ideas', ideas), [ideas]);
  useEffect(() => saveLocal('proposal_memos', memos), [memos]);

  async function handleGoogleLogin() {
    if (!auth || !googleProvider) return;
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      alert(`Google 로그인 오류: ${err.message}`);
    }
  }

  async function handleLogout() {
    if (!auth) return;
    await signOut(auth);
  }

  function handleSaveGeminiKey(nextKey) {
    setGeminiKey(nextKey.trim());
    saveGeminiKey(nextKey);
  }

  function handleAddResearcher(name) {
    if (!researchers.includes(name)) {
      setResearchers((prev) => [...prev, name]);
    }
  }

  async function handleAddResearch(newItem) {
    const entry = {
      ...newItem,
      id: `res-${Date.now()}`,
      year: String(new Date().getFullYear()),
      source: newItem.externalUrl.includes('drive.google.com')
        ? 'Google Drive'
        : 'External Link',
      aiAnalysis: null,
    };
    setResearchItems((prev) => [entry, ...prev]);
    await upsertDocToFirestore('research_items', entry);
  }

  async function handleDeleteResearch(id) {
    setResearchItems((prev) => prev.filter((item) => item.id !== id));
    await deleteDocFromFirestore('research_items', id);
  }

  async function handleAnalyzeResearch(item) {
    setAnalyzingId(item.id);
    try {
      const analysis = await analyzeContent({
        type: 'research',
        title: item.title,
        text: item.summary,
        researcher: item.researcher || '미지정',
        tags: item.tags,
        apiKey: geminiKey,
      });
      const updated = { ...item, aiAnalysis: analysis };
      setResearchItems((prev) => prev.map((r) => (r.id === item.id ? updated : r)));
      await upsertDocToFirestore('research_items', updated);
    } finally {
      setAnalyzingId(null);
    }
  }

  async function handleAddMeeting(newMeeting) {
    const entry = {
      ...newMeeting,
      id: `meet-${Date.now()}`,
      aiAnalysis: null,
    };
    setMeetings((prev) => [entry, ...prev]);
    await upsertDocToFirestore('meetings', entry);
  }

  async function handleDeleteMeeting(id) {
    setMeetings((prev) => prev.filter((m) => m.id !== id));
    await deleteDocFromFirestore('meetings', id);
  }

  async function handleAnalyzeMeeting(meeting) {
    setAnalyzingId(meeting.id);
    try {
      const analysis = await analyzeContent({
        type: 'meeting',
        title: meeting.title,
        text: meeting.notes,
        researcher: meeting.researcher,
        tags: meeting.tags,
        apiKey: geminiKey,
      });
      const updated = { ...meeting, aiAnalysis: analysis };
      setMeetings((prev) => prev.map((m) => (m.id === meeting.id ? updated : m)));
      await upsertDocToFirestore('meetings', updated);
    } finally {
      setAnalyzingId(null);
    }
  }

  async function handleAddIdea(newIdea) {
    const today = new Date().toISOString().slice(0, 10);
    const entry = {
      ...newIdea,
      id: `idea-${Date.now()}`,
      updatedAt: today,
    };
    setIdeas((prev) => [entry, ...prev]);
    await upsertDocToFirestore('content_ideas', entry);
  }

  async function handleUpdateIdea(id, updatedFields) {
    const today = new Date().toISOString().slice(0, 10);
    let updatedItem = null;
    setIdeas((prev) =>
      prev.map((idea) => {
        if (idea.id === id) {
          updatedItem = { ...idea, ...updatedFields, updatedAt: today };
          return updatedItem;
        }
        return idea;
      })
    );
    if (updatedItem) {
      await upsertDocToFirestore('content_ideas', updatedItem);
    }
  }

  async function handleDeleteIdea(id) {
    setIdeas((prev) => prev.filter((idea) => idea.id !== id));
    await deleteDocFromFirestore('content_ideas', id);
  }

  async function handleGenerateMemoFromIdea(idea) {
    setGeneratingIdeaId(idea.id);
    try {
      const generated = await generateFollowUpMemo({ idea, apiKey: geminiKey });
      const entry = {
        id: `memo-${Date.now()}`,
        sourceIdeaId: idea.id,
        sourceIdeaTitle: idea.title,
        title: generated.title,
        researcher: generated.researcher,
        researchQuestion: generated.researchQuestion,
        methodology: generated.methodology,
        expectedOutcome: generated.expectedOutcome,
        memoBody: generated.memoBody,
        createdAt: new Date().toISOString().slice(0, 10),
      };
      setMemos((prev) => [entry, ...prev]);
      await upsertDocToFirestore('proposal_memos', entry);
    } finally {
      setGeneratingIdeaId(null);
    }
  }

  async function handleAddMemo(newMemo) {
    const entry = {
      ...newMemo,
      id: `memo-${Date.now()}`,
      createdAt: new Date().toISOString().slice(0, 10),
    };
    setMemos((prev) => [entry, ...prev]);
    await upsertDocToFirestore('proposal_memos', entry);
  }

  async function handleDeleteMemo(id) {
    setMemos((prev) => prev.filter((m) => m.id !== id));
    await deleteDocFromFirestore('proposal_memos', id);
  }

  function handleAttachImage(target, dataUrl) {
    if (target._kind === 'research') {
      setResearchItems((prev) =>
        prev.map((item) =>
          item.id === target.id ? { ...item, generatedImageUrl: dataUrl } : item
        )
      );
    } else if (target._kind === 'idea') {
      setIdeas((prev) =>
        prev.map((idea) =>
          idea.id === target.id ? { ...idea, generatedImageUrl: dataUrl } : idea
        )
      );
    }
  }

  async function handleSeedFirestore() {
    await Promise.all([
      ...INITIAL_RESEARCH_ITEMS.map((item) => upsertDocToFirestore('research_items', item)),
      ...INITIAL_MEETINGS.map((m) => upsertDocToFirestore('meetings', m)),
      ...INITIAL_IDEAS.map((idea) => upsertDocToFirestore('content_ideas', idea)),
      ...INITIAL_PROPOSAL_MEMOS.map((memo) => upsertDocToFirestore('proposal_memos', memo)),
    ]);
    alert('초기 샘플 데이터를 Firestore에 저장했습니다.');
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <Header
        activeTab={activeTab}
        onChangeTab={setActiveTab}
        isAdmin={isAdmin}
        userEmail={userEmail}
        isFirebaseConfigured={isFirebaseConfigured}
        onGoogleLogin={handleGoogleLogin}
        onLogout={handleLogout}
        onToggleLocalAdmin={() => setLocalAdmin((prev) => !prev)}
        onOpenSettings={() => setSettingsOpen(true)}
        hasGeminiKey={Boolean(geminiKey)}
      />

      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        {activeTab === 'research' && (
          <ResearchArchive
            items={researchItems}
            researchers={researchers}
            onAddResearcher={handleAddResearcher}
            onAddItem={handleAddResearch}
            onDeleteItem={handleDeleteResearch}
            onAnalyzeItem={handleAnalyzeResearch}
            onOpenImageStudio={setImageTarget}
            analyzingId={analyzingId}
            isAdmin={isAdmin}
          />
        )}

        {activeTab === 'meetings' && (
          <MeetingHub
            meetings={meetings}
            researchers={researchers}
            onAddMeeting={handleAddMeeting}
            onDeleteMeeting={handleDeleteMeeting}
            onAnalyzeMeeting={handleAnalyzeMeeting}
            analyzingId={analyzingId}
            isAdmin={isAdmin}
          />
        )}

        {activeTab === 'ideas' && (
          <IdeaStudio
            ideas={ideas}
            memos={memos}
            researchers={researchers}
            researchItems={researchItems}
            geminiKey={geminiKey}
            onOpenSettings={() => setSettingsOpen(true)}
            onAddIdea={handleAddIdea}
            onUpdateIdea={handleUpdateIdea}
            onDeleteIdea={handleDeleteIdea}
            onGenerateMemoFromIdea={handleGenerateMemoFromIdea}
            onAddMemo={handleAddMemo}
            onDeleteMemo={handleDeleteMemo}
            onOpenImageStudio={setImageTarget}
            generatingIdeaId={generatingIdeaId}
            isAdmin={isAdmin}
          />
        )}
      </main>

      <SettingsModal
        isOpen={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        geminiKey={geminiKey}
        onSaveGeminiKey={handleSaveGeminiKey}
        isFirebaseConfigured={isFirebaseConfigured}
        isAdmin={isAdmin}
        onSeedFirestore={handleSeedFirestore}
      />

      <ImageStudioModal
        target={imageTarget}
        apiKey={geminiKey}
        onClose={() => setImageTarget(null)}
        onOpenSettings={() => setSettingsOpen(true)}
        onAttachImage={handleAttachImage}
      />

      <footer className="border-t border-slate-200 bg-white py-6 text-center text-xs text-slate-400">
        산업경영 연구 아카이브 ·{' '}
        {isFirebaseConfigured ? 'Firebase Firestore 연동됨' : '로컬 DB 자동 저장 모드'} ·{' '}
        {geminiKey ? 'Gemini AI 활성' : '내장 AI 분석 엔진 활성'}
      </footer>
    </div>
  );
}
