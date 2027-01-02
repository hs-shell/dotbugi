import { defineConfig } from 'vitepress';

export default defineConfig({
  title: '돋부기',
  base: '/dotboogi/',
  description: '돋부기 사용 가이드 및 업데이트 내역',
  // 디자인이 밝은 화면 하나라 시스템 설정과 무관하게 항상 밝게 보여준다
  appearance: false,

  head: [
    ['link', { rel: 'icon', href: '/dotboogi/favicon.png', type: 'image/png' }],
    [
      'link',
      {
        rel: 'stylesheet',
        href: 'https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/static/pretendard-jp.min.css',
      },
    ],
  ],

  locales: {
    root: {
      label: '한국어',
      lang: 'ko-KR',
      // 한글 제목에만 쓰는 글꼴이라 ko 로케일에서만 불러온다
      head: [
        ['link', { rel: 'stylesheet', href: 'https://fonts.googleapis.com/css2?family=Black+Han+Sans&display=swap' }],
      ],
    },
    en: {
      label: 'English',
      lang: 'en-US',
      title: 'Dotboogi',
    },
    ja: {
      label: '日本語',
      lang: 'ja-JP',
      title: 'Dotboogi',
      head: [
        [
          'link',
          {
            rel: 'stylesheet',
            href: 'https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+JP:wght@400;500;600;700&display=swap',
          },
        ],
      ],
    },
    zh: {
      label: '中文',
      lang: 'zh-CN',
      title: 'Dotboogi',
      // Pretendard JP 에는 간체자가 많이 빠져 있어 다른 글꼴과 섞인다
      head: [
        [
          'link',
          {
            rel: 'stylesheet',
            href: 'https://fonts.googleapis.com/css2?family=Noto+Sans+SC:wght@400..900&display=swap',
          },
        ],
      ],
    },
  },
});
