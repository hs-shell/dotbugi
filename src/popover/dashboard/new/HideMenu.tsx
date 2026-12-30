import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

import { ContextMenu, ContextMenuContent, ContextMenuItem, ContextMenuTrigger } from '@/components/ui/context-menu';

/** 실수로 숨기지 않도록 숨기기는 우클릭 메뉴에만 둔다 */
export default function HideMenu({ onHide, children }: { onHide: () => void; children: ReactNode }) {
  const { t } = useTranslation('common');
  return (
    <ContextMenu>
      <ContextMenuTrigger asChild>
        <div className="data-[state=open]:bg-[#efe9e0]">{children}</div>
      </ContextMenuTrigger>
      <ContextMenuContent className="w-[148px] rounded-none border-[#26211c] bg-white p-0 text-[#26211c] shadow-[0_4px_14px_rgba(38,33,28,0.18)] motion-reduce:animate-none">
        <ContextMenuItem
          onClick={onHide}
          className="h-[40px] cursor-pointer rounded-none px-[12px] text-[13px] focus:bg-[#efe9e0] focus:text-[#26211c]"
        >
          {t('hide.task')}
        </ContextMenuItem>
      </ContextMenuContent>
    </ContextMenu>
  );
}
