"use client";

import {
  closestCenter,
  DndContext,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import { arrayMove, SortableContext, sortableKeyboardCoordinates, useSortable, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { GripVerticalIcon } from "lucide-react";
import { cn } from "@/lib/utils";

function Item({ id, children, bolehSeret }: { id: string; children: React.ReactNode; bolehSeret: boolean }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging, isOver, setActivatorNodeRef } = useSortable({ id, disabled: !bolehSeret });
  return (
    <li
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      className={cn("flex items-center gap-2 border-t-2 border-transparent bg-background", isOver && !isDragging && "border-primary", isDragging && "relative z-10 shadow-md")}
    >
      {bolehSeret ? (
        <button
          type="button"
          ref={setActivatorNodeRef}
          {...attributes}
          {...listeners}
          aria-label="Seret untuk mengubah urutan"
          className="inline-flex size-11 shrink-0 cursor-grab touch-none items-center justify-center rounded-sm text-text-muted hover:bg-muted active:cursor-grabbing"
        >
          <GripVerticalIcon className="size-5" />
        </button>
      ) : null}
      <div className="min-w-0 flex-1">{children}</div>
    </li>
  );
}

/** Daftar dengan drag & drop di dalam satu daftar (FR-KON-005, FR-KON-007). */
export function DaftarUrut<T extends { id: string }>({
  item,
  onUbah,
  render,
  bolehSeret = true,
  className,
}: {
  item: T[];
  onUbah: (baru: T[]) => void;
  render: (x: T, i: number) => React.ReactNode;
  bolehSeret?: boolean;
  className?: string;
}) {
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 4 } }), useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }));
  const akhir = (e: DragEndEvent) => {
    if (!e.over || e.active.id === e.over.id) return;
    const dari = item.findIndex((x) => x.id === e.active.id);
    const ke = item.findIndex((x) => x.id === e.over!.id);
    onUbah(arrayMove(item, dari, ke));
  };
  return (
    <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={akhir}>
      <SortableContext items={item.map((x) => x.id)} strategy={verticalListSortingStrategy}>
        <ul className={cn("flex flex-col divide-y divide-border", className)}>
          {item.map((x, i) => (
            <Item key={x.id} id={x.id} bolehSeret={bolehSeret}>
              {render(x, i)}
            </Item>
          ))}
        </ul>
      </SortableContext>
    </DndContext>
  );
}
