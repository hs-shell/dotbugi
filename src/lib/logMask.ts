import { LMS_ORIGIN } from '@/lib/lmsUrl';

/** 로그·스냅샷을 가릴 때 읽는 저장값. 값의 모양은 믿지 않는다 */
export type StoredData = Record<string, unknown>;

export interface StoredItem {
  courseId: string;
  courseTitle?: string;
  prof?: string;
  title?: string;
  url?: string;
  dueDate?: string | null;
  [field: string]: unknown;
}

export type ItemKind = 'vod' | 'assign' | 'quiz' | 'announcements';

export interface Masker {
  course: (courseId: string) => string;
  item: (kind: ItemKind, item: StoredItem) => string;
  url: (url: string) => string;
  text: (text: string) => string;
}

const ITEM_LABELS: Record<ItemKind, string> = { vod: '영상', assign: '과제', quiz: '퀴즈', announcements: '공지' };

/** 짧은 제목을 바꾸면 로그의 낱말까지 깨진다. 교수 이름은 대부분 3자라 2자부터 */
const MIN_TITLE_LENGTH = 4;
const MIN_PROF_LENGTH = 2;

// 코드와 파서가 남기는 고정 문구. 같은 글자의 제목이 있어도 문구 안에서는 바꾸지 않는다
const FIXED_WORDING = [
  '강의 데이터 새로고침 실패',
  '강의 추가 데이터 fetch 실패',
  '강의 데이터 로드 오류',
  '모든 강의 데이터 요청 실패',
  '출석부 테이블 헤더 파싱 실패',
  '출석부 조회 실패',
  'VOD 목록 조회 실패',
  '과제 조회 실패',
  '퀴즈 조회 실패',
  '퀴즈 제출 여부 조회 실패',
  '리다이렉트는 따라가지 않음',
  '로그인 화면',
  'LMS 출처가 아닌',
  'JSON 파싱 에러',
  'OAuth 토큰 획득 실패',
  'OAuth 메시지 전송 실패',
  '토큰 제거 메시지 전송 실패',
  '캘린더 이벤트 추가 오류',
  '캘린더 이벤트 가져오기 실패',
  '캘린더 이벤트 삭제 오류',
  '이벤트 추가 실패',
  '이벤트 삭제 실패',
  '삭제할 일정 확인 실패',
  '툴바 개수 갱신 실패',
  '사이드 패널 열기 실패',
  'VOD 다운로드 실패',
  'removeCachedAuthToken failed',
  'Failed to fetch',
  'Playback failed',
  'Exit fullscreen failed',
  'Fullscreen refused',
  'handleLoad meta',
  'Skipping completed video',
  'Video element not found after meta fetch',
  'Video ended naturally',
  'Meta fetch failed, falling back to normal playback',
  'Resuming paused video in background tab',
  'Resuming from',
  'Fallback: advancing to next video',
];

/** 어디에 남아서도 안 되는 값. 로그를 쓸 때와 내려받을 때 모두 지운다 */
export function scrubSecrets(text: string): string {
  return text
    .replace(/[\w.+-]+@[\w-]+(\.[\w-]+)+/g, '[이메일]')
    .replace(/ya29\.[\w.-]+/g, '[토큰]')
    .replace(/\bBearer\s+[\w.~+/=-]+/gi, 'Bearer [토큰]')
    .replace(/((?:\w*token|sesskey|MoodleSession\w*)["']?\s*[=:]\s*["']?)(?!\[)[^&\s"'<>,;)}]+/gi, '$1[토큰]');
}

/** 0 → A, 25 → Z, 26 → AA */
function letters(index: number): string {
  const head = index < 26 ? '' : letters(Math.floor(index / 26) - 1);
  return head + String.fromCharCode(65 + (index % 26));
}

const list = <T>(value: unknown): T[] => (Array.isArray(value) ? (value as T[]) : []);

/** courses 는 JSON 문자열로 저장한다 */
export function storedCourses(data: StoredData): StoredItem[] {
  if (typeof data.courses !== 'string') return list(data.courses);
  try {
    return list(JSON.parse(data.courses));
  } catch {
    return [];
  }
}

export const storedItems = (data: StoredData, kind: ItemKind): StoredItem[] => list(data[kind]);

export const storedIds = (data: StoredData, key: string): string[] => list<unknown>(data[key]).map(String);

const itemKey = (kind: ItemKind, item: StoredItem) =>
  `${kind}:${item.url || `${item.courseId}-${item.title}-${item.dueDate}`}`;

const escapeRegExp = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// 절대 주소, .php 상대 주소, LMS 경로를 한 번에 찾는다 (바꾼 결과를 다시 읽지 않게)
const URL_PATTERN =
  /\b[a-z][a-z0-9+.-]*:\/\/[^\s"'<>\\]+|(?<![\w./-])(?:\.{0,2}\/)?[\w./-]*\.php(?:[/?#][^\s"'<>\\]*)?|(?<![\w./-])\/(?:mod|course|report)\/[^\s"'<>\\]*/gi;

export function createMasker(data: StoredData): Masker {
  const courses = new Map<string, string>();
  const profs = new Map<string, string>();
  const items = new Map<string, string>();
  const modules = new Map<string, string>();
  const names = new Map<string, string>();
  const unknown = new Map<string, Map<string, number>>();

  const addName = (name: unknown, alias: string, minLength: number) => {
    if (typeof name !== 'string') return;
    const clean = scrubSecrets(name.trim());
    if (clean.length < minLength) return;
    // 객체를 JSON 으로 남긴 로그에는 따옴표 등이 이스케이프되어 있다
    for (const form of [clean, JSON.stringify(clean).slice(1, -1)]) if (!names.has(form)) names.set(form, alias);
  };

  const addCourse = (courseId: unknown) => {
    const id = String(courseId ?? '');
    if (id && !courses.has(id)) courses.set(id, `과목${letters(courses.size)}`);
    return courses.get(id);
  };

  const addOwner = ({ courseId, courseTitle, prof }: StoredItem) => {
    const alias = addCourse(courseId);
    if (alias) addName(courseTitle, alias, MIN_TITLE_LENGTH);
    if (typeof prof !== 'string' || !prof.trim()) return;
    if (!profs.has(prof)) profs.set(prof, `교수${letters(profs.size)}`);
    addName(prof, profs.get(prof)!, MIN_PROF_LENGTH);
  };

  storedCourses(data).forEach(addOwner);
  const counts: Record<ItemKind, number> = { vod: 0, assign: 0, quiz: 0, announcements: 0 };
  for (const kind of Object.keys(ITEM_LABELS) as ItemKind[]) {
    for (const item of storedItems(data, kind)) {
      addOwner(item);
      const key = itemKey(kind, item);
      if (!items.has(key)) items.set(key, `${ITEM_LABELS[kind]}${++counts[kind]}`);
      const alias = items.get(key)!;
      addName(item.title, alias, MIN_TITLE_LENGTH);
      const moduleId = item.url?.match(/\/mod\/\w+\/(?:view|viewer)\.php\?(?:.*&)?id=(\d+)/)?.[1];
      if (moduleId) modules.set(moduleId, alias);
    }
  }
  for (const key of ['trackedCourseIds', 'knownCourseIds', 'communityIds']) storedIds(data, key).forEach(addCourse);

  /** 저장값에 없는 id 도 같은 id 는 같은 번호 */
  const unknownId = (space: string, id: string) => {
    const seen = unknown.get(space) ?? new Map<string, number>();
    unknown.set(space, seen);
    if (!seen.has(id)) seen.set(id, seen.size + 1);
    return `#${seen.get(id)}`;
  };

  // 강좌 id 와 활동(module) id 는 번호가 겹칠 수 있어 주소의 경로로 구분한다
  const idAlias = (path: string, id: string) => {
    if (!/^\d+$/.test(id)) return '*';
    if (/^\/mod\/\w+\/(view|viewer)\.php$/.test(path)) return modules.get(id) ?? unknownId('module', id);
    if (/^\/(course\/view\.php|mod\/\w+\/index\.php|report\/)/.test(path)) {
      return courses.get(id) ?? unknownId('course', id);
    }
    return unknownId('other', id);
  };

  const url = (raw: string) => {
    let parsed: URL;
    try {
      parsed = new URL(raw, LMS_ORIGIN);
    } catch {
      return '(URL)';
    }
    if (parsed.origin !== LMS_ORIGIN) return parsed.origin === 'null' ? '(URL)' : parsed.origin;
    // .php 뒤의 경로와 영문이 아닌 경로에는 파일 이름이 들어갈 수 있다
    const trimmed = parsed.pathname.replace(/\.php\/.+/, '.php/*');
    const path = /^[\w./*-]*$/.test(trimmed) ? trimmed : '/*';
    const query = [...parsed.searchParams].map(([name, value]) => {
      if (name === 'id') return `id=${idAlias(path, value)}`;
      return `${/^\w{1,20}$/.test(name) ? name : '*'}=*`;
    });
    return query.length ? `${path}?${query.join('&')}` : path;
  };

  // 긴 이름부터 맞춰야 짧은 이름이 긴 이름의 일부만 바꾸지 않는다
  for (const phrase of FIXED_WORDING) names.set(phrase, phrase);
  const namePattern = new RegExp(
    [...names.keys()]
      .sort((a, b) => b.length - a.length)
      .map(escapeRegExp)
      .join('|'),
    'g'
  );

  const course = (courseId: string) => courses.get(courseId) ?? `과목${unknownId('course', courseId)}`;

  return {
    course,
    item: (kind, item) => items.get(itemKey(kind, item)) ?? `${ITEM_LABELS[kind]}#?`,
    url,
    text: (text) =>
      scrubSecrets(text)
        .replace(URL_PATTERN, (match) => {
          const tail = match.match(/[.,:;)\]}]+$/)?.[0] ?? '';
          return url(match.slice(0, match.length - tail.length)) + tail;
        })
        .replace(/course:(\d+)/g, (_, id: string) => course(id))
        .replace(namePattern, (name) => names.get(name)!)
        // 학번 등
        .replace(/(?<!\d|\d\.)\d{7,10}(?!\d)/g, '[번호]'),
  };
}
