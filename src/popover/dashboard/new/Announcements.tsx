import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { useAnnouncements } from '@/hooks/useAnnouncements';
import { useStorageFlag } from '@/hooks/useStorageFlag';
import { announcementAge, recentAnnouncements, SHOW_ANNOUNCEMENTS_KEY } from '@/lib/announcements';

import LmsLink from './LmsLink';

interface AnnouncementsProps {
  courseIds: string[];
  now: Date;
}

/** 목록 맨 위의 공지 한 줄. 누르면 최근 7일 공지를 펼친다 */
export default function Announcements({ courseIds, now }: AnnouncementsProps) {
  const { t, i18n } = useTranslation('dashboard');
  const [open, setOpen] = useState(false);
  const show = useStorageFlag(SHOW_ANNOUNCEMENTS_KEY, true);
  const recent = recentAnnouncements(useAnnouncements(), now).filter((a) => courseIds.includes(a.courseId));
  if (!show || recent.length === 0) return null;

  const dayText = new Intl.RelativeTimeFormat(i18n.language, { numeric: 'auto' });
  return (
    <section className={`shrink-0 border-b border-[#d8d2ca] text-[12px] ${open ? 'pb-[6px]' : ''}`}>
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((prev) => !prev)}
        className="flex h-[32px] w-full cursor-pointer items-center justify-between gap-[8px] px-[16px] text-left"
      >
        <span className="min-w-0 truncate">
          <b>{t('announcements.count', { count: recent.length })}</b>
          <span className="ml-[8px] text-[#625a52]">{open ? t('announcements.period') : recent[0].courseTitle}</span>
          {!open && <span className="ml-[6px]">{recent[0].title}</span>}
        </span>
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          className="h-[14px] w-[14px] shrink-0"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d={open ? 'm18 15-6-6-6 6' : 'm6 9 6 6 6-6'} />
        </svg>
      </button>
      {open &&
        recent.map((announcement) => (
          <LmsLink
            key={announcement.url}
            url={announcement.url}
            className="grid cursor-pointer grid-cols-[72px_minmax(0,1fr)_auto] items-baseline gap-[8px] px-[16px] py-[4px] text-[#26211c] no-underline hover:bg-[#f5f1ec]"
          >
            <span className="truncate text-[#625a52]">{announcement.courseTitle}</span>
            <span className="line-clamp-2 font-bold">{announcement.title}</span>
            <span className="text-[#625a52]">{dayText.format(-announcementAge(announcement, now), 'day')}</span>
          </LmsLink>
        ))}
    </section>
  );
}
