import { logger } from '@/lib/logger';
import { holdActive, isDownloading, type VodBatchResult } from '@/lib/vodDownload/controller';
import { removeFile } from '@/lib/vodDownload/download';
import { createFreeFile } from '@/lib/vodDownload/freeFile';

import { fetchMaterial } from './fetchMaterial';
import type { Material } from './findMaterials';
import { toMaterialFileName } from './materialFileName';

/** 고른 폴더에 자료 하나를 저장한다 */
export async function saveMaterial(
  material: Material,
  dir: FileSystemDirectoryHandle,
  signal: AbortSignal
): Promise<void> {
  // 파일을 만들기 전에 응답부터 받아, 실패해도 폴더에 아무것도 남지 않게 한다
  const response = await fetchMaterial(material.url, signal);
  if (!response.body) throw new Error('빈 응답');
  signal.throwIfAborted();
  const handle = await createFreeFile(dir, toMaterialFileName(response, material.title));
  try {
    // 파일이 클 수 있어 메모리에 모으지 않는다. 중단·오류면 pipeTo 가 쓰기를 버린다
    await response.body.pipeTo(await handle.createWritable(), { signal });
  } catch (error) {
    await removeFile(handle);
    throw error;
  }
}

/**
 * 폴더를 한 번 고르게 한 뒤 자료를 차례로 받는다. 반드시 클릭 핸들러 안에서 불러야 한다(사용자 제스처).
 * 영상 다운로드와 같은 잠금을 쓴다. 하나가 실패해도 나머지는 계속 받고, 취소하면 전부 멈춘다.
 */
export async function runMaterialDownloads(
  materials: Material[],
  onProgress: (index: number) => void
): Promise<VodBatchResult> {
  if (isDownloading()) return 'busy';
  if (!window.showDirectoryPicker) return 'unsupported';

  let dir: FileSystemDirectoryHandle;
  try {
    dir = await window.showDirectoryPicker({ mode: 'readwrite', startIn: 'downloads' });
  } catch {
    return 'dismissed';
  }
  if (isDownloading()) return 'busy';

  return holdActive(async (signal) => {
    let done = 0;
    let failed = 0;
    for (const [index, material] of materials.entries()) {
      if (signal.aborted) return 'cancelled';
      onProgress(index + 1);
      try {
        await saveMaterial(material, dir, signal);
        done++;
      } catch (error) {
        if (signal.aborted) return 'cancelled';
        logger.general.warn('자료 다운로드 실패:', error);
        failed++;
      }
    }
    return { done, failed };
  });
}
