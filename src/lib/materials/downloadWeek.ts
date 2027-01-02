import { logger } from '@/lib/logger';
import {
  holdActive,
  isDownloading,
  saveVodToFolder,
  type VodBatchResult,
  type VodFile,
} from '@/lib/vodDownload/controller';

import { saveMaterial } from './downloadMaterials';
import type { Material } from './findMaterials';

/**
 * 폴더를 한 번 고르게 한 뒤 한 주의 자료와 강의를 차례로 받는다. 반드시 클릭 핸들러 안에서 불러야 한다(사용자 제스처).
 * 금방 끝나는 자료부터 받는다. 하나가 실패해도 나머지는 계속 받고, 취소하면 전부 멈춘다.
 */
export async function runWeekDownload(
  vods: VodFile[],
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

  const total = materials.length + vods.length;
  return holdActive(async (signal) => {
    let failed = 0;
    for (const [index, material] of materials.entries()) {
      if (signal.aborted) return 'cancelled';
      onProgress(index + 1);
      try {
        await saveMaterial(material, dir, signal);
      } catch (error) {
        if (signal.aborted) return 'cancelled';
        logger.general.warn('자료 다운로드 실패:', error);
        failed++;
      }
    }
    for (const [i, vod] of vods.entries()) {
      if (signal.aborted) return 'cancelled';
      const index = materials.length + i + 1;
      onProgress(index);
      const result = await saveVodToFolder(dir, vod, signal, { index, total });
      if (result === 'cancelled') return 'cancelled';
      if (result !== 'done') failed++;
    }
    return { done: total - failed, failed };
  });
}
