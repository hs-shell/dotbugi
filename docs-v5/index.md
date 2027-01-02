---
layout: home
head:
  - - script
    - {}
    - |
      if (!sessionStorage.getItem('lang-redirected-v5')) {
        const lang = navigator.language?.toLowerCase() || '';
        const base = '/dotboogi/v5/';
        const map = { en: 'en/', ja: 'ja/', zh: 'zh/' };
        const match = Object.entries(map).find(([k]) => lang.startsWith(k));
        if (match) {
          sessionStorage.setItem('lang-redirected-v5', '1');
          window.location.replace(base + match[1]);
        }
      }

hero:
  title: 'LMS 할 일을 한곳에서 보는 크롬 확장'
  lead: '한성대 학생을 위한 돋부기의 사용 설명서입니다. 설치하고, 할 일을 보고, 강의를 이어 보는 순서로 적었습니다.'
  action:
    text: 'Chrome에 추가'
    link: https://chromewebstore.google.com/detail/hsu-%EB%8F%8B%EB%B6%80%EA%B8%B0-%F0%9F%94%8E/fbhdnbombekihdhjcfiimiibfmikghch

tocLabel: '목차'
toc:
  - { text: '설치하기', link: '#install' }
  - { text: '할 일 보기', link: '#todo' }
  - { text: '강의 이어 보기', link: '#play' }
  - { text: '강의 페이지에서 확인', link: '#badge' }
  - { text: '캘린더에 넣기', link: '#calendar' }
  - { text: '자주 묻는 질문', link: '#faq' }
---

<div class="v5-section v5-split">
<div>

## 설치하기 {#install}

1. 크롬 웹스토어에서 HSU 돋부기를 엽니다
2. Chrome에 추가를 누릅니다
3. learn.hansung.ac.kr에 로그인하면 오른쪽 아래에 돋부기가 나타납니다

</div>
<div class="v5-figure v5-figure-mascot">

![페이지 오른쪽 아래에 나타나는 돋부기 캐릭터](/images/mascot.png)

</div>
</div>

<div class="v5-section v5-split">
<div>

## 할 일 보기 {#todo}

돋부기를 누르면 강의, 과제, 퀴즈가 마감 순서로 열립니다. 항목을 누르면 해당 페이지로 이동합니다.

과목 고르기, 검색, 필터, 숨기기는 [자세한 사용법](/guide/advanced)에 있습니다.

</div>
<div class="v5-figure v5-figure-list">

![돋부기의 과제 목록](/images/list.png)

</div>
</div>

<div class="v5-section v5-split">
<div>

## 강의 이어 보기 {#play}

수강 시작을 누르면 아직 듣지 않은 강의부터 차례로 재생합니다.

<div class="v5-note">

**배속 프로그램이 아닙니다.** 재생 속도와 재생 시간을 바꾸지 않습니다. [공지 읽기](/guide/notice)

</div>

</div>
<div class="v5-figure">

![자동 재생 플레이어](/images/player-window.png)

</div>
</div>

<div class="v5-section v5-split">
<div>

## 강의 페이지에서 확인 {#badge}

활동 이름 옆에 제출 여부와 남은 시간이 붙습니다. 하나씩 눌러 볼 필요가 없습니다.

</div>
<div class="v5-figure">

![과제 이름 옆에 제출완료, 미제출 6일 후 같은 상태가 표시된 강의 페이지](/images/badges.png)

</div>
</div>

<div class="v5-section">

## 캘린더에 넣기 {#calendar}

설정에서 구글 계정으로 로그인한 뒤 태스크 동기화를 누르면 마감이 구글 캘린더에 추가됩니다. [연동 방법](/guide/calendar)

</div>

<div class="v5-section v5-faq">

## 자주 묻는 질문 {#faq}

<details open>
<summary>돋부기 버튼이 안 보여요</summary>

LMS에 로그인했는지 확인하고 페이지를 새로고침해 주세요. 돋부기는 LMS에서만 나타납니다.

</details>
<details>
<summary>다른 브라우저에서도 되나요?</summary>

**Edge**, **Brave**, **Dia** 같은 크롬 기반 브라우저에서도 사용할 수 있습니다. **Firefox**와 **Safari**는 지원하지 않습니다.

</details>
<details>
<summary>특정 과목이 안 나와요</summary>

LMS 첫 화면의 과목 카드에서 돋부기 표시가 꺼져 있는지 확인해 주세요.

</details>

</div>
