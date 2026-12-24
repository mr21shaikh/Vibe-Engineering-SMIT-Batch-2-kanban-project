"use client";

import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { GripVertical, Trash2 } from "lucide-react";
import { Card, ColumnAccent, getInitials } from "@/lib/kanban";

interface KanbanCardProps {
  card: Card;
  accent: ColumnAccent;
  onDelete?: () => void;
  isOverlay?: boolean;
}

const AVATAR_ACCENT: Record<ColumnAccent, string> = {
  indigo:
    "bg-indigo-600/12 text-indigo-700 ring-indigo-600/20 dark:bg-indigo-500/20 dark:text-indigo-300 dark:ring-indigo-400/30",
  amber:
    "bg-amber-600/12 text-amber-800 ring-amber-600/20 dark:bg-amber-500/20 dark:text-amber-300 dark:ring-amber-400/30",
  emerald:
    "bg-emerald-600/12 text-emerald-700 ring-emerald-600/20 dark:bg-emerald-500/20 dark:text-emerald-300 dark:ring-emerald-400/30",
};

export function KanbanCard({
  card,
  accent,
  onDelete,
  isOverlay = false,
}: KanbanCardProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: card.id,
    disabled: isOverlay,
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <article
      ref={setNodeRef}
      style={style}
      data-testid={`card-${card.id}`}
      onPointerDown={(e) => listeners?.onPointerDown?.(e)}
      className={[
        "group relative rounded-xl border p-3.5 select-none transition-all duration-150",
        "bg-white border-slate-200/90 shadow-xs hover:border-slate-300 hover:shadow-md",
        "dark:bg-[#161F33] dark:border-slate-700/70 dark:hover:border-slate-600 dark:hover:shadow-lg dark:hover:shadow-black/30",
        "cursor-grab active:cursor-grabbing",
        isDragging ? "opacity-35 ring-2 ring-indigo-500/40" : "",
        isOverlay
          ? "rotate-1 scale-[1.02] shadow-2xl ring-2 ring-indigo-500 dark:ring-indigo-400"
          : "",
      ].join(" ")}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-start gap-1.5 min-w-0">
          <button
            type="button"
            {...attributes}
            {...listeners}
            aria-label={`Drag card ${card.title}`}
            className="mt-0.5 shrink-0 rounded text-slate-300 hover:text-slate-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 dark:text-slate-600 dark:hover:text-slate-400 cursor-grab active:cursor-grabbing transition-colors"
          >
            <GripVertical className="h-4 w-4" aria-hidden="true" />
          </button>
          <h3 className="text-sm font-semibold leading-snug text-slate-900 dark:text-slate-100 break-words">
            {card.title}
          </h3>
        </div>
        {onDelete && (
          <button
            type="button"
            onPointerDown={(e) => e.stopPropagation()}
            onClick={(e) => {
              e.stopPropagation();
              onDelete();
            }}
            aria-label={`Delete card ${card.title}`}
            className="shrink-0 rounded-md p-1 text-slate-400 opacity-75 hover:bg-rose-50 hover:text-rose-600 hover:opacity-100 focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 dark:text-slate-500 dark:hover:bg-rose-500/15 dark:hover:text-rose-400 transition-colors"
          >
            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        )}
      </div>

      {card.details && (
        <p className="mt-2 pl-5.5 text-xs leading-relaxed text-slate-600 dark:text-slate-400 break-words">
          {card.details}
        </p>
      )}

      <div className="mt-3 pl-5.5 flex items-center gap-2">
        <span
          className={`inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[10px] font-bold ring-1 ring-inset ${AVATAR_ACCENT[accent]}`}
          aria-hidden="true"
        >
          {getInitials(card.assignee)}
        </span>
        <span className="truncate text-xs font-medium text-slate-700 dark:text-slate-300">
          {card.assignee}
        </span>
      </div>
    </article>
  );
}
