import { runWeekDownload } from '@/lib/materials/downloadWeek';
import { findMaterials } from '@/lib/materials/findMaterials';

import { createBatchButton } from './batchButton';
import { findVods } from './injectDownloadButtons';

const WEEK_HOST_ATTR = 'data-dotbugi-week';
// 하나뿐이면 그 옆의 버튼이나 링크로 바로 받을 수 있다
const MIN_ITEMS = 2;

/** 강의와 자료가 합쳐서 2개 이상인 주차마다 제목 줄 오른쪽 끝에 전체 받기 버튼을 붙인다 */
export function injectWeekButtons(courseTitle: string): void {
  document.querySelectorAll('li[id^="section-"]').forEach((section) => {
    // 실제 LMS 는 이 앞에 숨은 span.sectionname 이 하나 더 있다
    const heading = section.querySelector('h3.sectionname');
    if (!heading || heading.querySelector(`[${WEEK_HOST_ATTR}]`)) return;
    const vods = findVods(courseTitle, section);
    const materials = findMaterials(section);
    const total = vods.length + materials.length;
    if (total < MIN_ITEMS) return;

    const button = createBatchButton({
      attr: WEEK_HOST_ATTR,
      texts: 'weekDownload',
      total,
      run: (onProgress) => runWeekDownload(vods, materials, onProgress),
    });
    // LMS 의 제목 배치를 바꾸지 않고 오른쪽 끝에 둔다
    button.style.float = 'right';
    heading.append(button);
  });
}
