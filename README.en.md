<div align="center">
<h2>Dotbugi (돋부기)</h2>

<a target="_blank" href="https://chromewebstore.google.com/detail/hsu-%EB%8F%8B%EB%B6%80%EA%B8%B0-%F0%9F%94%8E/fbhdnbombekihdhjcfiimiibfmikghch"><img alt="Chrome Web Store" src="https://img.shields.io/badge/Chrome_Web_Store-v5.4.2-%234285F4?style=plastic&logo=chromewebstore&logoColor=white&labelColor=black" style="display:inline-block;"></a><!-- x-release-please-version -->
<img alt="License" src="https://img.shields.io/badge/license-Apache--2.0-%2300465B?style=plastic&labelColor=black" style="display:inline-block;">
<a target="_blank" href="https://www.youtube.com/watch?v=eOFc9TbMWVI"><img alt="YouTube" src="https://img.shields.io/badge/Watch_the_demo-000000?style=plastic&logo=YouTube&logoColor=FFFFFF&label=YouTube&labelColor=FF0000"></a>

[한국어](README.md) | English

</div>

> [!NOTE]
> On the Hansung University LMS, lectures, assignments and quizzes are scattered across courses, so it is hard to see at a glance what is left and what is urgent. Students keep missing deadlines or finding unwatched lectures too late.
>
> **Dotbugi** gathers online lectures, assignments and quizzes from across the LMS into one dashboard and shows their deadline status at a glance. It plays unwatched lectures one after another in line with the attendance rules, and syncs deadlines with Google Calendar.
>
> **Students can manage scattered course information in one place and stop missing deadlines.**

<br><br>

## Features

#### To-do dashboard

Gathers scattered online lectures, assignments and quizzes on one screen and marks deadline status by color

- See remaining activities and submission status at a glance without moving between courses
- Items close to their deadline are highlighted in color

#### Continuous playback

Plays unwatched online lectures one after another in line with the attendance rules

- Plays at the original speed (1x), never faster, so the attendance rules are properly met
- Watch lectures back to back without opening each one

#### Google Calendar integration

Adds assignment and quiz deadlines to Google Calendar automatically

- Credentials are stored locally only and are never sent elsewhere
- Manage deadlines in the calendar you already use

#### Course page badges

Shows the attendance and submission status of each activity as a badge on the LMS course page

> [!TIP]
> When you open a course page, an attendance or submission badge appears next to each activity, so you can check your progress without opening the dashboard.

<br><br>

## Installation

#### Users

Install it from the [Chrome Web Store](https://chromewebstore.google.com/detail/hsu-%EB%8F%8B%EB%B6%80%EA%B8%B0-%F0%9F%94%8E/fbhdnbombekihdhjcfiimiibfmikghch).

#### Developers (local build)

```bash
npm install
npm run build
```

Turn on developer mode in `chrome://extensions` and load the built `dist/` folder with **Load unpacked**. For the full list of commands (mock, local test, docs build and so on) and the workflow, see [CONTRIBUTING.md](./.github/CONTRIBUTING.md#2-development-environment).

<br><br>

## Tech stack

![](https://go-skill-icons.vercel.app/api/icons?i=react,typescript,vite,tailwindcss&perline=12&theme=dark)

#### Frontend

- React 18 + TypeScript
- Vite + [@crxjs/vite-plugin](https://github.com/crxjs/chrome-extension-tools) (Manifest V3)
- shadcn/ui (Radix primitives) + Tailwind CSS
- Motion (`motion/react`)

#### Extension (two entry points)

- Content Script (`src/popover/index.tsx`) — injects the Shadow DOM dashboard, video player and course status badges into LMS pages
- Background Service Worker (`src/background.ts`) — brokers Google OAuth tokens through `chrome.identity` and opens the docs site on install or icon click

> [!NOTE]
> Data is collected by scraping page HTML with DOMParser, not through an LMS API. Results are stored in `chrome.storage.local` and refreshed on a one-hour TTL.

<br><br>

## Documentation

The user guide, FAQ and privacy policy are on the docs site.

- [Docs site](https://hs-shell.github.io/dotboogi/en/)
- [Privacy policy](https://hs-shell.github.io/dotboogi/en/privacy)
- [Terms of service](https://hs-shell.github.io/dotboogi/en/terms)

<br><br>

## Contributing

This project follows an **issue-first** policy. Every change needs an issue first, and the PR must reference it (`1 PR = 1 Issue`).

- Please read [CONTRIBUTING.md](./.github/CONTRIBUTING.md) before you start.
- Commits and PR titles follow [Conventional Commits](https://www.conventionalcommits.org/) and are written in English.

<br><br>

## License

[Apache-2.0](./LICENSE)
