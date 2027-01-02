import type { SiteLang } from './paths';

export type CaseKey = 'dashboard' | 'playback' | 'status' | 'calendar';

export interface HomeCase {
  quote: string;
  title: string;
  body: string;
  note?: string;
  linkText: string;
  /** 사용 설명서에서 바로 이동할 제목 */
  heading?: string;
}

export interface HomeMessages {
  hero: { title: string; lead: string; install: string; installNote: string; mascotAlt: string };
  casesTitle: string;
  cases: Record<CaseKey, HomeCase>;
  report: { title: string; body: string; languages: string; imageAlt: string };
}

export const homeMessages: Record<SiteLang, HomeMessages> = {
  'ko-KR': {
    hero: {
      title: '숨은 과제를 찾아드립니다',
      lead: '돋부기가 LMS에서 남은 강의, 과제, 퀴즈를 대신 찾아 마감 순서로 보여줍니다.',
      install: '의뢰하기',
      installNote: '크롬 웹스토어에서 설치합니다. **Edge**, **Brave**, **Dia**에서도 사용 가능합니다.',
      mascotAlt: '체크 재킷을 입고 돋보기 얼굴을 한 돋부기 캐릭터',
    },
    casesTitle: '이런 의뢰를 맡습니다',
    cases: {
      dashboard: {
        quote: '“과제가 어느 과목에 올라왔는지 모르겠어요”',
        title: '한 화면에 모아 보고',
        body: '강의, 과제, 퀴즈를 한 목록에 모아 마감이 가까운 순서로 보여줍니다.',
        linkText: '대시보드 사용법',
        heading: '대시보드',
      },
      playback: {
        quote: '“안 들은 강의가 쌓였어요”',
        title: '차례로 이어서 재생',
        body: '미수강 강의를 순서대로 이어서 재생합니다.',
        note: '직접 볼 때와 같은 방식으로 재생하며, 배속 관련 부정 출석 문제가 없습니다.',
        linkText: '플레이어 사용법',
        heading: '이어서-재생',
      },
      status: {
        quote: '“냈는지 안 냈는지 헷갈려요”',
        title: '활동마다 상태 표시',
        body: '강의 페이지의 활동 이름 옆에 제출 여부와 남은 시간을 붙입니다.',
        linkText: '상태 표시 종류',
        heading: '강의-페이지의-태그',
      },
      calendar: {
        quote: '“캘린더에 옮겨 적기 귀찮아요”',
        title: '구글 캘린더에 추가',
        body: '강의, 과제, 퀴즈 일정을 한 번에 넣습니다.',
        linkText: '연동 방법',
      },
    },
    report: {
      title: '보고서는 이렇게 생겼습니다',
      body: 'LMS 화면 오른쪽 아래에 있는 돋부기 아이콘을 누르면 열립니다. 목록은 1시간마다 새로 고쳐지고, 안 볼 항목은 우클릭으로 숨길 수 있습니다.',
      languages: '한국어, English, 中文, 日本語로 볼 수 있습니다.',
      imageAlt: '돋부기 대시보드의 할 일 목록',
    },
  },
  'en-US': {
    hero: {
      title: 'We track down your hidden assignments',
      lead: 'Dotboogi finds your remaining lectures, assignments, and quizzes on the LMS and lists them in deadline order.',
      install: 'Open a case',
      installNote: 'Installs from the Chrome Web Store. Works on **Edge**, **Brave**, and **Dia** too.',
      mascotAlt: 'Dotboogi, a character with a magnifying-glass face, wearing a checked jacket',
    },
    casesTitle: 'Cases we take on',
    cases: {
      dashboard: {
        quote: '“Which course posted that assignment?”',
        title: 'One screen, full report',
        body: 'Lectures, assignments, and quizzes are in one list, nearest deadline first.',
        linkText: 'How to use the dashboard',
        heading: 'dashboard',
      },
      playback: {
        quote: '“My unwatched lectures are piling up.”',
        title: 'Played back to back',
        body: 'Unwatched lectures play one after another.',
        note: 'It plays exactly as if you were watching it yourself, so there are no speed-related attendance issues.',
        linkText: 'How to use the player',
        heading: 'back-to-back-playback',
      },
      status: {
        quote: '“Did I submit that or not?”',
        title: 'A status on every activity',
        body: 'Each activity name on the course page shows whether it is submitted and how much time is left.',
        linkText: 'Status label types',
        heading: 'tags-on-course-pages',
      },
      calendar: {
        quote: '“Copying dates into my calendar is a chore.”',
        title: 'Added to Google Calendar',
        body: 'Lecture, assignment, and quiz dates go in all at once.',
        linkText: 'How to connect',
      },
    },
    report: {
      title: 'Here is what the report looks like',
      body: 'Click the Dotboogi icon at the bottom right of the LMS to open it. The list refreshes every hour, and you can right-click an item to hide it.',
      languages: 'Available in 한국어, English, 中文, and 日本語.',
      imageAlt: 'Task list in the Dotboogi dashboard',
    },
  },
  'ja-JP': {
    hero: {
      title: '隠れた課題、見つけ出します',
      lead: 'DotboogiがLMSから残りの講義・課題・クイズを探し、締切順に表示します。',
      install: '依頼する',
      installNote: 'Chromeウェブストアからインストールします。**Edge**、**Brave**、**Dia**でも使えます。',
      mascotAlt: 'チェックのジャケットを着た、虫眼鏡の顔をしたDotboogiのキャラクター',
    },
    casesTitle: 'こんな依頼、承ります',
    cases: {
      dashboard: {
        quote: '「どの科目に課題が出たのかわからない」',
        title: '一画面にまとめて報告',
        body: '講義・課題・クイズを一つの一覧にまとめ、締切が近い順に表示します。',
        linkText: 'ダッシュボードの使い方',
        heading: 'ダッシュボード',
      },
      playback: {
        quote: '「未視聴の講義がたまってしまった」',
        title: '順番に続けて再生',
        body: '未視聴の講義を順番に続けて再生します。',
        note: '自分で視聴するときと同じ方式で再生します。倍速による不正出席の問題はありません。',
        linkText: 'プレーヤーの使い方',
        heading: '続けて再生',
      },
      status: {
        quote: '「提出したかどうか自信がない」',
        title: '活動ごとに状況を表示',
        body: '講義ページの活動名の横に、提出状況と残り時間を表示します。',
        linkText: '状況表示の種類',
        heading: '講義ページのタグ',
      },
      calendar: {
        quote: '「カレンダーに書き写すのが面倒」',
        title: 'Googleカレンダーに追加',
        body: '講義・課題・クイズの予定をまとめて登録します。',
        linkText: '連携方法',
      },
    },
    report: {
      title: '報告書はこんな形です',
      body: 'LMS画面の右下にあるDotboogiのアイコンを押すと開きます。一覧は1時間ごとに更新され、不要な項目は右クリックで非表示にできます。',
      languages: '한국어、English、中文、日本語で表示できます。',
      imageAlt: 'Dotboogiのダッシュボードのタスク一覧',
    },
  },
  'zh-CN': {
    hero: {
      title: '作业藏在哪，帮你找出来',
      lead: 'Dotboogi 会在 LMS 中找出剩下的课程、作业和测验，并按截止时间排列。',
      install: '立即委托',
      installNote: '从 Chrome 应用商店安装。**Edge**、**Brave**、**Dia** 也能用。',
      mascotAlt: '身穿格纹夹克、长着放大镜脸的 Dotboogi 角色',
    },
    casesTitle: '承接这些委托',
    cases: {
      dashboard: {
        quote: '“不知道作业发在哪门课里”',
        title: '一个界面汇总上报',
        body: '课程、作业、测验汇总在一个列表中，截止最近的排在前面。',
        linkText: '仪表盘用法',
        heading: '仪表盘',
      },
      playback: {
        quote: '“没看的课越积越多”',
        title: '按顺序连续播放',
        body: '按顺序接连播放未观看的课程。',
        note: '播放方式与亲自观看完全相同，不会出现倍速导致的违规出勤问题。',
        linkText: '播放器用法',
        heading: '连续播放',
      },
      status: {
        quote: '“到底交没交，记不清了”',
        title: '每项活动都标状态',
        body: '在课程页面的活动名称旁标出是否提交以及剩余时间。',
        linkText: '状态标识种类',
        heading: '课程页面的标签',
      },
      calendar: {
        quote: '“往日历里抄日程太麻烦”',
        title: '添加到 Google 日历',
        body: '课程、作业、测验的日程一次全部加入。',
        linkText: '同步方法',
      },
    },
    report: {
      title: '调查报告长这样',
      body: '点击 LMS 页面右下角的 Dotboogi 图标即可打开。列表每 1 小时刷新一次，不需要的项目可以右键隐藏。',
      languages: '支持한국어、English、中文、日本語。',
      imageAlt: 'Dotboogi 仪表盘中的任务列表',
    },
  },
};
