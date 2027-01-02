---
layout: home
markdownStyles: false

head:
  - - script
    - {}
    - |
      if (!sessionStorage.getItem('lang-redirected')) {
        const lang = navigator.language?.toLowerCase() || '';
        const base = '/dotboogi/';
        const map = { en: 'en/', ja: 'ja/', zh: 'zh/' };
        const match = Object.entries(map).find(([k]) => lang.startsWith(k));
        if (lang && !lang.startsWith('ko')) {
          sessionStorage.setItem('lang-redirected', '1');
          window.location.replace(base + (match ? match[1] : map.en));
        }
      }
---

<HomeLanding />
