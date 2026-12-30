import type { ReactNode } from 'react';
import { DndContext, closestCenter, PointerSensor, useSensor, useSensors, DragEndEvent } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';

import type { Vod } from '@/types';

import { vodSortId } from '../hooks/usePlaylist';

interface VodSortContextProps {
  vods: Vod[];
  onDragEnd: (event: DragEndEvent) => void;
  children: ReactNode;
}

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
    <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEnd}>
      <SortableContext items={vods.map(vodSortId)} strategy={verticalListSortingStrategy}>
        {children}
      </SortableContext>
    </DndContext>
  );
}
