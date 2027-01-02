---
title: 자세한 사용법
---

<div class="guide-row">

## 과목 고르기

<div class="guide-body">

LMS 메인 화면의 과목 옆 체크로, 대시보드에 표시할 과목을 고릅니다. 비교과 과목은 처음에 꺼져 있습니다.

<CoursePickerDrawing />

</div>
</div>

<div class="guide-row">

## 검색과 필터

<div class="guide-body">

위쪽의 검색에서 과목이나 제목을 찾고, 필터에서 과목, 마감, 상태를 고릅니다.

<DashboardDrawing view="filter" label="과목과 마감으로 거른 할 일 목록" />

</div>
</div>

<div class="guide-row">

## 기한 없는 강의

<div class="guide-body">

열람 기간이 없는 강의는 처음에 가려져 있습니다. 표시하면 플레이어에도 나옵니다.

<div class="guide-steps">
<div>

목록 맨 아래의 **보기**를 누릅니다.

<DashboardDrawing view="undated" label="목록 맨 아래에 있는 기한 없는 강의 2개와 보기 버튼" />

</div>
<div>

또는 필터의 **표시**에서 켭니다.

<DashboardDrawing view="undatedFilter" label="필터의 표시에서 기한 없는 강의를 켠 화면" />

</div>
</div>

</div>
</div>

<div class="guide-row">

## 강의 다운로드

<div class="guide-body">

강의를 MP4 파일로 저장합니다. 암호화된 영상은 저장할 수 없습니다.

- 대시보드에서 주차 강의를 **우클릭**하고 전체 다운로드를 누릅니다. 폴더를 한 번 고르면 차례로 저장합니다.
- 주차 강의를 펼치고 영상을 우클릭하면 하나만 저장합니다.
- 강의 페이지에서는 상태 태그 옆의 다운로드 태그를 누릅니다.
- 강의 페이지의 주차 제목 오른쪽 끝에 있는 전체 N개 다운로드 버튼을 누르면 그 주차의 강의와 자료를 한 폴더에 저장합니다. 강의와 자료가 합쳐서 2개 이상인 주차에만 표시됩니다.
- 다운로드가 끝날 때까지 LMS 페이지를 닫지 않습니다.

<DashboardDrawing view="download" label="주차 강의를 우클릭해 연 전체 다운로드 메뉴" />

</div>
</div>

<div class="guide-row">

## 자료 다운로드

<div class="guide-body">

강의 페이지의 과목 이름 옆 버튼을 누르면 과목 자료를 한 번에 저장합니다. 폴더를 한 번 고르면 차례로 저장합니다.

- 보기만 할 수 있는 파일, 외부 링크, 폴더 안의 파일은 저장하지 않습니다.
- 다운로드 중에 버튼을 다시 누르면 취소됩니다.

</div>
</div>

<div class="guide-row">

## 할 일 숨기기

<div class="guide-body">

할 일을 **우클릭**하고 이 태스크 숨기기를 누릅니다. 숨긴 할 일은 설정의 **숨긴 태스크**에서 다시 표시합니다.

<DashboardDrawing view="hide" label="할 일을 우클릭해 연 숨기기 메뉴" />

</div>
</div>

<div class="guide-row">

## 사이드 패널

<div class="guide-body">

대시보드를 브라우저 오른쪽에 열어 둡니다. 페이지를 옮겨도 닫히지 않습니다.

1. 설정의 **대시보드 위치**에서 **사이드 패널**을 고릅니다.
2. LMS 화면 오른쪽의 손잡이나 툴바의 돋부기 아이콘으로 열고 닫습니다.

<SidePanelDrawing />

</div>
</div>

<div class="guide-row">

## 과목 공지

<div class="guide-body">

최근 7일간의 과목 공지가 할 일 목록 위에 한 줄로 나옵니다. 누르면 펼쳐지고, 공지를 누르면 LMS의 해당 글로 이동합니다.

표시하지 않으려면 설정의 **공지 표시**를 끕니다.

</div>
</div>

<div class="guide-row">

## LMS 팝업 숨기기

<div class="guide-body">

설정의 **LMS 팝업 숨기기**를 켜면 LMS 메인 화면의 공지 팝업이 나오지 않습니다. 중요한 공지를 놓칠 수 있습니다.

</div>
</div>

<div class="guide-row">

## 출석 보기

<div class="guide-body">

LMS 메인 화면의 **출석 보기**를 누르면 결석한 과목 옆에 결석 횟수가 나옵니다. 다시 누르거나 페이지를 옮기면 가려집니다.

</div>
</div>

<div class="guide-row">

## 강의 페이지의 태그

<div class="guide-body">

강의 페이지에서 활동 이름 옆에 상태가 나옵니다.

| 태그                                                                                         | 뜻                      |
| -------------------------------------------------------------------------------------------- | ----------------------- |
| <StatusTag kind="done">출석</StatusTag> <StatusTag kind="done">제출 완료</StatusTag>         | 시청, 제출, 응시를 마침 |
| <StatusTag kind="open">시청 중 40% · 6일 남음</StatusTag>                                    | 보다 만 강의            |
| <StatusTag kind="open">미제출 · 6일 남음</StatusTag>                                         | 마감까지 하루 넘게 남음 |
| <StatusTag kind="urgent">미제출 · 22시간 남음</StatusTag>                                    | 24시간 안에 마감        |
| <StatusTag kind="closed">결석</StatusTag> <StatusTag kind="closed">미제출 · 마감</StatusTag> | 기한이 지남             |
| <StatusTag kind="hidden">숨김</StatusTag>                                                    | 숨긴 할 일              |

</div>
</div>

<div class="guide-row">

## 이어서 재생

<div class="guide-body">

- 출석한 강의는 건너뜁니다.
- 보다 만 강의는 멈춘 곳부터 재생합니다.
- 강의 목록에서 끌어서 순서를 바꿉니다. 재생하지 않고 지나갈 강의가 생기면 알려 줍니다.
- 플레이어 창의 오른쪽이나 아래쪽 가장자리를 끌어 크기를 바꿉니다.
- 음소거로 시작합니다. 스피커 버튼이나 볼륨바로 소리를 켭니다.
- 음소거하면 브라우저 탭 전체의 소리가 꺼집니다.
- 재생 중에는 모든 강의가 끝나는 시각이 나옵니다.
- 재생 중에 페이지를 나가려고 하면 먼저 물어봅니다.

</div>
</div>

<div class="guide-row">

## 새로고침

<div class="guide-body">

1시간마다 자동으로 새로고침합니다. 바로 하려면 대시보드 위쪽의 새로고침을 누릅니다.

<RefreshDrawing />

- 새로고침 중에는 몇 과목을 읽었는지 나오고, 취소할 수 있습니다.
- 자동 새로고침을 취소하면 1시간 뒤에 다시 읽습니다.
- 설정의 **자동 새로고침**에서 오늘만 멈추거나 끕니다.

</div>
</div>

<div class="guide-row">

## 문의

<div class="guide-body">

[카카오톡 오픈채팅](https://open.kakao.com/o/sZBnxllh)이나 [이메일](mailto:hsu.dotbugi@gmail.com)로 문의합니다. 설정의 **문의하기**에서도 열 수 있습니다.

<ContactDrawing />

</div>
</div>
