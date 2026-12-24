export type ColumnAccent = "indigo" | "amber" | "emerald";

export interface Card {
  id: string;
  title: string;
  details: string;
  assignee: string;
}

export interface Column {
  id: string;
  title: string;
  accent: ColumnAccent;
  cards: Card[];
}

export interface NewCardInput {
  title: string;
  details: string;
  assignee: string;
}

export const INITIAL_COLUMNS: Column[] = [
  {
    id: "col-backlog",
    title: "Backlog",
    accent: "indigo",
    cards: [
      {
        id: "card-1",
        title: "Audit API rate-limit headers",
        details: "Verify Retry-After and X-RateLimit-Remaining across public endpoints.",
        assignee: "Maya Lin",
      },
      {
        id: "card-2",
        title: "Consolidate design tokens",
        details: "Align surface contrast ratios for Day and Night themes.",
        assignee: "Daniel Brooks",
      },
    ],
  },
  {
    id: "col-todo",
    title: "To Do",
    accent: "indigo",
    cards: [
      {
        id: "card-3",
        title: "Build webhook retry queue",
        details: "Add exponential backoff for failed outbound delivery attempts.",
        assignee: "Priya Nair",
      },
      {
        id: "card-4",
        title: "Refine billing invoice PDF",
        details: "Include itemized tax lines and updated company registration block.",
        assignee: "Lucas Meyer",
      },
    ],
  },
  {
    id: "col-in-progress",
    title: "In Progress",
    accent: "amber",
    cards: [
      {
        id: "card-5",
        title: "Implement workspace switcher",
        details: "Support keyboard navigation and instant context switching.",
        assignee: "Elena Rostova",
      },
      {
        id: "card-6",
        title: "Optimize telemetry batching",
        details: "Flush client event buffers every 5 seconds or at 25 events.",
        assignee: "Marcus Vance",
      },
    ],
  },
  {
    id: "col-review",
    title: "In Review",
    accent: "amber",
    cards: [
      {
        id: "card-7",
        title: "Migrate session cookie flags",
        details: "Enforce SameSite=Lax and Secure attributes in production builds.",
        assignee: "Priya Nair",
      },
    ],
  },
  {
    id: "col-done",
    title: "Done",
    accent: "emerald",
    cards: [
      {
        id: "card-8",
        title: "Ship onboarding checklist",
        details: "Guided 3-step setup flow for newly created organization workspaces.",
        assignee: "Maya Lin",
      },
      {
        id: "card-9",
        title: "Upgrade edge caching rules",
        details: "Configure stale-while-revalidate headers on static assets.",
        assignee: "Daniel Brooks",
      },
    ],
  },
];

export function renameColumn(
  columns: Column[],
  columnId: string,
  newTitle: string
): Column[] {
  const trimmed = newTitle.trim();
  if (!trimmed) return columns;
  return columns.map((col) =>
    col.id === columnId ? { ...col, title: trimmed } : col
  );
}

export function addCard(
  columns: Column[],
  columnId: string,
  input: NewCardInput
): Column[] {
  const title = input.title.trim();
  const details = input.details.trim();
  const assignee = input.assignee.trim();
  if (!title || !assignee) return columns;

  const newCard: Card = {
    id: `card-${crypto.randomUUID()}`,
    title,
    details,
    assignee,
  };

  return columns.map((col) =>
    col.id === columnId ? { ...col, cards: [...col.cards, newCard] } : col
  );
}

export function deleteCard(
  columns: Column[],
  columnId: string,
  cardId: string
): Column[] {
  return columns.map((col) =>
    col.id === columnId
      ? { ...col, cards: col.cards.filter((card) => card.id !== cardId) }
      : col
  );
}

export function findColumnByCardOrId(
  columns: Column[],
  id: string
): Column | undefined {
  return (
    columns.find((col) => col.id === id) ??
    columns.find((col) => col.cards.some((card) => card.id === id))
  );
}

export function moveCard(
  columns: Column[],
  activeCardId: string,
  overId: string
): Column[] {
  if (activeCardId === overId) return columns;

  const sourceCol = findColumnByCardOrId(columns, activeCardId);
  const targetCol = findColumnByCardOrId(columns, overId);
  if (!sourceCol || !targetCol) return columns;

  const activeIndex = sourceCol.cards.findIndex((c) => c.id === activeCardId);
  const movingCard = sourceCol.cards[activeIndex];
  if (!movingCard) return columns;

  if (sourceCol.id === targetCol.id) {
    const overIndex = targetCol.cards.findIndex((c) => c.id === overId);
    const targetIndex = overIndex === -1 ? targetCol.cards.length - 1 : overIndex;
    if (activeIndex === targetIndex) return columns;

    const updated = [...sourceCol.cards];
    updated.splice(activeIndex, 1);
    updated.splice(targetIndex, 0, movingCard);

    return columns.map((col) =>
      col.id === sourceCol.id ? { ...col, cards: updated } : col
    );
  }

  const overIndex = targetCol.cards.findIndex((c) => c.id === overId);
  const insertIndex = overIndex === -1 ? targetCol.cards.length : overIndex;

  return columns.map((col) => {
    if (col.id === sourceCol.id) {
      return {
        ...col,
        cards: col.cards.filter((c) => c.id !== activeCardId),
      };
    }
    if (col.id === targetCol.id) {
      const nextCards = [...col.cards];
      nextCards.splice(insertIndex, 0, movingCard);
      return { ...col, cards: nextCards };
    }
    return col;
  });
}

export function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}
