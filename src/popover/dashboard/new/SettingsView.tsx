import { useState } from 'react';
import { ChevronLeft } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import type { DeletableEvents } from '@/hooks/useCalendarDelete';
import type { DashboardData } from '@/hooks/useDashboard';
import { useStorageFlag } from '@/hooks/useStorageFlag';
import { changeLanguage, SUPPORTED_LANGUAGES } from '@/i18n';
import { saveShowAnnouncements, SHOW_ANNOUNCEMENTS_KEY } from '@/lib/announcements';
import { HIDE_POPUPS_KEY, saveHidePopups } from '@/lib/hidePopupsSetting';
import { downloadLogs } from '@/lib/logger';

import AutoRefreshRow from './AutoRefreshRow';
import CalendarDeleteRow from './CalendarDeleteRow';
import CalendarDeleteView from './CalendarDeleteView';
import DesignRadios from './DesignRadios';
import PlaceRadios from './PlaceRadios';
import SettingsRow, { ROW_CLASS } from './SettingsRow';
import StarBanner from './StarBanner';
import SwitchRow from './SwitchRow';

const CONTACT_EMAIL = 'hsu.dotbugi@gmail.com';
const KAKAO_LINK = 'https://open.kakao.com/o/sZBnxllh';
const CALENDAR_LINK = 'https://calendar.google.com/calendar';

const CONTACT_LINK =
  'dotbugi-text-button flex min-h-[36px] items-center justify-between gap-[8px] text-[13px] hover:underline';

export default function SettingsView({ data, onBack }: { data: DashboardData; onBack: () => void }) {
  const { t, i18n } = useTranslation(['dashboard', 'common']);
  const showAnnouncements = useStorageFlag(SHOW_ANNOUNCEMENTS_KEY, true);
  const hidePopups = useStorageFlag(HIDE_POPUPS_KEY, false);
  const [logSaved, setLogSaved] = useState(false);
  // 확인 화면을 연 시점의 목록. 화면에 보인 것만 지운다
  const [confirming, setConfirming] = useState<DeletableEvents | null>(null);
  const { calendar, autoRefreshMode, setAutoRefreshMode, hiddenTaskInfos, unhideTask } = data;

  if (confirming) {
    return (
      <CalendarDeleteView
        events={confirming}
        isDeleting={calendar.cleanup.isDeleting}
        onBack={() => setConfirming(null)}
        onConfirm={async (ids) => {
          if (await calendar.cleanup.remove(ids)) setConfirming(null);
        }}
      />
    );
  }

  return (
    <>
      <header className="flex shrink-0 items-center gap-[4px] pl-[6px] pr-[16px] pt-[8px]">
        <button
          type="button"
          aria-label={t('settings.back')}
          onClick={onBack}
          className="flex h-[44px] w-[40px] cursor-pointer items-center justify-center"
        >
          <ChevronLeft aria-hidden size={20} strokeWidth={1.8} />
        </button>
        <h1 className="m-0 text-[19px] font-bold leading-[1.4]">{t('settings.title')}</h1>
      </header>
      <main className="min-h-0 flex-1 overflow-y-auto">
        <DesignRadios />
        <PlaceRadios />
        <AutoRefreshRow mode={autoRefreshMode} onChange={setAutoRefreshMode} />
        <SwitchRow label={t('settings.showAnnouncements')} on={showAnnouncements} onChange={saveShowAnnouncements} />
        <SwitchRow
          label={t('settings.hidePopups')}
          note={t('settings.hidePopupsNote')}
          on={hidePopups}
          onChange={saveHidePopups}
        />
        <SettingsRow
          label={t('common:language')}
          value={SUPPORTED_LANGUAGES.find((l) => l.code === i18n.language)?.label}
        >
          <div role="group" aria-label={t('common:language')} className="grid grid-cols-2 gap-[6px]">
            {SUPPORTED_LANGUAGES.map((lang) => (
              <button
                key={lang.code}
                type="button"
                aria-pressed={i18n.language === lang.code}
                onClick={() => changeLanguage(lang.code)}
                className={`h-[36px] cursor-pointer border px-[10px] text-left text-[13px] ${i18n.language === lang.code ? 'border-[#7b2f31] bg-[#7b2f31] font-bold text-white' : 'border-[#857c73]'}`}
              >
                {lang.label}
              </button>
            ))}
          </div>
        </SettingsRow>
        <div className={ROW_CLASS}>
          <a
            href={CALENDAR_LINK}
            target="_blank"
            rel="noopener noreferrer"
            className="dotbugi-text-button hover:underline"
          >
            {t('settings.calendar')}
          </a>
          <button
            type="button"
            onClick={calendar.isCalendarConnected ? calendar.handleCalendarLogout : calendar.handleCalendarLogin}
            className="dotbugi-text-button h-[44px] shrink-0 cursor-pointer text-[#625a52]"
          >
            {t(calendar.isCalendarConnected ? 'common:calendar.logout' : 'common:calendar.login')}
          </button>
        </div>
        {calendar.isCalendarConnected && <CalendarDeleteRow cleanup={calendar.cleanup} onOpen={setConfirming} />}
        {hiddenTaskInfos.length > 0 && (
          <SettingsRow label={t('common:hide.title')} value={t('done.count', { count: hiddenTaskInfos.length })}>
            {hiddenTaskInfos.map((task) => (
              <div key={task.url} className="flex min-h-[48px] items-center justify-between gap-[10px]">
                <span className="min-w-0">
                  <span className="block truncate text-[13px] font-bold">{task.title}</span>
                  <span className="block truncate text-[12px] text-[#625a52]">{task.courseTitle}</span>
                </span>
                <button
                  type="button"
                  onClick={() => unhideTask(task.url)}
                  className="dotbugi-text-button h-[36px] shrink-0 cursor-pointer text-[13px] text-[#7b2f31] underline underline-offset-[3px]"
                >
                  {t('settings.show')}
                </button>
              </div>
            ))}
          </SettingsRow>
        )}
        <SettingsRow label={t('common:contact')}>
          <a href={KAKAO_LINK} target="_blank" rel="noopener noreferrer" className={CONTACT_LINK}>
            <span className="font-bold">{t('settings.kakao')}</span>
            <span className="text-[#625a52]">{t('settings.newTab')}</span>
          </a>
          <a href={`mailto:${CONTACT_EMAIL}`} className={CONTACT_LINK}>
            <span className="font-bold">{t('settings.email')}</span>
            <span className="text-[#625a52]">{CONTACT_EMAIL}</span>
          </a>
        </SettingsRow>
        <button
          type="button"
          onClick={() => downloadLogs().then(() => setLogSaved(true))}
          className={`${ROW_CLASS} cursor-pointer border-b text-left`}
        >
          <span>{t('common:downloadLogs')}</span>
          <span role="status" className={logSaved ? 'text-[#1f5c36]' : 'text-[#625a52]'}>
            {t(logSaved ? 'settings.saved' : 'settings.zip')}
          </span>
        </button>
      </main>
      <StarBanner />
    </>
  );
}
