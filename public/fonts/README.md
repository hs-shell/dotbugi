# Fonts

| File                                           | Made from        | Licence                 |
| ---------------------------------------------- | ---------------- | ----------------------- |
| `ja-400.woff2`, `ja-500.woff2`, `ja-700.woff2` | IBM Plex Sans JP | `OFL-IBMPlexSansJP.txt` |
| `zh.woff2` (weights 400 to 700)                | Noto Sans SC     | `OFL-NotoSansSC.txt`    |

They hold only common characters (JIS X 0208 level 1, GB 2312 level 1) and every character in `src/i18n/locales`. Other characters use a system font. `src/__tests__/fonts.test.ts` fails when a UI text needs a character that is missing.

To build them again, download the original files from [Google Fonts](https://github.com/google/fonts/tree/main/ofl) into one folder and run from the repo root:

```bash
pip install fonttools brotli
python scripts/build-fonts.py <folder>
```
