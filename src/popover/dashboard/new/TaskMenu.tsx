import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuSeparator,
  ContextMenuTrigger,
} from '@/components/ui/context-menu';

const ITEM =
  'h-[40px] cursor-pointer whitespace-nowrap rounded-none px-[12px] text-[13px] focus:bg-[#efe9e0] focus:text-[#26211c]';

interface TaskMenuProps {
  onHide: () => void;
  /** 영상이 있는 줄에만 주는 다운로드(받는 중에는 취소) 항목 */
  download?: { label: string; onSelect: () => void };
  children: ReactNode;
}

/** 줄의 우클릭 메뉴. 실수로 숨기지 않도록 숨기기는 여기에만 둔다 */
export default function TaskMenu({ onHide, download, children }: TaskMenuProps) {
  const { t } = useTranslation('common');
  return (
    <ContextMenu>
      <ContextMenuTrigger asChild>
        <div className="data-[state=open]:bg-[#efe9e0]">{children}</div>
      </ContextMenuTrigger>
      <ContextMenuContent className="min-w-[148px] rounded-none border-[#26211c] bg-white p-0 text-[#26211c] shadow-[0_4px_14px_rgba(38,33,28,0.18)] motion-reduce:animate-none">
        {download && (
          <>
            <ContextMenuItem onClick={download.onSelect} className={ITEM}>
              {download.label}
            </ContextMenuItem>
            <ContextMenuSeparator className="m-0 bg-[#d8d2ca]" />
          </>
        )}
        <ContextMenuItem onClick={onHide} className={ITEM}>
          {t('hide.task')}
        </ContextMenuItem>
      </ContextMenuContent>
    </ContextMenu>
  );
}
