import { useState } from 'react';
import Header from './components/Header.jsx';
import ResearchArchive from './components/ResearchArchive.jsx';
import IdeaStudio from './components/IdeaStudio.jsx';
import { INITIAL_IDEAS, INITIAL_RESEARCH_ITEMS } from './data/sampleData.js';

/**
 * 루트 애플리케이션 컴포넌트
 * - 샘플 데이터 기반 로컬 상태 관리 (추후 Firebase Firestore / Auth 연결 가능)
 */
export default function App() {
  const [activeTab, setActiveTab] = useState('research');
  const [isAdmin, setIsAdmin] = useState(false);
  const [researchItems, setResearchItems] = useState(INITIAL_RESEARCH_ITEMS);
  const [ideas, setIdeas] = useState(INITIAL_IDEAS);

  function handleAddResearch(newItem) {
    const entry = {
      ...newItem,
      id: `res-${Date.now()}`,
      year: String(new Date().getFullYear()),
      source: newItem.externalUrl.includes('drive.google.com')
        ? 'Google Drive'
        : 'External Link',
    };
    setResearchItems((prev) => [entry, ...prev]);
  }

  function handleDeleteResearch(id) {
    setResearchItems((prev) => prev.filter((item) => item.id !== id));
  }

  function handleAddIdea(newIdea) {
    const today = new Date().toISOString().slice(0, 10);
    const entry = {
      ...newIdea,
      id: `idea-${Date.now()}`,
      updatedAt: today,
    };
    setIdeas((prev) => [entry, ...prev]);
  }

  function handleUpdateIdea(id, updatedFields) {
    const today = new Date().toISOString().slice(0, 10);
    setIdeas((prev) =>
      prev.map((idea) =>
        idea.id === id ? { ...idea, ...updatedFields, updatedAt: today } : idea
      )
    );
  }

  function handleDeleteIdea(id) {
    setIdeas((prev) => prev.filter((idea) => idea.id !== id));
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <Header
        activeTab={activeTab}
        onChangeTab={setActiveTab}
        isAdmin={isAdmin}
        onToggleAdmin={() => setIsAdmin((prev) => !prev)}
      />

      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        {activeTab === 'research' ? (
          <ResearchArchive
            items={researchItems}
            onAddItem={handleAddResearch}
            onDeleteItem={handleDeleteResearch}
            isAdmin={isAdmin}
          />
        ) : (
          <IdeaStudio
            ideas={ideas}
            onAddIdea={handleAddIdea}
            onUpdateIdea={handleUpdateIdea}
            onDeleteIdea={handleDeleteIdea}
          />
        )}
      </main>

      <footer className="border-t border-slate-200 bg-white py-6 text-center text-xs text-slate-400">
        산업경영 연구 아카이브 · 샘플 데이터 모드 (Firebase 연동 준비 완료)
      </footer>
    </div>
  );
}
