import { LMS_ORIGIN } from '@/lib/lmsUrl';
import type { VodFile } from '@/lib/vodDownload/controller';
import { toCmid } from '@/lib/vodDownload/extractM3u8';
import { toVodFileName } from '@/lib/vodDownload/fileName';
import { UNAVAILABLE_LINK_SELECTOR } from './badge';
import { createDownloadButton, DOWNLOAD_HOST_ATTR } from './downloadButton';

const VOD_ACTIVITY_SELECTOR = 'li.modtype_vod .activityinstance';
// 이름에서 뺄 것: 화면낭독기용 유형 문구와 돋부기가 붙인 배지·표시
const NON_TITLE_SELECTOR = `.accesshide, [data-dotbugi-status], [data-dotbugi-current-week], [data-dotbugi-weekly-debug], [${DOWNLOAD_HOST_ATTR}]`;

export function cleanText(el: Element | null | undefined): string {
  if (!el) return '';
  const clone = el.cloneNode(true) as Element;
  clone.querySelectorAll(NON_TITLE_SELECTOR).forEach((child) => child.remove());
  return clone.textContent?.trim() ?? '';
}

interface PageVod extends VodFile {
  cmid: string;
  /** 다운로드 버튼을 뒤에 붙일 요소 */
  anchor: Element;
}

/** 받을 수 있는 VOD 목록. 열람 기간이 지난(dimmed) 강의는 넣고, 아직 공개 전인 강의는 뺀다 */
export function findVods(courseTitle: string, root: ParentNode = document): PageVod[] {
  const found = new Map<string, PageVod>();
  root.querySelectorAll(VOD_ACTIVITY_SELECTOR).forEach((activity) => {
    // 열람 기간이 지난(dimmed) 강의는 링크가 없다 — li 의 module-<cmid> 로 주소를 만들고 강의명 뒤에 붙인다
    const link = activity.querySelector('a');
    if (link?.matches(UNAVAILABLE_LINK_SELECTOR)) return;
    const vodUrl =
      link?.href ?? `${LMS_ORIGIN}/mod/vod/view.php?id=${activity.closest('li[id^="module-"]')?.id.slice(7)}`;
    const anchor = link ?? activity.querySelector('.instancename')?.parentElement;
    const cmid = toCmid(vodUrl);
    if (!anchor || !cmid || found.has(cmid)) return;

    const week = cleanText(activity.closest('li[id^="section-"]')?.querySelector('.sectionname'));
    const title = cleanText(activity.querySelector('.instancename'));
    found.set(cmid, { vodUrl, cmid, fileName: toVodFileName([courseTitle, week, title]), anchor });
  });
  return [...found.values()];
}

/**
 * 강의 페이지의 VOD 활동마다 다운로드 버튼을 링크 바로 뒤(배지 다음)에 붙인다.
 * 링크 밖에 두어 클릭이 강의 열기로 이어지지 않고, 배지 재주입(배지만 지움)에도 남는다. 다시 불러도 중복되지 않는다.
 */
export function injectDownloadButtons(courseTitle: string): void {
  findVods(courseTitle).forEach(({ vodUrl, cmid, fileName, anchor }) => {
    if (document.querySelector(`[${DOWNLOAD_HOST_ATTR}="${cmid}"]`)) return;
    anchor.after(createDownloadButton(vodUrl, cmid, fileName));
  });
}
