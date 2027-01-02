import DefaultTheme from 'vitepress/theme';

import Layout from './Layout.vue';
import './base.css';
import './content.css';

export default {
  extends: DefaultTheme,
  Layout,
};
