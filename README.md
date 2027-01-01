# <img src="public/images/icon/icon-128.png" width="48" align="center" alt=""> 돋부기

한성대학교 LMS 강의, 과제, 퀴즈 관리 확장 프로그램입니다. 한성대학교의 공식 프로그램이 아닙니다.

[![Chrome 웹 스토어](https://img.shields.io/badge/Chrome_Web_Store-v5.4.2-%234285F4)](https://chromewebstore.google.com/detail/fbhdnbombekihdhjcfiimiibfmikghch) <!-- x-release-please-version -->

한국어 | [English](README.en.md)

## 기능

- 모든 과목의 강의, 과제, 퀴즈를 마감 순서나 주간 표로 보기
- 아직 듣지 않은 강의를 이어서 재생
- 강의 영상과 강의 자료 다운로드
- 강의 페이지에 출석과 제출 상태 표시
- 과목 공지와 결석 횟수 확인
- 마감일을 구글 캘린더에 추가

LMS 데이터는 브라우저에만 저장되고 개발자에게 전송되지 않습니다. 자세한 내용은 [개인정보 처리방침](https://hs-shell.github.io/dotboogi/privacy)에 있습니다.

## 설치

[Chrome 웹 스토어](https://chromewebstore.google.com/detail/fbhdnbombekihdhjcfiimiibfmikghch)에서 설치한 뒤 [LMS](https://learn.hansung.ac.kr/)에 로그인하면 화면 오른쪽 아래에 돋부기 버튼이 나타납니다.

사용법은 [사용 설명서](https://hs-shell.github.io/dotboogi/)를 참고하세요.

## 개발

Node 24가 필요합니다.

```bash
npm install
npm run build
```

`chrome://extensions`에서 개발자 모드를 켜고 **압축해제된 확장 프로그램을 로드합니다**를 눌러 `dist` 폴더를 고릅니다.

LMS에 공개 API가 없어서 페이지의 HTML을 읽습니다. 읽는 코드는 [dotboogi-parser](https://github.com/hs-shell/dotboogi-parser)에 따로 있습니다.

## 기여

이슈를 먼저 등록한 뒤 PR을 올려 주세요. 명령어와 작업 순서는 [CONTRIBUTING.ko.md](.github/CONTRIBUTING.ko.md)에 있습니다.

버그 제보와 제안은 [이슈](https://github.com/hs-shell/dotboogi/issues)나 [카카오톡 오픈채팅](https://open.kakao.com/o/sZBnxllh)으로 받습니다.

## 라이선스

[Apache-2.0](LICENSE)
