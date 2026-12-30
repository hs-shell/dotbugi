import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';

import { injectMaterialButton } from '@/lib/courseStatus/materialButton';
import { showStatusBar } from '@/lib/courseStatus/statusBar';
import { runMaterialDownloads } from '@/lib/materials/downloadMaterials';
import { startPageDesign } from '@/lib/pageDesign';
import { cancelVodDownload, type VodBatchResult } from '@/lib/vodDownload/controller';

vi.mock('@/lib/materials/downloadMaterials', () => ({ runMaterialDownloads: vi.fn() }));
vi.mock('@/lib/vodDownload/controller', () => ({ cancelVodDownload: vi.fn() }));
vi.mock('@/lib/courseStatus/statusBar', () => ({ showStatusBar: vi.fn() }));

type Listener = (changes: Record<string, { newValue: unknown }>) => void;
const listeners: Listener[] = [];
const switchDesign = (design: string) => listeners.forEach((l) => l({ design: { newValue: design } }));

const item = (id: number) =>
  `<li class="activity modtype_ubfile" id="module-${id}"><div class="activityinstance">
    <a href="https://learn.hansung.ac.kr/mod/ubfile/view.php?id=${id}"><span class="instancename">자료</span></a></div></li>`;
const coursePage = (items: string) =>
  `<div class="coursename"><h1><a href="#">자료구조</a></h1></div><ul>${items}</ul>`;

beforeAll(async () => {
  vi.stubGlobal('chrome', {
    runtime: {},
    storage: {
      local: { get: (_keys: string[], cb: (r: object) => void) => cb({}) },
      onChanged: { addListener: (l: Listener) => listeners.push(l) },
    },
  });
  await startPageDesign();
});

beforeEach(() => {
  vi.clearAllMocks();
  switchDesign('new');
  document.body.innerHTML = coursePage(item(1) + item(2));
});

function button() {
  injectMaterialButton();
  const root = document.querySelector('[data-dotbugi-materials]')!.shadowRoot!;
  const find = <T extends HTMLElement>(selector: string) => root.querySelector<T>(selector)!;
  return {
    css: () => find('style').textContent!,
    start: find<HTMLButtonElement>('.start'),
    cancel: find<HTMLButtonElement>('.cancel'),
    saved: find('.saved'),
    msg: find('.msg'),
  };
}

/** 두 번째를 받는 중인 채로 멈추고, finish 로 끝낸다 */
function pending() {
  let finish: (result: VodBatchResult) => void = () => {};
  vi.mocked(runMaterialDownloads).mockImplementation((_materials, onProgress) => {
    onProgress(2);
    return new Promise((resolve) => (finish = resolve));
  });
  return (result: VodBatchResult) => finish(result);
}

describe('material download button', () => {
  it('sits next to the course name once and shows the count', () => {
    injectMaterialButton();
    const { start } = button();

    expect(document.querySelectorAll('[data-dotbugi-materials]')).toHaveLength(1);
    expect(document.querySelector('h1 a')!.nextElementSibling?.hasAttribute('data-dotbugi-materials')).toBe(true);
    expect(start.textContent).toBe('materials.download{count:2}');
  });

  it('is not added without materials', () => {
    document.body.innerHTML = coursePage('');
    injectMaterialButton();

    expect(document.querySelector('[data-dotbugi-materials]')).toBeNull();
  });

  it('shows progress, cancels on click and then saved', async () => {
    const finish = pending();
    const { start, cancel, saved } = button();

    start.click();
    expect(cancel.hidden).toBe(false);
    expect(cancel.textContent).toBe('materials.progress{index:2,total:2}');
    expect(cancel.style.getPropertyValue('--percent')).toBe('100%');
    cancel.click();
    expect(cancelVodDownload).toHaveBeenCalledOnce();

    finish({ done: 2, failed: 0 });
    await vi.waitFor(() => expect(saved.hidden).toBe(false));
    expect(saved.textContent).toBe('materials.saved{count:2}');
    expect(start.hidden && cancel.hidden).toBe(true);
    expect(showStatusBar).not.toHaveBeenCalled();
  });

  it.each([
    ['new', 'notice.materialsPartial{failed:1,total:2}'],
    ['classic', 'materials.partial{failed:1,total:2}'],
  ])('reports a partial failure in the %s design', async (design, text) => {
    switchDesign(design);
    vi.mocked(runMaterialDownloads).mockResolvedValue({ done: 1, failed: 1 });
    const { start, saved } = button();

    start.click();

    await vi.waitFor(() => expect(showStatusBar).toHaveBeenCalledWith('error', undefined, text));
    expect(start.hidden).toBe(false);
    expect(saved.hidden).toBe(true);
  });

  it('shows busy next to the button and switches styles with the design', async () => {
    vi.mocked(runMaterialDownloads).mockResolvedValue('busy');
    const { start, msg, css } = button();

    start.click();
    await vi.waitFor(() => expect(msg.textContent).toBe('vodDownload.tag.busy'));

    expect(css()).toContain('height:21px');
    switchDesign('classic');
    expect(css()).toContain('border-radius:6px');
  });
});
