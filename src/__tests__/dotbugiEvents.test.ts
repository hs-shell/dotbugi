import { afterEach, describe, expect, it, vi } from 'vitest';

import { convertCalendarEventsToGoogleEvents } from '@/lib/calendarUtils';
import { findDotbugiEvents } from '@/lib/findDotbugiEvents';
import { dueDateItemToEvent, vodGroupsToEvents } from '@/lib/transformCalendarEvents';

import { markedEvent, reply, storedAssign, storedVod, unmarkedEvent } from './calendarFixtures';

const known = convertCalendarEventsToGoogleEvents([dueDateItemToEvent(storedAssign, 'assign')]);

afterEach(() => vi.unstubAllGlobals());

/** 마커 조건이 있는 목록과 없는 목록을 따로 돌려준다 */
function stubList(marked: object[], all: object[]) {
  const fetchMock = vi.fn(async (url: string) =>
    reply(200, { items: new URL(url).searchParams.has('privateExtendedProperty') ? marked : all })
  );
  vi.stubGlobal('fetch', fetchMock);
  return fetchMock;
}

async function find(marked: object[], all: object[]) {
  stubList(marked, all);
  const found = await findDotbugiEvents('tok', known);
  if (found.tokenExpired) throw new Error('expired');
  return { marked: found.marked.map((e) => e.id), older: found.older.map((e) => e.id) };
}

describe('the marker', () => {
  it('is set on every event Dotbugi creates, together with an id Google accepts', () => {
    const { id, extendedProperties } = known[0];
    expect(id).toMatch(/^[a-v0-9]{5,1024}$/);
    expect(extendedProperties).toEqual({ private: { dotbugi: '1', dotbugiId: id } });
  });

  it('gives every event its own id', () => {
    const event = dueDateItemToEvent(storedAssign, 'assign');
    const [a, b] = convertCalendarEventsToGoogleEvents([event, event]);
    expect(a.id).not.toBe(b.id);
  });
});

describe('finding events added by Dotbugi', () => {
  it('asks for marked events with no time bound and series as single items', async () => {
    const fetchMock = stubList([], []);
    await findDotbugiEvents('tok', known);
    const params = new URL(fetchMock.mock.calls[0][0]).searchParams;
    expect(params.get('privateExtendedProperty')).toBe('dotbugi=1');
    expect(params.get('singleEvents')).toBe('false');
    expect(params.has('timeMin')).toBe(false);
    expect(params.has('timeMax')).toBe(false);
  });

  it('finds a marked event even if the user renamed or moved it', async () => {
    const moved = markedEvent('m1', {
      summary: 'renamed',
      colorId: '3',
      start: { dateTime: '2031-01-01T00:00:00+09:00' },
      end: { dateTime: '2031-01-01T01:00:00+09:00' },
    });
    await expect(find([moved], [])).resolves.toEqual({ marked: ['m1'], older: [] });
  });

  it('does not treat an event returned without the marker as ours', async () => {
    const stray = unmarkedEvent('u1', { summary: 'lunch', extendedProperties: { private: { dotbugi: '2' } } });
    await expect(find([stray, unmarkedEvent('u2', { summary: 'gym' })], [])).resolves.toEqual({
      marked: [],
      older: [],
    });
  });

  it('does not treat a copy the user made of a Dotbugi event as ours', async () => {
    const original = markedEvent('m1');
    const copy = { ...original, id: 'copy', summary: 'my copy' };
    await expect(find([original, copy], [])).resolves.toEqual({ marked: ['m1'], older: [] });
  });

  it('counts a series once and drops cancelled items', async () => {
    const series = markedEvent('s', { recurrence: ['RRULE:FREQ=WEEKLY'] });
    const exception = markedEvent('s_1', { recurringEventId: 's' });
    const cancelled = markedEvent('c', { status: 'cancelled' });
    await expect(find([series, exception, cancelled], [])).resolves.toEqual({ marked: ['s'], older: [] });
  });

  it('lists an unmarked event only when title, start, end and colour all match a stored task', async () => {
    const start = { dateTime: new Date(2026, 8, 11, 1).toISOString() };
    await expect(
      find(
        [],
        [
          unmarkedEvent('same'),
          unmarkedEvent('title-only', { start, end: start }),
          unmarkedEvent('other-colour', { colorId: '6' }),
          unmarkedEvent('no-colour', { colorId: undefined }),
          unmarkedEvent('other-title', { summary: 'Databases - SQL!' }),
          unmarkedEvent('other-end', { end: start }),
          unmarkedEvent('all-day', { start: { date: '2026-09-11' }, end: { date: '2026-09-11' } }),
        ]
      )
    ).resolves.toEqual({ marked: [], older: ['same'] });
  });

  it('finds an unmarked event at 00:00 and one already moved to the deadline', async () => {
    const deadline = { dateTime: new Date(2026, 8, 11, 22).toISOString() };
    const moved = unmarkedEvent('moved', { start: deadline, end: deadline });
    await expect(find([], [unmarkedEvent('old'), moved])).resolves.toEqual({ marked: [], older: ['old', 'moved'] });
  });

  it('finds old lecture bars and one already moved to the closing time', async () => {
    const vods = [storedVod, { ...storedVod, range: '2026-10-09 09:00:00 ~ 2026-10-14 23:00:00' }];
    const lectures = convertCalendarEventsToGoogleEvents(vodGroupsToEvents(vods));
    const time = (day: number, hours: number) => ({ dateTime: new Date(2026, 9, day, hours).toISOString() });
    const lecture = (id: string, start: object) => {
      const { summary, colorId } = lectures[0];
      return { id, status: 'confirmed', summary, colorId, start, end: time(14, 23) };
    };
    const fetchMock = stubList(
      [],
      [lecture('bar1', time(7, 9)), lecture('bar2', time(9, 9)), lecture('moved', time(14, 23))]
    );
    const found = await findDotbugiEvents('tok', lectures);
    expect(found).toMatchObject({ older: [{ id: 'bar1' }, { id: 'bar2' }, { id: 'moved' }] });
    // 막대가 시작하는 날부터 찾아야 한다
    const timeMin = new URL(fetchMock.mock.calls[1][0]).searchParams.get('timeMin')!;
    expect(Date.parse(timeMin)).toBeLessThan(new Date(2026, 9, 7, 9).getTime());
  });

  it.each([
    ['recurring', { recurrence: ['RRULE:FREQ=WEEKLY'] }],
    ['an instance of a series', { recurringEventId: 's' }],
    ['with attendees', { attendees: [{ email: 'a@b.c' }] }],
    ['with omitted attendees', { attendeesOmitted: true }],
    ['with a description', { description: 'mine' }],
    ['with a location', { location: 'Room 1' }],
    ['cancelled', { status: 'cancelled' }],
  ])('never lists an unmarked event that is %s', async (_name, changes) => {
    await expect(find([], [unmarkedEvent('u', changes)])).resolves.toEqual({ marked: [], older: [] });
  });

  it('does not list a marked event again among the older ones', async () => {
    await expect(find([markedEvent('m')], [markedEvent('m')])).resolves.toEqual({ marked: ['m'], older: [] });
  });

  it('follows every page', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(reply(200, { items: [markedEvent('a')], nextPageToken: 'p2' }))
      .mockResolvedValueOnce(reply(200, { items: [markedEvent('b')] }));
    vi.stubGlobal('fetch', fetchMock);
    const found = await findDotbugiEvents('tok', []);
    expect(found).toMatchObject({ marked: [{ id: 'a' }, { id: 'b' }], older: [] });
    expect(new URL(fetchMock.mock.calls[1][0]).searchParams.get('pageToken')).toBe('p2');
  });

  it.each([403, 429, 500])('throws instead of returning a partial list on %i', async (status) => {
    vi.stubGlobal(
      'fetch',
      vi
        .fn()
        .mockResolvedValueOnce(reply(200, { items: [markedEvent('a')], nextPageToken: 'p2' }))
        .mockResolvedValueOnce(reply(status))
    );
    await expect(findDotbugiEvents('tok', known)).rejects.toThrow(String(status));
  });

  it('reports an expired token', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(reply(401)));
    await expect(findDotbugiEvents('tok', known)).resolves.toEqual({ tokenExpired: true });
  });
});
