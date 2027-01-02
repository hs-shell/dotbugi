import type { SiteLang } from '../paths';

export interface DrawingMessages {
  launcher: { label: string; callout: string };
  /** turned: 라틴 문자라 손잡이 글자를 눕힌다 */
  sidePanel: { label: string; callout: string; close: string; turned?: boolean };
  player: { label: string; chip: string; count: string; callout: string };
  expired: { label: string; tag: string; text: string; action: string; callout: string };
  courses: { label: string; names: [string, string, string]; shown: string; hidden: string };
  settings: string;
  settingsMenu: { label: string; callout: string };
  syncMenu: { label: string; item: string };
  language: { label: string; row: string; value: string; callout: string };
  refresh: { label: string; callout: string };
  contact: { label: string; title: string; kakao: string; newTab: string; email: string };
  calendar: { row: string; login: string; logout: string; loginLabel: string; logoutLabel: string };
}

export const drawingMessages: Record<SiteLang, DrawingMessages> = {
  'ko-KR': {
    launcher: { label: 'LMS 화면 오른쪽 아래에 있는 돋부기 버튼의 위치', callout: '돋부기 버튼' },
    sidePanel: { label: 'LMS 화면 오른쪽에 열린 사이드 패널과 손잡이', callout: '손잡이', close: '닫기' },
    player: {
      label: 'LMS 왼쪽 메뉴 아래에 있는 플레이어 버튼의 위치',
      chip: '돋부기 플레이어',
      count: '3개',
      callout: '플레이어 버튼',
    },
    expired: {
      label: 'LMS 화면 오른쪽 아래, 돋부기 버튼 위에 나오는 로그인 만료 알림',
      tag: '만료',
      text: '캘린더 로그인',
      action: '다시 로그인',
      callout: '만료 알림',
    },
    courses: {
      label: '과목마다 대시보드 표시 여부를 고르는 체크 상자',
      names: ['데이터베이스', '자료구조', '취업 특강'],
      shown: '표시',
      hidden: '표시 안 함',
    },
    settings: '설정',
    settingsMenu: { label: '대시보드 오른쪽 위의 메뉴에서 설정을 고르는 화면', callout: '설정' },
    syncMenu: { label: '⋯ 메뉴에 있는 캘린더 동기화의 위치', item: '캘린더 동기화' },
    language: { label: '설정에서 언어를 고르는 화면', row: '언어', value: '한국어', callout: '언어 선택' },
    refresh: { label: '대시보드 위쪽에 있는 새로고침 버튼의 위치', callout: '새로고침' },
    contact: {
      label: '설정에서 문의하기를 펼친 화면',
      title: '문의하기',
      kakao: '카카오톡 오픈채팅',
      newTab: '새 탭',
      email: '이메일',
    },
    calendar: {
      row: 'Google Calendar 연동',
      login: '로그인',
      logout: '로그아웃',
      loginLabel: '설정에서 Google Calendar 연동의 로그인 위치',
      logoutLabel: '설정에서 Google Calendar 연동의 로그아웃 위치',
    },
  },
  'en-US': {
    launcher: { label: 'Where the Dotboogi button is, at the bottom right of the LMS', callout: 'Dotboogi button' },
    sidePanel: {
      label: 'The side panel open on the right of the LMS, with its handle',
      callout: 'Handle',
      close: 'Close',
      turned: true,
    },
    player: {
      label: 'Where the player button is, at the bottom of the left menu of the LMS',
      chip: 'Dotboogi player',
      count: '3',
      callout: 'Player button',
    },
    expired: {
      label: 'The sign-in expiry notice above the Dotboogi button, at the bottom right of the LMS',
      tag: 'Expired',
      text: 'Calendar login',
      action: 'Log in again',
      callout: 'Expiry notice',
    },
    courses: {
      label: 'Check boxes that choose which courses appear on the dashboard',
      names: ['Database', 'Data Structures', 'Career Seminar'],
      shown: 'Shown',
      hidden: 'Not shown',
    },
    settings: 'Settings',
    settingsMenu: { label: 'Choosing Settings from the menu at the top right of the dashboard', callout: 'Settings' },
    syncMenu: { label: 'Where calendar sync is in the ⋯ menu', item: 'Sync calendar' },
    language: { label: 'Choosing a language in Settings', row: 'Language', value: 'English', callout: 'Pick one' },
    refresh: { label: 'Where the refresh button is, at the top of the dashboard', callout: 'Refresh' },
    contact: {
      label: 'Settings with Contact Us expanded',
      title: 'Contact Us',
      kakao: 'KakaoTalk open chat',
      newTab: 'New tab',
      email: 'Email',
    },
    calendar: {
      row: 'Google Calendar Sync',
      login: 'Log In',
      logout: 'Log Out',
      loginLabel: 'Where to log in to Google Calendar Sync in Settings',
      logoutLabel: 'Where to log out of Google Calendar Sync in Settings',
    },
  },
  'ja-JP': {
    launcher: { label: 'LMS画面の右下にあるDotboogiボタンの位置', callout: 'Dotboogiボタン' },
    sidePanel: { label: 'LMS画面の右側に開いたサイドパネルと取っ手', callout: '取っ手', close: '閉じる' },
    player: {
      label: 'LMSの左メニューの下にあるプレーヤーボタンの位置',
      chip: 'Dotboogiプレーヤー',
      count: '3件',
      callout: 'プレーヤーボタン',
    },
    expired: {
      label: 'LMS画面の右下、Dotboogiボタンの上に出るログイン期限切れの通知',
      tag: '期限切れ',
      text: 'カレンダー',
      action: '再ログイン',
      callout: '期限切れ通知',
    },
    courses: {
      label: '科目ごとにダッシュボードへの表示を選ぶチェックボックス',
      names: ['データベース', 'データ構造', '就職特別講座'],
      shown: '表示',
      hidden: '表示しない',
    },
    settings: '設定',
    settingsMenu: { label: 'ダッシュボード右上のメニューから設定を選ぶ画面', callout: '設定' },
    syncMenu: { label: '⋯ メニューにあるカレンダー同期の位置', item: 'カレンダー同期' },
    language: { label: '設定で言語を選ぶ画面', row: '言語', value: '日本語', callout: '言語を選択' },
    refresh: { label: 'ダッシュボード上部にある更新ボタンの位置', callout: '更新' },
    contact: {
      label: '設定でお問い合わせを開いた画面',
      title: 'お問い合わせ',
      kakao: 'KakaoTalkオープンチャット',
      newTab: '新しいタブ',
      email: 'メール',
    },
    calendar: {
      row: 'Google Calendar 連携',
      login: 'ログイン',
      logout: 'ログアウト',
      loginLabel: '設定にある Google Calendar 連携のログインの位置',
      logoutLabel: '設定にある Google Calendar 連携のログアウトの位置',
    },
  },
  'zh-CN': {
    launcher: { label: 'Dotboogi 按钮在 LMS 页面右下角的位置', callout: 'Dotboogi 按钮' },
    sidePanel: { label: 'LMS 页面右侧打开的侧边栏和拉手', callout: '拉手', close: '关闭' },
    player: {
      label: '播放器按钮在 LMS 左侧菜单下方的位置',
      chip: 'Dotboogi 播放器',
      count: '3个',
      callout: '播放器按钮',
    },
    expired: {
      label: 'LMS 页面右下角、Dotboogi 按钮上方出现的登录过期通知',
      tag: '已过期',
      text: '日历登录',
      action: '重新登录',
      callout: '过期通知',
    },
    courses: {
      label: '逐门选择是否在仪表盘中显示课程的复选框',
      names: ['数据库', '数据结构', '就业特别讲座'],
      shown: '显示',
      hidden: '不显示',
    },
    settings: '设置',
    settingsMenu: { label: '从仪表盘右上角的菜单中选择设置', callout: '设置' },
    syncMenu: { label: '⋯ 菜单中日历同步的位置', item: '同步日历' },
    language: { label: '在设置中选择语言', row: '语言', value: '中文', callout: '选择语言' },
    refresh: { label: '刷新按钮在仪表盘上方的位置', callout: '刷新' },
    contact: {
      label: '在设置中展开联系我们',
      title: '联系我们',
      kakao: 'KakaoTalk 开放聊天',
      newTab: '新标签页',
      email: '邮箱',
    },
    calendar: {
      row: 'Google Calendar 同步',
      login: '登录',
      logout: '退出登录',
      loginLabel: '设置中 Google Calendar 同步的登录位置',
      logoutLabel: '设置中 Google Calendar 同步的退出登录位置',
    },
  },
};
