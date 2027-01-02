import { Ellipsis } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

const ITEM = 'h-[44px] cursor-pointer rounded-none px-[14px] text-[14px] focus:bg-[#efe9e0] focus:text-[#26211c]';

interface MoreMenuProps {
  isCalendarConnected: boolean;
  onLogin: () => void;
  onSync: () => void;
  onOpenSettings: () => void;
}

export default function MoreMenu({ isCalendarConnected, onLogin, onSync, onOpenSettings }: MoreMenuProps) {
  const { t } = useTranslation(['dashboard', 'common']);
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          aria-label={t('header.more')}
          title={t('header.more')}
          className="flex h-[44px] w-[40px] cursor-pointer items-center justify-center"
        >
          <Ellipsis aria-hidden size={18} strokeWidth={2.4} />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="end"
        sideOffset={0}
        className="min-w-[148px] rounded-none border-[#26211c] bg-white p-0 text-[#26211c] motion-reduce:animate-none"
      >
        <DropdownMenuItem onClick={isCalendarConnected ? onSync : onLogin} className={ITEM}>
          {t(isCalendarConnected ? 'header.sync' : 'common:notice.calendarLogin')}
        </DropdownMenuItem>
        <DropdownMenuItem onClick={onOpenSettings} className={`${ITEM} border-t border-[#d8d2ca]`}>
          {t('header.settings')}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
