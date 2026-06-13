export type LessonStatus = 'not_started' | 'viewed' | 'quiz_passed' | 'completed';

export type ObjectiveQuestion = {
  type: 'single' | 'judge';
  question: string;
  options: string[];
  answer: number;
  explanation: string;
};

export type CodeQuestion = {
  instruction: string;
  starterCode: string;
  referenceCode: string;
  // 对执行结果的简单断言：检查 stdout 是否包含 / DataFrame 行列数 / 某列某些值
  checks: {
    stdoutContains?: string[];
    minDataFrameRows?: number;
    requiredColumns?: string[];
  };
  score: number;
};

export type Lesson = {
  id: string;
  title: string;
  intro: string;
  highlights?: string[];
  exampleCode: string;
  practiceCode: string;
  answerCode: string;
  objectives: ObjectiveQuestion[];
  codeQuestions: CodeQuestion[];
};

export type Project = {
  id: string;
  index: number;
  title: string;
  summary: string;
  lessons: Lesson[];
};

export type LessonProgress = {
  status: LessonStatus;
  viewedAt: number;
  quizScore: number;
  quizTotal: number;
  quizPassedAt: number;
  checkInAt: number;
  lastAttemptAt: number;
  wrongAnswers: number[]; // objective 错题索引
  codeWrongAnswers: number[];
  savedCode: string;
};

export type GlobalProgress = {
  lessons: Record<string, LessonProgress>;
  theme: 'light' | 'dark';
  lastFinalExamScore?: number;
  lastFinalExamAt?: number;
};

const STORAGE_KEY = 'pandas_learning_hub_v1';

function defaultProgress(): GlobalProgress {
  return { lessons: {}, theme: 'light' };
}

export function loadProgress(): GlobalProgress {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultProgress();
    const parsed = JSON.parse(raw);
    return { ...defaultProgress(), ...parsed };
  } catch {
    return defaultProgress();
  }
}

export function saveProgress(p: GlobalProgress): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(p));
  } catch {
    // ignore quota
  }
}

export function getLessonProgress(lessonId: string, p?: GlobalProgress): LessonProgress {
  const store = p || loadProgress();
  if (!store.lessons[lessonId]) {
    store.lessons[lessonId] = {
      status: 'not_started',
      viewedAt: 0,
      quizScore: 0,
      quizTotal: 0,
      quizPassedAt: 0,
      checkInAt: 0,
      lastAttemptAt: 0,
      wrongAnswers: [],
      codeWrongAnswers: [],
      savedCode: '',
    };
  }
  return store.lessons[lessonId];
}

export function markViewed(lessonId: string): void {
  const p = loadProgress();
  const lp = getLessonProgress(lessonId, p);
  if (lp.status === 'not_started') lp.status = 'viewed';
  lp.viewedAt = Date.now();
  saveProgress(p);
}

export function saveLessonCode(lessonId: string, code: string): void {
  const p = loadProgress();
  const lp = getLessonProgress(lessonId, p);
  lp.savedCode = code;
  saveProgress(p);
}

export function recordQuizResult(
  lessonId: string,
  score: number,
  total: number,
  wrongIdx: number[],
  codeWrongIdx: number[],
): void {
  const p = loadProgress();
  const lp = getLessonProgress(lessonId, p);
  lp.quizScore = Math.max(lp.quizScore, score);
  lp.quizTotal = total;
  lp.lastAttemptAt = Date.now();
  lp.wrongAnswers = wrongIdx;
  lp.codeWrongAnswers = codeWrongIdx;
  if (score / total >= 0.6) {
    if (lp.status === 'not_started' || lp.status === 'viewed') lp.status = 'quiz_passed';
    lp.quizPassedAt = lp.quizPassedAt || Date.now();
  }
  saveProgress(p);
}

export function checkIn(lessonId: string): boolean {
  const p = loadProgress();
  const lp = getLessonProgress(lessonId, p);
  if (lp.status !== 'quiz_passed' && lp.status !== 'completed') return false;
  if (lp.quizScore / lp.quizTotal < 0.6) return false;
  lp.status = 'completed';
  lp.checkInAt = Date.now();
  saveProgress(p);
  return true;
}

export function isCheckedIn(lessonId: string): boolean {
  const lp = getLessonProgress(lessonId);
  return lp.status === 'completed';
}

export function setTheme(theme: 'light' | 'dark'): void {
  const p = loadProgress();
  p.theme = theme;
  saveProgress(p);
}

export function exportBackup(): string {
  return JSON.stringify(loadProgress(), null, 2);
}

export function importBackup(text: string): boolean {
  try {
    const parsed = JSON.parse(text);
    if (!parsed || typeof parsed !== 'object') return false;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(parsed));
    return true;
  } catch {
    return false;
  }
}

export function resetAll(): void {
  localStorage.removeItem(STORAGE_KEY);
}

// IndexedDB 存储代码草稿（大字符串）
const DB_NAME = 'pandas_learning_hub_drafts';
const DB_VERSION = 1;
const STORE_NAME = 'drafts';

function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export async function saveDraft(key: string, value: string): Promise<void> {
  try {
    const db = await openDB();
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).put(value, key);
  } catch {
    localStorage.setItem('draft_' + key, value);
  }
}

export async function getDraft(key: string): Promise<string> {
  try {
    const db = await openDB();
    return await new Promise<string>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const req = tx.objectStore(STORE_NAME).get(key);
      req.onsuccess = () => resolve(req.result || '');
      req.onerror = () => reject(req.error);
    });
  } catch {
    return localStorage.getItem('draft_' + key) || '';
  }
}
