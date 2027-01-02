import { describeError } from './describeError';
import { createMasker, scrubSecrets, type StoredData } from './logMask';
import { buildSnapshot } from './logSnapshot';
import { buildSummary, summaryKeys } from './logSummary';
import { formatRefreshRecord, type RefreshRecord } from './refreshReport';
import { createZip, type ZipFile } from './zip';

const OLD_STORAGE_KEY = 'dotbugi_logs';
const STORAGE_PREFIX = 'dotbugi_logs_';
const MAX_LOGS_PER_CATEGORY = 200;

type LogLevel = 'info' | 'warn' | 'error';
export type LogCategory = 'player' | 'course' | 'calendar' | 'storage' | 'general' | 'refresh';

const LOG_CATEGORIES: LogCategory[] = ['player', 'course', 'calendar', 'storage', 'general', 'refresh'];
/** 새로고침 기록은 하나가 커서 적게 남긴다 */
const MAX_REFRESH_LOGS = 30;

export interface LogEntry {
  timestamp: string;
  level: LogLevel;
  message: string;
  /** 새로고침 기록. 내려받을 때 글로 바꾼다 */
  data?: unknown;
}

function formatEntry(level: LogLevel, args: unknown[]): LogEntry {
  const message = args
    .map((a) => {
      if (a instanceof Error) return describeError(a);
      if (typeof a === 'object') {
        try {
          return JSON.stringify(a);
        } catch {
          return String(a);
        }
      }
      return String(a);
    })
    .join(' ');

  return {
    timestamp: new Date().toISOString(),
    level,
    message: scrubSecrets(message),
  };
}

// 읽고 다시 쓰는 사이에 다른 로그가 끼어들면 사라지므로 차례로 쓴다
let queue: Promise<void> = Promise.resolve();

function persist(category: LogCategory, entry: LogEntry): Promise<void> {
  queue = queue.then(() => append(category, entry));
  return queue;
}

async function append(category: LogCategory, entry: LogEntry) {
  try {
    const key = STORAGE_PREFIX + category;
    const result = await chrome.storage.local.get<Record<string, LogEntry[] | undefined>>(key);
    const logs: LogEntry[] = result[key] ?? [];
    logs.push(entry);
    const max = category === 'refresh' ? MAX_REFRESH_LOGS : MAX_LOGS_PER_CATEGORY;
    if (logs.length > max) logs.splice(0, logs.length - max);
    await chrome.storage.local.set({ [key]: logs });
  } catch {
    // storage 접근 불가 시 무시 (e.g. 테스트 환경)
  }
}

function log(category: LogCategory, level: LogLevel, ...args: unknown[]) {
  const entry = formatEntry(level, args);
  persist(category, entry);
}

interface CategoryLogger {
  info: (...args: unknown[]) => void;
  warn: (...args: unknown[]) => void;
  error: (...args: unknown[]) => void;
}

function createCategoryLogger(category: LogCategory): CategoryLogger {
  return {
    info: (...args: unknown[]) => log(category, 'info', ...args),
    warn: (...args: unknown[]) => log(category, 'warn', ...args),
    error: (...args: unknown[]) => log(category, 'error', ...args),
  };
}

export const logger: CategoryLogger & Record<LogCategory, CategoryLogger> = {
  // 기본 (general) — 기존 호출과 호환
  ...createCategoryLogger('general'),
  // 카테고리별
  player: createCategoryLogger('player'),
  course: createCategoryLogger('course'),
  calendar: createCategoryLogger('calendar'),
  storage: createCategoryLogger('storage'),
  general: createCategoryLogger('general'),
  refresh: createCategoryLogger('refresh'),
};

export const logRefresh = (record: RefreshRecord) =>
  persist('refresh', { timestamp: new Date().toISOString(), level: 'info', message: '', data: record });

// 기존 단일 키 → 카테고리별 마이그레이션 (1회성). 옮기는 동안 쓰는 로그를 덮지 않게 같은 줄에 세운다
queue = queue.then(async () => {
  try {
    const result = await chrome.storage.local.get<Record<string, LogEntry[] | undefined>>(OLD_STORAGE_KEY);
    const oldLogs: LogEntry[] | undefined = result[OLD_STORAGE_KEY];
    if (!oldLogs || oldLogs.length === 0) return;
    const key = STORAGE_PREFIX + 'general';
    await chrome.storage.local.set({ [key]: oldLogs.slice(-MAX_LOGS_PER_CATEGORY) });
    await chrome.storage.local.remove(OLD_STORAGE_KEY);
  } catch {
    // 무시
  }
});

export async function getLogs(): Promise<Record<LogCategory, LogEntry[]>> {
  try {
    const keys = LOG_CATEGORIES.map((c) => STORAGE_PREFIX + c);
    const result = await chrome.storage.local.get<Record<string, LogEntry[] | undefined>>(keys);
    const logs = {} as Record<LogCategory, LogEntry[]>;
    for (const category of LOG_CATEGORIES) {
      logs[category] = result[STORAGE_PREFIX + category] ?? [];
    }
    return logs;
  } catch {
    const empty = {} as Record<LogCategory, LogEntry[]>;
    for (const category of LOG_CATEGORIES) empty[category] = [];
    return empty;
  }
}

export async function clearLogs(): Promise<void> {
  const keys = LOG_CATEGORIES.map((c) => STORAGE_PREFIX + c);
  await chrome.storage.local.remove(keys);
}

/** 가리기·스냅샷·요약에 읽는 키. 토큰이 든 키는 읽지 않는다 */
const STORAGE_DUMP_KEYS = [
  'vod',
  'assign',
  'quiz',
  'announcements',
  'trackedCourseIds',
  'communityIds',
  'knownCourseIds',
  'courses',
  'language',
  'hiddenTaskUrls',
];

export async function downloadLogs(): Promise<void> {
  let stored: StoredData;
  try {
    stored = await chrome.storage.local.get([...STORAGE_DUMP_KEYS, ...summaryKeys()]);
  } catch {
    // 저장소를 못 읽으면 로그도 없어 담을 것이 없다
    return;
  }
  const allLogs = await getLogs();
  const masker = createMasker(stored);

  const encoder = new TextEncoder();
  const files: ZipFile[] = [];
  const addFile = (name: string, text: string) => files.push({ name, data: encoder.encode(text) });

  addFile('summary.txt', buildSummary(stored, allLogs, masker));
  for (const category of LOG_CATEGORIES) {
    const logs = allLogs[category];
    if (logs.length === 0) continue;
    const text = logs
      .map((l) => {
        const body = l.data ? formatRefreshRecord(l.data as RefreshRecord, masker) : masker.text(l.message);
        return `[${l.timestamp}] [${l.level.toUpperCase()}] ${body}`;
      })
      .join('\n');
    addFile(`${category}.txt`, text);
  }
  addFile('storage-snapshot.json', buildSnapshot(stored, masker));

  const blob = createZip(files);
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `dotbugi-logs-${new Date().toISOString().slice(0, 10)}.zip`;
  a.click();
  URL.revokeObjectURL(url);
}
