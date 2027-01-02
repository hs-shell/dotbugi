import { logger } from '@/lib/logger';
import { downloadVod, removeFile } from './download';
import { toCmid } from './extractM3u8';
import { createFreeFile } from './freeFile';
import { EncryptedHlsError } from './playlist';

const MP4_TYPES: FilePickerAcceptType[] = [{ description: 'MP4', accept: { 'video/mp4': ['.mp4'] } }];

/** i18n 키 `vodDownload.<결과>` 와 이름을 맞춘다 (dismissed 는 저장 대화상자를 닫은 경우라 알리지 않음) */
export type VodDownloadResult = 'done' | 'cancelled' | 'failed' | 'encrypted' | 'unsupported' | 'busy' | 'dismissed';

/** 여러 개 받기의 결과. 하나라도 받기 시작했으면 성공·실패 개수를 돌려준다 */
export type VodBatchResult =
  Extract<VodDownloadResult, 'cancelled' | 'busy' | 'unsupported' | 'dismissed'> | { done: number; failed: number };

export interface ActiveVodDownload {
  vodUrl: string;
  percent: number;
  /** 여러 개를 받는 중일 때 몇 번째인지 (1부터) */
  batch?: { index: number; total: number };
}

// 대시보드와 강의 페이지 버튼이 같은 content script 모듈을 공유하므로 페이지 전체에서 한 번에 하나만 받는다
let active: AbortController | null = null;
let snapshot: ActiveVodDownload | null = null;
// 받기를 마친 VOD(cmid) — 모듈 메모리라 페이지를 새로 고치면 사라진다
let savedCmids: ReadonlySet<string> = new Set();
const listeners = new Set<() => void>();

const notify = () => listeners.forEach((listener) => listener());

function setSnapshot(next: ActiveVodDownload | null) {
  snapshot = next;
  notify();
}

/** 어느 버튼에서 시작했든 진행 상태를 보여 주도록 구독한다 (useSyncExternalStore 형식) */
export function subscribeVodDownload(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function getActiveVodDownload(): ActiveVodDownload | null {
  return snapshot;
}

/** 받기를 마친 VOD 의 cmid 목록 (바뀔 때마다 새 Set 이라 useSyncExternalStore 스냅샷으로 쓸 수 있다) */
export function getSavedCmids(): ReadonlySet<string> {
  return savedCmids;
}

function markSaved(vodUrl: string) {
  const cmid = toCmid(vodUrl);
  if (!cmid) return;
  savedCmids = new Set(savedCmids).add(cmid);
  notify();
}

// 같은 탭에서 다른 페이지로 가면 다운로드가 조용히 끊기므로 브라우저 확인 창으로 한 번 막는다
function warnBeforeUnload(event: BeforeUnloadEvent) {
  event.preventDefault();
  event.returnValue = '';
}

type SaveResult = Extract<VodDownloadResult, 'done' | 'cancelled' | 'failed' | 'encrypted'>;

/** 영상이든 자료든 받는 중인지 */
export function isDownloading(): boolean {
  return active !== null;
}

// 여러 개를 받을 때도 처음부터 끝까지 하나의 진행 중 상태로 둔다 — 그 사이 다른 버튼은 busy
export async function holdActive<T>(task: (signal: AbortSignal) => Promise<T>): Promise<T> {
  const controller = new AbortController();
  active = controller;
  window.addEventListener('beforeunload', warnBeforeUnload);
  try {
    return await task(controller.signal);
  } finally {
    active = null;
    setSnapshot(null);
    window.removeEventListener('beforeunload', warnBeforeUnload);
  }
}

function logFailure(error: unknown) {
  // 오류 메시지에는 URL 을 넣지 않으므로 그대로 남겨도 토큰이 새지 않는다
  logger.general.warn('VOD 다운로드 실패:', error);
}

async function saveVod(
  vodUrl: string,
  handle: FileSystemFileHandle,
  signal: AbortSignal,
  report: (ratio: number) => void
): Promise<SaveResult> {
  try {
    report(0);
    await downloadVod(vodUrl, handle, signal, report);
    markSaved(vodUrl);
    return 'done';
  } catch (error) {
    if (signal.aborted) return 'cancelled';
    logFailure(error);
    return error instanceof EncryptedHlsError ? 'encrypted' : 'failed';
  }
}

/**
 * 저장 위치를 고르게 한 뒤 VOD 를 받는다. 반드시 클릭 핸들러 안에서 불러야 한다(사용자 제스처).
 * onProgress(0) 이 실제 다운로드 시작 신호다.
 */
export async function runVodDownload(
  vodUrl: string,
  fileName: string,
  onProgress: (ratio: number) => void
): Promise<VodDownloadResult> {
  if (active) return 'busy';
  if (!window.showSaveFilePicker) return 'unsupported';

  let handle: FileSystemFileHandle;
  try {
    handle = await window.showSaveFilePicker({
      suggestedName: fileName,
      types: MP4_TYPES,
    });
  } catch {
    return 'dismissed';
  }
  // 대화상자가 열린 사이 다른 버튼에서 시작했을 수 있다 — 대화상자가 만든 빈 파일은 지운다
  if (active) {
    await removeFile(handle);
    return 'busy';
  }

  return holdActive((signal) =>
    saveVod(vodUrl, handle, signal, (ratio) => {
      setSnapshot({ vodUrl, percent: Math.floor(ratio * 100) });
      onProgress(ratio);
    })
  );
}

export interface VodFile {
  vodUrl: string;
  fileName: string;
}

/** 고른 폴더에 VOD 하나를 저장한다. holdActive 안에서 부른다 */
export async function saveVodToFolder(
  dir: FileSystemDirectoryHandle,
  { vodUrl, fileName }: VodFile,
  signal: AbortSignal,
  batch: ActiveVodDownload['batch']
): Promise<SaveResult> {
  const report = (ratio: number) => setSnapshot({ vodUrl, percent: Math.floor(ratio * 100), batch });
  report(0);
  let handle: FileSystemFileHandle;
  try {
    handle = await createFreeFile(dir, fileName);
  } catch (error) {
    logFailure(error);
    return 'failed';
  }
  return saveVod(vodUrl, handle, signal, report);
}

/**
 * 폴더를 한 번 고르게 한 뒤 VOD 를 차례로 받는다. 반드시 클릭 핸들러 안에서 불러야 한다(사용자 제스처).
 * 하나가 실패해도 나머지는 계속 받고, 취소하면 전부 멈춘다.
 */
export async function runVodDownloads(files: VodFile[]): Promise<VodBatchResult> {
  if (active) return 'busy';
  if (!window.showDirectoryPicker) return 'unsupported';

  let dir: FileSystemDirectoryHandle;
  try {
    dir = await window.showDirectoryPicker({ mode: 'readwrite', startIn: 'downloads' });
  } catch {
    return 'dismissed';
  }
  if (active) return 'busy';

  return holdActive(async (signal) => {
    let done = 0;
    let failed = 0;
    for (const [index, { vodUrl, fileName }] of files.entries()) {
      if (signal.aborted) return 'cancelled';
      const result = await saveVodToFolder(dir, { vodUrl, fileName }, signal, {
        index: index + 1,
        total: files.length,
      });
      if (result === 'cancelled') return 'cancelled';
      if (result === 'done') done++;
      else failed++;
    }
    return { done, failed };
  });
}

export function cancelVodDownload(): void {
  active?.abort();
}
