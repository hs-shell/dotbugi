import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { runMaterialDownloads } from '@/lib/materials/downloadMaterials';
import { findMaterials } from '@/lib/materials/findMaterials';
import { logger } from '@/lib/logger';
import { cancelVodDownload, runVodDownload, runVodDownloads } from '@/lib/vodDownload/controller';
import { downloadVod } from '@/lib/vodDownload/download';

vi.mock('@/lib/logger', () => ({ logger: { general: { warn: vi.fn() } } }));
vi.mock('@/lib/vodDownload/download', () => ({
  downloadVod: vi.fn(),
  removeFile: vi.fn((handle: { remove: () => Promise<void> }) => handle.remove()),
}));

const LMS = 'https://learn.hansung.ac.kr';
const viewUrl = (id: number) => `${LMS}/mod/ubfile/view.php?id=${id}`;
const fileUrl = (name: string) => `${LMS}/pluginfile.php/1/mod_ubfile/content/1/${name}`;
const material = (id: number, title = `자료 ${id}`) => ({ url: viewUrl(id), title });

interface Reply {
  url: string;
  type?: string;
  body?: string | ReadableStream;
  disposition?: string;
  status?: number;
}

function reply({ url, type = 'application/pdf', body = 'data', disposition, status = 200 }: Reply): Response {
  const headers = new Map([['content-type', type]]);
  if (disposition) headers.set('content-disposition', disposition);
  const stream =
    typeof body === 'string'
      ? new ReadableStream({
          start(controller) {
            controller.enqueue(new TextEncoder().encode(body));
            controller.close();
          },
        })
      : body;
  return {
    url,
    ok: status < 400,
    status,
    headers: { get: (name: string) => headers.get(name.toLowerCase()) ?? null },
    body: stream,
    text: async () => body as string,
  } as unknown as Response;
}

const page = (url: string, main: string): Reply => ({
  url,
  type: 'text/html; charset=utf-8',
  body: `<nav><a href="${fileUrl('header.png')}">x</a></nav><div id="region-main">${main}</div>`,
});

function serve(replies: Record<string, Reply>) {
  const fetchMock = vi.fn<(url: string, init?: RequestInit) => Promise<Response>>(async (url) => reply(replies[url]));
  vi.stubGlobal('fetch', fetchMock);
  return fetchMock;
}

/** 폴더 흉내. 파일 이름마다 받은 글을 담는다 */
function pickFolder(existing: string[] = []) {
  const files = new Map<string, string>(existing.map((name) => [name, 'old']));
  const dir = {
    getFileHandle: async (name: string, options?: { create?: boolean }) => {
      if (!files.has(name)) {
        if (!options?.create) throw new DOMException('', 'NotFoundError');
        files.set(name, '');
      }
      return {
        name,
        createWritable: async () =>
          new WritableStream({
            write: (chunk: Uint8Array) => void files.set(name, files.get(name) + new TextDecoder().decode(chunk)),
          }),
        remove: async () => void files.delete(name),
      };
    },
  };
  window.showDirectoryPicker = vi.fn().mockResolvedValue(dir);
  return files;
}

const run = (...materials: ReturnType<typeof material>[]) => runMaterialDownloads(materials, () => {});

beforeEach(() => {
  vi.mocked(logger.general.warn).mockClear();
  vi.mocked(downloadVod).mockReset();
});

afterEach(() => {
  vi.unstubAllGlobals();
  delete window.showDirectoryPicker;
  delete window.showSaveFilePicker;
});

describe('findMaterials', () => {
  const item = (id: number, name: string, classes = '') => `
    <li class="activity ubfile modtype_ubfile ${classes}" id="module-${id}"><div class="activityinstance">
      <a href="${viewUrl(id)}"><img alt="파일"><span class="instancename">${name}<span class="accesshide "> 파일</span></span></a>
    </div></li>`;

  it('lists each material once and skips dimmed, linkless and other modules', () => {
    document.body.innerHTML = `<ul>${item(1, '첫 자료')}</ul>
      <ul>${item(1, '첫 자료')}${item(2, '숨김', 'dimmed')}${item(3, '둘째')}
      <li class="activity modtype_ubfile" id="module-4"><div class="activityinstance"><span class="instancename">x</span></div></li>
      <li class="activity modtype_url" id="module-5"><div class="activityinstance"><a href="${viewUrl(5)}">x</a></div></li></ul>`;

    expect(findMaterials()).toEqual([
      { url: viewUrl(1), title: '첫 자료' },
      { url: viewUrl(3), title: '둘째' },
    ]);
  });
});

describe('runMaterialDownloads', () => {
  it('saves a direct file with cookies', async () => {
    const files = pickFolder();
    const fetchMock = serve({ [viewUrl(1)]: { url: fileUrl('a%20b.pdf'), body: 'pdf' } });

    await expect(run(material(1))).resolves.toEqual({ done: 1, failed: 0 });

    expect(Object.fromEntries(files)).toEqual({ 'a b.pdf': 'pdf' });
    expect(fetchMock.mock.calls[0][1]).toMatchObject({ credentials: 'include' });
  });

  it.each([
    `<a href="${fileUrl('n.pdf')}">n</a>`,
    `<iframe src="${fileUrl('n.pdf')}"></iframe>`,
    `<object data="/pluginfile.php/1/mod_ubfile/content/1/n.pdf"></object>`,
  ])('follows the pluginfile link of a page: %s', async (main) => {
    const files = pickFolder();
    serve({ [viewUrl(1)]: page(viewUrl(1), main), [fileUrl('n.pdf')]: { url: fileUrl('n.pdf') } });

    await run(material(1));

    expect([...files.keys()]).toEqual(['n.pdf']);
  });

  it('fails a page with several files, because the right one is unknown', async () => {
    const files = pickFolder();
    const links = ['a.pdf', 'b.pdf'].map((name) => `<a href="${fileUrl(name)}">f</a>`).join('');
    serve({ [viewUrl(1)]: page(viewUrl(1), links), [fileUrl('a.pdf')]: { url: fileUrl('a.pdf') } });

    await expect(run(material(1))).resolves.toEqual({ done: 0, failed: 1 });

    expect(files.size).toBe(0);
  });

  it('keeps an html file served from pluginfile', async () => {
    const files = pickFolder();
    serve({ [viewUrl(1)]: { url: fileUrl('page.html'), type: 'text/html', body: '<p>' } });

    await run(material(1));

    expect([...files.keys()]).toEqual(['page.html']);
  });

  it('fails a viewer page, a login page and an HTTP error without leaving files, and continues', async () => {
    const files = pickFolder();
    const fetchMock = serve({
      [viewUrl(1)]: page(viewUrl(1), '<iframe src="/local/viewer/index.php?file=/pluginfile.php/1/x.pdf"></iframe>'),
      [viewUrl(2)]: page(`${LMS}/login/index.php`, `<a href="${fileUrl('z.pdf')}">z</a>`),
      [viewUrl(3)]: { url: viewUrl(3), status: 404 },
      [viewUrl(4)]: { url: fileUrl('ok.pdf') },
    });

    await expect(run(material(1), material(2), material(3), material(4))).resolves.toEqual({ done: 1, failed: 3 });

    expect([...files.keys()]).toEqual(['ok.pdf']);
    expect(fetchMock).toHaveBeenCalledTimes(4);
    expect(
      JSON.stringify(vi.mocked(logger.general.warn).mock.calls.map(([, e]) => (e as Error).message))
    ).not.toContain('http');
  });

  it('refuses foreign origins before and after the request', async () => {
    const files = pickFolder();
    const fetchMock = serve({
      [viewUrl(1)]: { url: 'https://example.com/a.pdf' },
      [viewUrl(2)]: page(viewUrl(2), '<a href="https://example.com/pluginfile.php/a.pdf">a</a>'),
    });

    await expect(run({ url: 'https://example.com/x', title: 'x' }, material(1), material(2))).resolves.toEqual({
      done: 0,
      failed: 3,
    });

    expect(files.size).toBe(0);
    expect(fetchMock.mock.calls.map(([url]) => url)).toEqual([viewUrl(1), viewUrl(2)]);
  });

  it.each([
    ['attachment; filename="x.pdf"; filename*=UTF-8\'\'%EA%B0%95%EC%9D%98.pdf', '강의.pdf'],
    // fetch 는 UTF-8 바이트를 latin1 글자로 보여 준다
    [`inline; filename="${String.fromCharCode(...new TextEncoder().encode('강의.pptx'))}"`, '강의.pptx'],
    ['attachment; filename=plain.zip', 'plain.zip'],
    ['attachment; filename="a/b:c.pdf"', 'a_b_c.pdf'],
    [`attachment; filename="${'a'.repeat(100)}.pdf"`, `${'a'.repeat(80)}.pdf`],
    ['attachment', 'url.pdf'],
  ])('names the file from %s', async (disposition, expected) => {
    const files = pickFolder();
    serve({ [viewUrl(1)]: { url: fileUrl('url.pdf'), disposition } });

    await run(material(1));

    expect([...files.keys()]).toEqual([expected]);
  });

  it('falls back to the title when the response has no name', async () => {
    const files = pickFolder();
    serve({ [viewUrl(1)]: { url: viewUrl(1) } });

    await run(material(1, '1장 정리'), material(1, '1장 정리'));

    expect([...files.keys()]).toEqual(['1장 정리', '1장 정리 (1)']);
  });

  it('never overwrites an existing file', async () => {
    const files = pickFolder(['a.pdf']);
    serve({ [viewUrl(1)]: { url: fileUrl('a.pdf'), body: 'new' } });

    await run(material(1));

    expect(Object.fromEntries(files)).toEqual({ 'a.pdf': 'old', 'a (1).pdf': 'new' });
  });

  it('removes the partial file on a broken stream and on cancel, sharing the lock with videos', async () => {
    const files = pickFolder();
    const broken = new ReadableStream({ start: (controller) => controller.error(new Error('network')) });
    const endless = new ReadableStream({
      start: (controller) => controller.enqueue(new TextEncoder().encode('part')),
    });
    serve({
      [viewUrl(1)]: { url: fileUrl('broken.pdf'), body: broken },
      [viewUrl(2)]: { url: fileUrl('slow.pdf'), body: endless },
    });
    window.showSaveFilePicker = vi.fn();

    const running = run(material(1), material(2), material(3));
    await vi.waitFor(() => expect(files.get('slow.pdf')).toBe('part'));
    expect(await runVodDownload(viewUrl(9), 'v.mp4', () => {})).toBe('busy');
    expect(await runVodDownloads([])).toBe('busy');
    expect(await run(material(1))).toBe('busy');
    cancelVodDownload();

    await expect(running).resolves.toBe('cancelled');
    expect(files.size).toBe(0);
  });

  it('is busy while a video is downloading', async () => {
    pickFolder();
    let finish = () => {};
    vi.mocked(downloadVod).mockImplementation(() => new Promise<void>((resolve) => (finish = resolve)));

    const video = runVodDownloads([{ vodUrl: viewUrl(9), fileName: 'v.mp4' }]);
    await vi.waitFor(() => expect(downloadVod).toHaveBeenCalled());

    await expect(run(material(1))).resolves.toBe('busy');
    finish();
    await video;
  });
});
