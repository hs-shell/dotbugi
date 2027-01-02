import { loadDataFromStorage, saveDataToStorage } from '@/lib/storage';
import type { ScrapeKind } from '@/types';

export const ABSENCES_KEY = 'absences';

/** courseId 별 결석 수. 읽지 못한 과목은 0 으로 두지 않고 아예 없다 */
export type Absences = Record<string, number>;

export interface AbsenceRead {
  courseId: string;
  absenceCount: number | null;
  failed: ScrapeKind[];
}

/** 강좌 메인을 읽은 과목의 결석 수만 바꿔 저장한다. keep 이 아닌 과목은 남기지 않는다 */
export function storeAbsences(reads: AbsenceRead[], keep: (courseId: string) => boolean = () => true): void {
  loadDataFromStorage<Absences>(ABSENCES_KEY, (stored) => {
    const next: Absences = { ...stored };
    for (const { courseId, absenceCount, failed } of reads) {
      if (failed.includes('vod') || failed.includes('announcement')) continue;
      if (typeof absenceCount === 'number') next[courseId] = absenceCount;
      else delete next[courseId];
    }
    saveDataToStorage(ABSENCES_KEY, Object.fromEntries(Object.entries(next).filter(([courseId]) => keep(courseId))));
  });
}
