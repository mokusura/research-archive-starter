import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  setDoc,
} from 'firebase/firestore';
import { db, isFirebaseConfigured } from '../firebase.js';

/**
 * 통합 DB 저장소 서비스
 * - 기본적으로 브라우저 localStorage에 즉시 영구 저장됩니다.
 * - src/firebase.js에 firebaseConfig가 채워지면 Firestore 컬렉션과도 자동 동기화됩니다.
 */

const STORAGE_KEYS = {
  researchers: 'ra_v2_researchers',
  research_items: 'ra_v2_research_items',
  meetings: 'ra_v2_meetings',
  content_ideas: 'ra_v2_content_ideas',
  proposal_memos: 'ra_v2_proposal_memos',
  gemini_api_key: 'gemini_api_key',
};

export function loadLocal(key, fallback) {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS[key]);
    if (!raw) return fallback;
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

export function saveLocal(key, value) {
  try {
    localStorage.setItem(STORAGE_KEYS[key], JSON.stringify(value));
  } catch {
    // 스토리지 용량 제한 등 예외 무시
  }
}

export function loadGeminiKey() {
  try {
    return localStorage.getItem(STORAGE_KEYS.gemini_api_key) || '';
  } catch {
    return '';
  }
}

export function saveGeminiKey(apiKey) {
  try {
    const trimmed = apiKey.trim();
    if (!trimmed) {
      localStorage.removeItem(STORAGE_KEYS.gemini_api_key);
    } else {
      localStorage.setItem(STORAGE_KEYS.gemini_api_key, trimmed);
    }
  } catch {
    // 무시
  }
}

export async function fetchCollectionFromFirestore(collectionName) {
  if (!isFirebaseConfigured || !db) return null;
  try {
    const snapshot = await getDocs(collection(db, collectionName));
    if (snapshot.empty) return [];
    return snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
  } catch (err) {
    console.warn(`Firestore(${collectionName}) 조회 실패:`, err);
    return null;
  }
}

export async function upsertDocToFirestore(collectionName, item) {
  if (!isFirebaseConfigured || !db || !item?.id) return;
  try {
    await setDoc(doc(db, collectionName, item.id), item, { merge: true });
  } catch (err) {
    console.warn(`Firestore(${collectionName}) 저장 실패:`, err);
  }
}

export async function deleteDocFromFirestore(collectionName, id) {
  if (!isFirebaseConfigured || !db || !id) return;
  try {
    await deleteDoc(doc(db, collectionName, id));
  } catch (err) {
    console.warn(`Firestore(${collectionName}) 삭제 실패:`, err);
  }
}
