import { beforeEach, describe, expect, it, vi } from 'vitest';

import { showStatusBar } from '@/lib/courseStatus/statusBar';
import { injectWeekButtons } from '@/lib/courseStatus/weekButton';
import { runWeekDownload } from '@/lib/materials/downloadWeek';

vi.mock('@/lib/materials/downloadWeek', () => ({ runWeekDownload: vi.fn() }));
vi.mock('@/lib/courseStatus/statusBar', () => ({ showStatusBar: vi.fn() }));

const LMS = 'https://learn.hansung.ac.kr';
const activity = (type: string, id: number, name: string, attrs = '') =>
  `<li class="activity modtype_${type}" id="module-${id}"><div class="activityinstance">
    <a href="${LMS}/mod/${type}/view.php?id=${id}" ${attrs}><span class="instancename">${name}</span></a></div></li>`;
// 실제 LMS 는 보이는 제목(h3) 앞에 숨은 제목(span)이 하나 더 있다
const section = (week: number, items: string) =>
  `<li id="section-${week}"><span class="hidden sectionname">${week}주차</span><div class="content">
    <h3 class="sectionname"><span><a href="#">${week}주차</a></span></h3><ul>${items}</ul></div></li>`;

const buttonIn = (week: number) =>
  document.querySelector<HTMLElement>(`#section-${week} h3.sectionname > [data-dotbugi-week]`);
const startOf = (week: number) => buttonIn(week)!.shadowRoot!.querySelector<HTMLButtonElement>('.start')!;

beforeEach(() => {
  vi.clearAllMocks();
  document.body.innerHTML = `<ul>${
    section(1, activity('vod', 11, '배열') + activity('ubfile', 12, '노트') + activity('assign', 13, '과제')) +
    section(2, activity('vod', 21, '스택') + activity('quiz', 22, '퀴즈')) +
    section(3, activity('vod', 31, '큐') + activity('vod', 32, '덱', 'class="dimmed"')) +
    section(4, activity('ubfile', 41, '노트 1') + activity('ubfile', 42, '노트 2'))
  }</ul>`;
});

describe('week download button', () => {
  it('counts the lectures and materials of a week together', () => {
    injectWeekButtons('자료구조');

    expect(startOf(1).textContent).toBe('weekDownload.download{count:2}');
    expect(startOf(4).textContent).toBe('weekDownload.download{count:2}');
  });

  it('is added once, and only to weeks with two or more things to download', () => {
    injectWeekButtons('자료구조');
    injectWeekButtons('자료구조');

    expect(document.querySelectorAll('[data-dotbugi-week]')).toHaveLength(2);
    expect(buttonIn(2)).toBeNull();
    expect(buttonIn(3)).toBeNull();
  });

  it('sits at the right end of the week title', () => {
    injectWeekButtons('자료구조');

    expect(buttonIn(1)!.style.float).toBe('right');
  });

  it('downloads what is in that week and reports a partial failure', async () => {
    vi.mocked(runWeekDownload).mockResolvedValue({ done: 1, failed: 1 });
    injectWeekButtons('자료구조');

    startOf(1).click();

    expect(runWeekDownload).toHaveBeenCalledWith(
      [expect.objectContaining({ vodUrl: `${LMS}/mod/vod/view.php?id=11`, fileName: '자료구조-1주차-배열.mp4' })],
      [{ url: `${LMS}/mod/ubfile/view.php?id=12`, title: '노트' }],
      expect.any(Function)
    );
    await vi.waitFor(() => expect(showStatusBar).toHaveBeenCalledOnce());
    expect(vi.mocked(showStatusBar).mock.calls[0][2]).toMatch(/failed:1,total:2/);
  });
});
