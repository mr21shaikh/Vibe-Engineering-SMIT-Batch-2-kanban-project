import { describe, expect, it } from "vitest";
import {
  INITIAL_COLUMNS,
  addCard,
  deleteCard,
  findColumnByCardOrId,
  getInitials,
  moveCard,
  renameColumn,
} from "./kanban";

describe("kanban state helpers", () => {
  it("provides five fixed initial columns populated with dummy cards", () => {
    expect(INITIAL_COLUMNS).toHaveLength(5);
    const totalCards = INITIAL_COLUMNS.reduce(
      (sum, col) => sum + col.cards.length,
      0
    );
    expect(totalCards).toBeGreaterThanOrEqual(8);
    for (const col of INITIAL_COLUMNS) {
      for (const card of col.cards) {
        expect(card.title.length).toBeGreaterThan(0);
        expect(card.details.length).toBeGreaterThan(0);
        expect(card.assignee.length).toBeGreaterThan(0);
      }
    }
  });

  it("renames a column and trims whitespace", () => {
    const updated = renameColumn(INITIAL_COLUMNS, "col-todo", "  Sprint Queue  ");
    const target = updated.find((c) => c.id === "col-todo");
    expect(target?.title).toBe("Sprint Queue");
    expect(INITIAL_COLUMNS.find((c) => c.id === "col-todo")?.title).toBe("To Do");
  });

  it("ignores empty or whitespace-only column renames", () => {
    const updated = renameColumn(INITIAL_COLUMNS, "col-todo", "   ");
    expect(updated).toBe(INITIAL_COLUMNS);
  });

  it("adds a card with title, details, and assignee to the target column", () => {
    const updated = addCard(INITIAL_COLUMNS, "col-backlog", {
      title: "Create incident runbook",
      details: "Document P1 escalation steps and owner rotation.",
      assignee: "Sophia Patel",
    });

    const backlog = updated.find((c) => c.id === "col-backlog");
    expect(backlog?.cards).toHaveLength(3);
    expect(backlog?.cards[2]).toMatchObject({
      title: "Create incident runbook",
      details: "Document P1 escalation steps and owner rotation.",
      assignee: "Sophia Patel",
    });
    expect(backlog?.cards[2].id).toMatch(/^card-/);
  });

  it("does not add a card when title or assignee is missing", () => {
    expect(
      addCard(INITIAL_COLUMNS, "col-backlog", {
        title: "  ",
        details: "Some details",
        assignee: "Maya Lin",
      })
    ).toBe(INITIAL_COLUMNS);

    expect(
      addCard(INITIAL_COLUMNS, "col-backlog", {
        title: "Valid title",
        details: "Some details",
        assignee: " ",
      })
    ).toBe(INITIAL_COLUMNS);
  });

  it("deletes a card from the specified column", () => {
    const updated = deleteCard(INITIAL_COLUMNS, "col-backlog", "card-1");
    const backlog = updated.find((c) => c.id === "col-backlog");
    expect(backlog?.cards.map((c) => c.id)).toEqual(["card-2"]);
  });

  it("reorders a card within the same column", () => {
    const updated = moveCard(INITIAL_COLUMNS, "card-1", "card-2");
    const backlog = updated.find((c) => c.id === "col-backlog");
    expect(backlog?.cards.map((c) => c.id)).toEqual(["card-2", "card-1"]);
  });

  it("moves a card across columns onto a target card", () => {
    const ontoFirst = moveCard(INITIAL_COLUMNS, "card-1", "card-5");
    expect(ontoFirst.find((c) => c.id === "col-backlog")?.cards.map((c) => c.id)).toEqual(["card-2"]);
    expect(ontoFirst.find((c) => c.id === "col-in-progress")?.cards.map((c) => c.id)).toEqual([
      "card-1",
      "card-5",
      "card-6",
    ]);

    const ontoSecond = moveCard(INITIAL_COLUMNS, "card-1", "card-6");
    expect(ontoSecond.find((c) => c.id === "col-in-progress")?.cards.map((c) => c.id)).toEqual([
      "card-5",
      "card-1",
      "card-6",
    ]);
  });

  it("moves a card across columns onto a column container", () => {
    const updated = moveCard(INITIAL_COLUMNS, "card-1", "col-done");
    const backlog = updated.find((c) => c.id === "col-backlog");
    const done = updated.find((c) => c.id === "col-done");

    expect(backlog?.cards.map((c) => c.id)).toEqual(["card-2"]);
    expect(done?.cards.map((c) => c.id)).toEqual(["card-8", "card-9", "card-1"]);
  });

  it("returns unchanged columns when moving onto itself or unknown id", () => {
    expect(moveCard(INITIAL_COLUMNS, "card-1", "card-1")).toBe(INITIAL_COLUMNS);
    expect(moveCard(INITIAL_COLUMNS, "card-1", "nonexistent")).toBe(
      INITIAL_COLUMNS
    );
  });

  it("finds a column by column id or contained card id", () => {
    expect(findColumnByCardOrId(INITIAL_COLUMNS, "col-review")?.id).toBe(
      "col-review"
    );
    expect(findColumnByCardOrId(INITIAL_COLUMNS, "card-7")?.id).toBe(
      "col-review"
    );
    expect(findColumnByCardOrId(INITIAL_COLUMNS, "missing")).toBeUndefined();
  });

  it("extracts clean initials from assignee names", () => {
    expect(getInitials("Maya Lin")).toBe("ML");
    expect(getInitials("Elena")).toBe("EL");
    expect(getInitials("Jean Luc Picard")).toBe("JP");
    expect(getInitials("  ")).toBe("?");
  });
});
