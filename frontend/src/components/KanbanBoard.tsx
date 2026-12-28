"use client";

import { useEffect, useState } from "react";
import {
  DndContext,
  DragEndEvent,
  DragOverEvent,
  DragOverlay,
  DragStartEvent,
  KeyboardSensor,
  PointerSensor,
  closestCorners,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import { sortableKeyboardCoordinates } from "@dnd-kit/sortable";
import { Layers, Moon, Sun } from "lucide-react";
import {
  Card,
  Column,
  ColumnAccent,
  INITIAL_COLUMNS,
  NewCardInput,
  addCard,
  deleteCard,
  findColumnByCardOrId,
  moveCard,
  renameColumn,
} from "@/lib/kanban";
import { KanbanCard } from "./KanbanCard";
import { KanbanColumn } from "./KanbanColumn";

interface KanbanBoardProps {
  columns?: Column[];
  onColumnsChange?: (columns: Column[]) => void;
}

export function KanbanBoard({
  columns: controlledColumns,
  onColumnsChange,
}: KanbanBoardProps) {
  const [localColumns, setLocalColumns] = useState<Column[]>(INITIAL_COLUMNS);
  const columns = controlledColumns ?? localColumns;
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const [activeDrag, setActiveDrag] = useState<{
    card: Card;
    accent: ColumnAccent;
  } | null>(null);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
  }, [theme]);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 5 },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const totalCards = columns.reduce((sum, col) => sum + col.cards.length, 0);

  function updateColumns(nextColumns: Column[]) {
    if (onColumnsChange) {
      onColumnsChange(nextColumns);
    } else {
      setLocalColumns(nextColumns);
    }
  }

  function handleRenameColumn(columnId: string, title: string) {
    updateColumns(renameColumn(columns, columnId, title));
  }

  function handleAddCard(columnId: string, input: NewCardInput) {
    updateColumns(addCard(columns, columnId, input));
  }

  function handleDeleteCard(columnId: string, cardId: string) {
    updateColumns(deleteCard(columns, columnId, cardId));
  }

  function handleDragStart(event: DragStartEvent) {
    const activeId = String(event.active.id);
    const col = findColumnByCardOrId(columns, activeId);
    const card = col?.cards.find((c) => c.id === activeId);
    if (col && card) {
      setActiveDrag({ card, accent: col.accent });
    }
  }

  function handleDragOver(event: DragOverEvent) {
    const { active, over } = event;
    if (!over) return;

    const activeId = String(active.id);
    const overId = String(over.id);

    const sourceCol = findColumnByCardOrId(columns, activeId);
    const targetCol = findColumnByCardOrId(columns, overId);
    if (!sourceCol || !targetCol || sourceCol.id === targetCol.id) return;
    updateColumns(moveCard(columns, activeId, overId));
  }

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    setActiveDrag(null);
    if (!over) return;

    const activeId = String(active.id);
    const overId = String(over.id);
    if (activeId !== overId) {
      updateColumns(moveCard(columns, activeId, overId));
    }
  }

  return (
    <div className="relative min-h-screen overflow-x-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
      >
        <div className="absolute -top-36 left-1/4 h-96 w-96 rounded-full bg-indigo-500/10 blur-3xl dark:bg-indigo-500/15" />
        <div className="absolute top-1/3 right-1/6 h-80 w-80 rounded-full bg-emerald-500/10 blur-3xl dark:bg-emerald-500/12" />
        <div className="absolute bottom-0 left-1/2 h-72 w-72 rounded-full bg-amber-500/10 blur-3xl dark:bg-amber-500/10" />
      </div>

      <header className="sticky top-0 z-20 border-b border-slate-200/80 bg-white/80 backdrop-blur-md dark:border-slate-800/90 dark:bg-[#0B1120]/85 transition-colors">
        <div className="mx-auto flex max-w-[1600px] items-center justify-between gap-4 px-4 py-3.5 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 via-indigo-500 to-emerald-500 text-white shadow-sm">
              <Layers className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <h1 className="text-lg font-bold tracking-tight text-slate-900 dark:text-white">
                Cadence
              </h1>
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Delivery Board
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden sm:flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50/80 px-3 py-1 text-xs font-medium text-slate-600 dark:border-slate-700/80 dark:bg-slate-800/60 dark:text-slate-300">
              <span className="h-2 w-2 rounded-full bg-emerald-500" />
              <span>5 columns</span>
              <span className="text-slate-300 dark:text-slate-600">/</span>
              <span data-testid="total-cards">{totalCards} cards</span>
            </div>

            <button
              type="button"
              onClick={() =>
                setTheme((prev) => (prev === "light" ? "dark" : "light"))
              }
              aria-label={
                theme === "light"
                  ? "Switch to Night mode"
                  : "Switch to Day mode"
              }
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 shadow-xs hover:border-indigo-300 hover:bg-indigo-50/60 hover:text-indigo-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 dark:border-slate-700 dark:bg-[#161F33] dark:text-slate-200 dark:hover:border-amber-400/50 dark:hover:bg-slate-800 transition-colors"
            >
              {theme === "light" ? (
                <>
                  <Moon className="h-4 w-4 text-indigo-600" aria-hidden="true" />
                  <span>Night mode</span>
                </>
              ) : (
                <>
                  <Sun className="h-4 w-4 text-amber-400" aria-hidden="true" />
                  <span>Day mode</span>
                </>
              )}
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1600px] px-4 py-6 sm:px-6 lg:px-8">
        <DndContext
          id="cadence-dnd-context"
          sensors={sensors}
          collisionDetection={closestCorners}
          onDragStart={handleDragStart}
          onDragOver={handleDragOver}
          onDragEnd={handleDragEnd}
        >
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-5 items-start">
            {columns.map((column) => (
              <KanbanColumn
                key={column.id}
                column={column}
                onRename={handleRenameColumn}
                onAddCard={handleAddCard}
                onDeleteCard={handleDeleteCard}
              />
            ))}
          </div>

          <DragOverlay>
            {activeDrag ? (
              <div className="w-[290px]">
                <KanbanCard
                  card={activeDrag.card}
                  accent={activeDrag.accent}
                  isOverlay
                />
              </div>
            ) : null}
          </DragOverlay>
        </DndContext>
      </main>
    </div>
  );
}
