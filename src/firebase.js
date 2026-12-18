import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

/**
 * 관리자 구글 이메일 상수
 * - Firestore 보안 규칙과 관리자 UI 권한 분리에 사용됩니다.
 */
export const ADMIN_EMAIL = 'gwijeongp7777@gmail.com';

/**
 * Firebase 콘솔 > 프로젝트 설정 > 웹 앱에서 복사한 firebaseConfig를 붙여넣으세요.
 * (비어 있을 경우 자동으로 로컬 브라우저 DB 모드로 안전하게 동작합니다.)
 */
const firebaseConfig = {
  apiKey: '',
  authDomain: '',
  projectId: '',
  storageBucket: '',
  messagingSenderId: '',
  appId: '',
};

export const isFirebaseConfigured = Boolean(
  firebaseConfig.apiKey && firebaseConfig.projectId
);

const app = isFirebaseConfigured ? initializeApp(firebaseConfig) : null;

export const auth = app ? getAuth(app) : null;
export const db = app ? getFirestore(app) : null;
export const googleProvider = app ? new GoogleAuthProvider() : null;
