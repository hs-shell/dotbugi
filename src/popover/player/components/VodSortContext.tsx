import type { ReactNode } from 'react';
import {
  DndContext,
  closestCenter,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
  type Modifier,
} from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';

import type { Vod } from '@/types';

import { vodSortId } from '../hooks/usePlaylist';

interface VodSortContextProps {
  vods: Vod[];
  onDragEnd: (event: DragEndEvent) => void;
  children: ReactNode;
}

// 옆으로 끌리면 목록이 가로로 스크롤된다
const verticalOnly: Modifier = ({ transform }) => ({ ...transform, x: 0 });
const AUTO_SCROLL = { threshold: { x: 0, y: 0.2 } };

export default function VodSortContext({ vods, onDragEnd, children }: VodSortContextProps) {
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        delay: 100,
        tolerance: 5,
      },
    })
  );

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      modifiers={[verticalOnly]}
      autoScroll={AUTO_SCROLL}
      onDragEnd={onDragEnd}
    >
      <SortableContext items={vods.map(vodSortId)} strategy={verticalListSortingStrategy}>
        {children}
      </SortableContext>
    </DndContext>
  );
}
