# Fonts

| File                                           | Made from        | Licence                 |
| ---------------------------------------------- | ---------------- | ----------------------- |
| `ja-400.woff2`, `ja-500.woff2`, `ja-700.woff2` | IBM Plex Sans JP | `OFL-IBMPlexSansJP.txt` |
| `zh.woff2` (weights 400 to 700)                | Noto Sans SC     | `OFL-NotoSansSC.txt`    |

To keep the extension small, they hold only the characters of the UI: `src/i18n/locales`, dates, kana, Latin letters and punctuation. Other characters, for example in a Chinese lecture title, use a font of the computer. `src/__tests__/fonts.test.ts` fails when a UI text needs a character that is missing: build the fonts again.

To build them again, download the original files from [Google Fonts](https://github.com/google/fonts/tree/main/ofl) into one folder and run from the repo root:

```bash
pip install fonttools brotli
python scripts/build-fonts.py <folder>
```
