import { afterEach, describe, expect, it, vi } from 'vitest';

import { addCalendarEventsBatch, convertCalendarEventsToGoogleEvents } from '@/lib/calendarUtils';
import { dueDateItemToEvent } from '@/lib/transformCalendarEvents';

import { reply, storedAssign } from './calendarFixtures';

afterEach(() => vi.unstubAllGlobals());

describe('retrying an event whose first response was lost', () => {
  it('sends the same id again and counts 409 as added', async () => {
    const fetchMock = vi.fn().mockRejectedValueOnce(new Error('network')).mockResolvedValueOnce(reply(409));
    vi.stubGlobal('fetch', fetchMock);
    const events = convertCalendarEventsToGoogleEvents([dueDateItemToEvent(storedAssign, 'assign')]);
    await expect(addCalendarEventsBatch(events, 'tok')).resolves.toEqual({ added: 1, failed: 0, tokenExpired: false });
    const ids = fetchMock.mock.calls.map(([, init]) => JSON.parse(init.body).id);
    expect(ids).toEqual([events[0].id, events[0].id]);
  });
});
