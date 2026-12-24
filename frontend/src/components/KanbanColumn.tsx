"use client";

import { useState } from "react";
import { useDroppable } from "@dnd-kit/core";
import {
  SortableContext,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { Check, Pencil, Plus, X } from "lucide-react";
import { Column, ColumnAccent, NewCardInput } from "@/lib/kanban";
import { KanbanCard } from "./KanbanCard";

interface KanbanColumnProps {
  column: Column;
  onRename: (columnId: string, title: string) => void;
  onAddCard: (columnId: string, input: NewCardInput) => void;
  onDeleteCard: (columnId: string, cardId: string) => void;
}

const ACCENT_STYLES: Record<
  ColumnAccent,
  { bar: string; badge: string; ring: string }
> = {
  indigo: {
    bar: "bg-indigo-600 dark:bg-indigo-500",
    badge:
      "bg-indigo-50 text-indigo-700 border-indigo-200 dark:bg-indigo-500/15 dark:text-indigo-300 dark:border-indigo-500/30",
    ring: "ring-indigo-500/40 bg-indigo-50/40 dark:bg-indigo-950/20",
  },
  amber: {
    bar: "bg-amber-500 dark:bg-amber-400",
    badge:
      "bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-500/15 dark:text-amber-300 dark:border-amber-500/30",
    ring: "ring-amber-500/40 bg-amber-50/40 dark:bg-amber-950/20",
  },
  emerald: {
    bar: "bg-emerald-600 dark:bg-emerald-500",
    badge:
      "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-500/30",
    ring: "ring-emerald-500/40 bg-emerald-50/40 dark:bg-emerald-950/20",
  },
};

export function KanbanColumn({
  column,
  onRename,
  onAddCard,
  onDeleteCard,
}: KanbanColumnProps) {
  const { setNodeRef, isOver } = useDroppable({ id: column.id });
  const [isEditingTitle, setIsEditingTitle] = useState(false);
  const [titleDraft, setTitleDraft] = useState(column.title);

  const [isAddingCard, setIsAddingCard] = useState(false);
  const [cardTitle, setCardTitle] = useState("");
  const [cardDetails, setCardDetails] = useState("");
  const [cardAssignee, setCardAssignee] = useState("");

  const accent = ACCENT_STYLES[column.accent];

  function commitTitle() {
    if (titleDraft.trim()) {
      onRename(column.id, titleDraft);
    } else {
      setTitleDraft(column.title);
    }
    setIsEditingTitle(false);
  }

  function handleAddSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!cardTitle.trim() || !cardAssignee.trim()) return;
    onAddCard(column.id, {
      title: cardTitle,
      details: cardDetails,
      assignee: cardAssignee,
    });
    setCardTitle("");
    setCardDetails("");
    setCardAssignee("");
    setIsAddingCard(false);
  }

  function cancelAdd() {
    setCardTitle("");
    setCardDetails("");
    setCardAssignee("");
    setIsAddingCard(false);
  }

  return (
    <section
      ref={setNodeRef}
      data-testid={`column-${column.id}`}
      aria-label={column.title}
      className={[
        "flex flex-col rounded-2xl border overflow-hidden transition-all duration-150",
        "bg-white/90 border-slate-200/90 shadow-xs",
        "dark:bg-[#101729]/95 dark:border-slate-800",
        isOver ? `ring-2 ${accent.ring}` : "",
      ].join(" ")}
    >
      <div className={`h-1.5 w-full ${accent.bar}`} />

      <header className="flex items-center justify-between gap-2 px-4 pt-3.5 pb-2.5">
        {isEditingTitle ? (
          <div className="flex flex-1 items-center gap-1.5">
            <input
              type="text"
              value={titleDraft}
              onChange={(e) => setTitleDraft(e.target.value)}
              onBlur={commitTitle}
              onKeyDown={(e) => {
                if (e.key === "Enter") commitTitle();
                if (e.key === "Escape") {
                  setTitleDraft(column.title);
                  setIsEditingTitle(false);
                }
              }}
              autoFocus
              aria-label={`Edit title for ${column.title}`}
              className="w-full rounded-lg border border-indigo-400 bg-white px-2.5 py-1 text-sm font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:border-indigo-500 dark:bg-[#161F33] dark:text-slate-100"
            />
            <button
              type="button"
              onMouseDown={(e) => e.preventDefault()}
              onClick={commitTitle}
              aria-label="Save column title"
              className="rounded-md p-1 text-emerald-600 hover:bg-emerald-50 dark:text-emerald-400 dark:hover:bg-emerald-500/15"
            >
              <Check className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        ) : (
          <div className="flex min-w-0 flex-1 items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setTitleDraft(column.title);
                setIsEditingTitle(true);
              }}
              aria-label={`Rename column ${column.title}`}
              className="group/title flex min-w-0 items-center gap-1.5 rounded-md px-1 py-0.5 text-left hover:bg-slate-100 dark:hover:bg-slate-800/70 transition-colors"
            >
              <h2 className="truncate text-sm font-bold tracking-tight text-slate-900 dark:text-slate-100">
                {column.title}
              </h2>
              <Pencil
                className="h-3 w-3 shrink-0 text-slate-400 opacity-0 group-hover/title:opacity-100 transition-opacity"
                aria-hidden="true"
              />
            </button>
          </div>
        )}

        <span
          data-testid={`count-${column.id}`}
          className={`shrink-0 rounded-full border px-2 py-0.5 text-xs font-semibold tabular-nums ${accent.badge}`}
        >
          {column.cards.length}
        </span>
      </header>

      <div className="flex flex-1 flex-col gap-2.5 px-3 pb-3 min-h-[160px]">
        <SortableContext
          items={column.cards.map((c) => c.id)}
          strategy={verticalListSortingStrategy}
        >
          {column.cards.length === 0 ? (
            <div className="flex flex-1 items-center justify-center rounded-xl border border-dashed border-slate-200 dark:border-slate-700/80 p-4 text-xs font-medium text-slate-400 dark:text-slate-500">
              Drop cards here
            </div>
          ) : (
            column.cards.map((card) => (
              <KanbanCard
                key={card.id}
                card={card}
                accent={column.accent}
                onDelete={() => onDeleteCard(column.id, card.id)}
              />
            ))
          )}
        </SortableContext>
      </div>

      <footer className="border-t border-slate-100 dark:border-slate-800/80 p-3">
        {isAddingCard ? (
          <form onSubmit={handleAddSubmit} className="space-y-2.5">
            <input
              type="text"
              placeholder="Card title"
              value={cardTitle}
              onChange={(e) => setCardTitle(e.target.value)}
              autoFocus
              required
              aria-label="Card title"
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-[#161F33] dark:text-slate-100 dark:placeholder:text-slate-500"
            />
            <textarea
              placeholder="Details"
              value={cardDetails}
              onChange={(e) => setCardDetails(e.target.value)}
              rows={2}
              aria-label="Card details"
              className="w-full resize-none rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-[#161F33] dark:text-slate-100 dark:placeholder:text-slate-500"
            />
            <input
              type="text"
              placeholder="Responsible person"
              value={cardAssignee}
              onChange={(e) => setCardAssignee(e.target.value)}
              required
              aria-label="Responsible person"
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-[#161F33] dark:text-slate-100 dark:placeholder:text-slate-500"
            />
            <div className="flex items-center justify-end gap-1.5 pt-0.5">
              <button
                type="button"
                onClick={cancelAdd}
                aria-label="Cancel adding card"
                className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800 transition-colors"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
                Cancel
              </button>
              <button
                type="submit"
                className="inline-flex items-center gap-1 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white shadow-xs hover:bg-indigo-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 dark:bg-indigo-500 dark:hover:bg-indigo-400 transition-colors"
              >
                Add card
              </button>
            </div>
          </form>
        ) : (
          <button
            type="button"
            onClick={() => setIsAddingCard(true)}
            aria-label={`Add card to ${column.title}`}
            className="flex w-full items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-semibold text-slate-600 hover:bg-indigo-50 hover:text-indigo-700 dark:text-slate-400 dark:hover:bg-indigo-500/15 dark:hover:text-indigo-300 transition-colors"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            Add card
          </button>
        )}
      </footer>
    </section>
  );
}
