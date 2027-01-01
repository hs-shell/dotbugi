# Dotboogi

A Chrome extension for managing lectures, assignments and quizzes on the Hansung University LMS. It is not an official Hansung University product.

[![Chrome Web Store](https://img.shields.io/badge/Chrome_Web_Store-v5.4.2-%234285F4)](https://chromewebstore.google.com/detail/fbhdnbombekihdhjcfiimiibfmikghch) <!-- x-release-please-version -->

[한국어](README.md) | English

![A to-do list with the nearest deadline first](.github/images/dashboard-en.png)

## Features

- See the lectures, assignments and quizzes of every course by deadline or in a week view
- Play the lectures you have not watched yet, one after another
- Download lecture videos and course materials
- See your attendance and submission status on course pages
- Check course notices and your absences
- Add deadlines to Google Calendar

LMS data is stored only in your browser and is not sent to the developers. See the [privacy policy](https://hs-shell.github.io/dotboogi/en/privacy) for details.

## Install

Install it from the [Chrome Web Store](https://chromewebstore.google.com/detail/fbhdnbombekihdhjcfiimiibfmikghch) and log in to the [LMS](https://learn.hansung.ac.kr/). The Dotboogi button appears at the bottom right of the page.

See the [user guide](https://hs-shell.github.io/dotboogi/en/) to learn more.

## Development

You need Node 24.

```bash
npm install
npm run build
```

Turn on developer mode in `chrome://extensions`, click **Load unpacked** and choose the `dist` folder.

The LMS has no public API, so the extension reads the HTML pages. The code that reads them is in [dotboogi-parser](https://github.com/hs-shell/dotboogi-parser).

## Contributing

Please open an issue before you send a pull request. The commands and the workflow are in [CONTRIBUTING.md](.github/CONTRIBUTING.md).

Report bugs and share ideas in the [issues](https://github.com/hs-shell/dotboogi/issues) or the [KakaoTalk open chat](https://open.kakao.com/o/sZBnxllh).

## License

[Apache-2.0](LICENSE)
