import type { Theme } from 'vitepress';
import DefaultTheme from 'vitepress/theme';
import CalendarSettingDrawing from './drawings/CalendarSettingDrawing.vue';
import ContactDrawing from './drawings/ContactDrawing.vue';
import CoursePickerDrawing from './drawings/CoursePickerDrawing.vue';
import DashboardDrawing from './drawings/DashboardDrawing.vue';
import ExpiredDrawing from './drawings/ExpiredDrawing.vue';
import LanguageDrawing from './drawings/LanguageDrawing.vue';
import LauncherDrawing from './drawings/LauncherDrawing.vue';
import MenuDrawing from './drawings/MenuDrawing.vue';
import PlayerButtonDrawing from './drawings/PlayerButtonDrawing.vue';
import PlayerDrawing from './drawings/PlayerDrawing.vue';
import RefreshDrawing from './drawings/RefreshDrawing.vue';
import SidePanelDrawing from './drawings/SidePanelDrawing.vue';
import HomeLanding from './HomeLanding.vue';
import Layout from './Layout.vue';
import StatusTag from './StatusTag.vue';
import './custom.css';
import './guide.css';

const globalComponents = {
  HomeLanding,
  StatusTag,
  CalendarSettingDrawing,
  ContactDrawing,
  CoursePickerDrawing,
  DashboardDrawing,
  ExpiredDrawing,
  LanguageDrawing,
  LauncherDrawing,
  MenuDrawing,
  PlayerButtonDrawing,
  PlayerDrawing,
  RefreshDrawing,
  SidePanelDrawing,
};

export default {
  extends: DefaultTheme,
  Layout,
  enhanceApp({ app }) {
    Object.entries(globalComponents).forEach(([name, component]) => app.component(name, component));
  },
} satisfies Theme;
