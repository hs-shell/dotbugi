import type { SiteLang } from './paths';

export interface WelcomeMessages {
  title: string;
  lead: string;
  openLms: string;
  guide: string;
}

export const welcomeMessages: Record<SiteLang, WelcomeMessages> = {
  'ko-KR': {
    title: '설치 완료',
    lead: 'LMS에 로그인하고 오른쪽 아래의 돋부기 버튼을 누르세요.',
    openLms: 'LMS 열기',
    guide: '사용법 보기',
  },
  'en-US': {
    title: 'Installation complete',
    lead: 'Log in to the LMS and click the Dotboogi button at the bottom right.',
    openLms: 'Open LMS',
    guide: 'Read the guide',
  },
  'ja-JP': {
    title: 'インストール完了',
    lead: 'LMSにログインして、右下のDotboogiボタンを押してください。',
    openLms: 'LMSを開く',
    guide: '使い方を見る',
  },
  'zh-CN': {
    title: '安装完成',
    lead: '登录 LMS，然后点击右下角的 Dotboogi 按钮。',
    openLms: '打开 LMS',
    guide: '查看使用方法',
  },
};
