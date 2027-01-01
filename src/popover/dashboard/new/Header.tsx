import { ListFilter, RotateCw, Search } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import MoreMenu from './MoreMenu';

export type MainScreen = 'list' | 'week';

interface HeaderProps {
  screen: MainScreen;
  onScreenChange: (screen: MainScreen) => void;
  onToggleSearch: () => void;
  filterOpen: boolean;
  filterActive: boolean;
  onToggleFilter: () => void;
  stale: boolean;
  refreshing: boolean;
  onRefresh: () => void;
  isCalendarConnected: boolean;
  onLogin: () => void;
  onSync: () => void;
  onOpenSettings: () => void;
}

const ICON_BUTTON = 'relative flex h-[44px] w-[40px] cursor-pointer items-center justify-center';

export default function Header(props: HeaderProps) {
  const { t } = useTranslation('dashboard');
  return (
    <header className="flex shrink-0 items-center justify-between pl-[16px] pr-[6px] pt-[8px]">
      <div role="group" aria-label={t('view.label')} className="flex gap-[14px]">
        {(['list', 'week'] as const).map((screen) => (
          <button
            key={screen}
            type="button"
            aria-pressed={props.screen === screen}
            onClick={() => props.onScreenChange(screen)}
            className={`dotbugi-text-button h-[44px] cursor-pointer whitespace-nowrap text-[19px] font-bold ${props.screen === screen ? 'text-[#26211c]' : 'text-[#756c63]'}`}
          >
            {t(`view.${screen}`)}
          </button>
        ))}
      </div>
      <div className="flex">
        <button type="button" aria-label={t('header.search')} onClick={props.onToggleSearch} className={ICON_BUTTON}>
          <Search aria-hidden size={18} strokeWidth={1.8} />
        </button>
        <button
          type="button"
          aria-label={t('header.filter')}
          title={t('header.filter')}
          aria-expanded={props.filterOpen}
          onClick={props.onToggleFilter}
          className={ICON_BUTTON}
        >
          <span
            className={`flex h-[30px] w-[30px] items-center justify-center ${props.filterActive ? 'bg-[#7b2f31] text-white' : ''}`}
          >
            <ListFilter aria-hidden size={18} strokeWidth={1.8} />
          </span>
        </button>
        <button
          type="button"
          aria-label={t('header.refresh')}
          title={t('header.refresh')}
          aria-busy={props.refreshing}
          onClick={props.onRefresh}
          className={ICON_BUTTON}
        >
          <RotateCw
            aria-hidden
            size={18}
            strokeWidth={1.8}
            className={props.refreshing ? 'animate-spin motion-reduce:animate-none' : ''}
          />
          {props.stale && !props.refreshing && (
            <span data-stale className="absolute right-[8px] top-[10px] h-[8px] w-[8px] rounded-full bg-red-500" />
          )}
        </button>
        <MoreMenu
          isCalendarConnected={props.isCalendarConnected}
          onLogin={props.onLogin}
          onSync={props.onSync}
          onOpenSettings={props.onOpenSettings}
        />
      </div>
    </header>
  );
}
