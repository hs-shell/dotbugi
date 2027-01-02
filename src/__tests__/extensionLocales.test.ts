import { readdirSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

// Chrome and the Web Store ignore a folder whose name is not one of the supported locales.
// Chinese has no plain `zh`: https://developer.chrome.com/docs/extensions/reference/api/i18n#locales
describe('public/_locales', () => {
  it('uses only locale codes that Chrome supports', () => {
    expect(readdirSync('public/_locales').sort()).toEqual(['en', 'ja', 'ko', 'zh_CN']);
  });
});
