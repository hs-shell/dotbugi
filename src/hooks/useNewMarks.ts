import { useEffect, useState } from 'react';

import type { Task } from '@/lib/dashboardTasks';
import { isNewTask, mergeSeen, SEEN_TASKS_KEY, type SeenSource, type SeenTasks } from '@/lib/newMarks';
import { loadDataFromStorage, saveDataToStorage } from '@/lib/storage';

/**
 * 지난번에 연 뒤로 생긴 항목을 가린다. 대시보드를 열 때(마운트) 읽은 기록과만 비교해,
 * 열려 있는 동안에는 여기서나 다른 컨텍스트에서 새로 기록해도 표시가 남는다
 * @param ready 불러온 항목이 화면에 보이는 상태. 닫는 시점은 확실히 알 수 없어 이때 바로 기록한다
 */
export function useNewMarks(source: SeenSource, ready: boolean) {
  // 읽기 전에는 undefined
  const [baseline, setBaseline] = useState<SeenTasks | null>();

  useEffect(() => {
    loadDataFromStorage<SeenTasks>(SEEN_TASKS_KEY, setBaseline);
  }, []);

  const loaded = baseline !== undefined;
  useEffect(() => {
    // 항목이 하나도 없으면 조회 실패일 수 있어 기록하지 않는다
    if (!loaded || !ready || source.items.length === 0) return;
    // 다른 컨텍스트의 기록을 덮지 않게 지금 저장된 것에 합친다
    loadDataFromStorage<SeenTasks>(SEEN_TASKS_KEY, (stored) =>
      saveDataToStorage(SEEN_TASKS_KEY, mergeSeen(stored, source))
    );
  }, [loaded, ready, source]);

  return (task: Task) => isNewTask(task, baseline ?? null);
}
