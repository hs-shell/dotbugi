import { runMaterialDownloads } from '@/lib/materials/downloadMaterials';
import { findMaterials } from '@/lib/materials/findMaterials';

import { createBatchButton } from './batchButton';

export const MATERIAL_HOST_ATTR = 'data-dotbugi-materials';

// index.ts 의 강의명 선택자와 같다
const COURSE_NAME_LINK = '.coursename h1 a';
const COURSE_HEADING = '.page-header-headings h1';

/** 강의명 옆에 자료 전체 받기 버튼을 붙인다. 자료가 없으면 붙이지 않는다 */
export function injectMaterialButton(): void {
  if (document.querySelector(`[${MATERIAL_HOST_ATTR}]`)) return;
  const materials = findMaterials();
  if (!materials.length) return;
  const button = createBatchButton({
    attr: MATERIAL_HOST_ATTR,
    texts: 'materials',
    total: materials.length,
    run: (onProgress) => runMaterialDownloads(materials, onProgress),
  });
  const link = document.querySelector(COURSE_NAME_LINK);
  if (link) link.after(button);
  else document.querySelector(COURSE_HEADING)?.append(button);
}
