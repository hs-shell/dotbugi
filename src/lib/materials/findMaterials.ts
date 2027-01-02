import { cleanText } from '@/lib/courseStatus/injectDownloadButtons';

export interface Material {
  url: string;
  title: string;
}

// 외부 링크(modtype_url)·게시판·폴더는 받지 않는다
const MATERIAL_SELECTOR = 'li.modtype_ubfile';

/** 강의 페이지의 자료 목록. 같은 자료가 "이번 주" 상자와 전체 목록에 두 번 나올 수 있어 module id 로 거른다 */
export function findMaterials(root: ParentNode = document): Material[] {
  const found = new Map<string, Material>();
  root.querySelectorAll(MATERIAL_SELECTOR).forEach((activity) => {
    if (activity.matches('.dimmed') || activity.querySelector('.dimmed')) return;
    const link = activity.querySelector<HTMLAnchorElement>('.activityinstance a[href]');
    if (!link) return;
    found.set(activity.id || link.href, { url: link.href, title: cleanText(link.querySelector('.instancename')) });
  });
  return [...found.values()];
}
