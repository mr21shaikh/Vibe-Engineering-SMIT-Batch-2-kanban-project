import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { KanbanBoard } from "./KanbanBoard";

describe("KanbanBoard component", () => {
  it("renders the Cadence header, five columns, and initial dummy cards", () => {
    render(<KanbanBoard />);

    expect(screen.getByRole("heading", { name: "Cadence" })).toBeInTheDocument();
    expect(screen.getByTestId("column-col-backlog")).toBeInTheDocument();
    expect(screen.getByTestId("column-col-todo")).toBeInTheDocument();
    expect(screen.getByTestId("column-col-in-progress")).toBeInTheDocument();
    expect(screen.getByTestId("column-col-review")).toBeInTheDocument();
    expect(screen.getByTestId("column-col-done")).toBeInTheDocument();
    expect(screen.getByTestId("total-cards")).toHaveTextContent("9 cards");
  });

  it("allows renaming a column inline and cancelling with Escape", () => {
    render(<KanbanBoard />);

    fireEvent.click(screen.getByRole("button", { name: "Rename column To Do" }));
    const input = screen.getByLabelText("Edit title for To Do");
    fireEvent.change(input, { target: { value: "Ready" } });
    fireEvent.keyDown(input, { key: "Enter" });

    expect(
      screen.getByRole("button", { name: "Rename column Ready" })
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Rename column Ready" }));
    const cancelInput = screen.getByLabelText("Edit title for Ready");
    fireEvent.change(cancelInput, { target: { value: "Discarded" } });
    fireEvent.keyDown(cancelInput, { key: "Escape" });

    expect(
      screen.getByRole("button", { name: "Rename column Ready" })
    ).toBeInTheDocument();
  });

  it("adds a new card with title, details, and responsible person", () => {
    render(<KanbanBoard />);

    fireEvent.click(screen.getByRole("button", { name: "Add card to Backlog" }));
    fireEvent.change(screen.getByLabelText("Card title"), {
      target: { value: "Harden CSP headers" },
    });

    fireEvent.change(screen.getByLabelText("Card details"), {
      target: { value: "Restrict script-src to self and verified nonces." },
    });
    fireEvent.change(screen.getByLabelText("Responsible person"), {
      target: { value: "Aria Chen" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Add card" }));

    const backlog = screen.getByTestId("column-col-backlog");
    expect(within(backlog).getByText("Harden CSP headers")).toBeInTheDocument();
    expect(
      within(backlog).getByText("Restrict script-src to self and verified nonces.")
    ).toBeInTheDocument();
    expect(within(backlog).getByText("Aria Chen")).toBeInTheDocument();
    expect(screen.getByTestId("total-cards")).toHaveTextContent("10 cards");
  });

  it("reports board changes to its persistence owner", () => {
    const onColumnsChange = vi.fn();
    render(<KanbanBoard onColumnsChange={onColumnsChange} />);

    fireEvent.click(screen.getByRole("button", { name: "Add card to Backlog" }));
    fireEvent.change(screen.getByLabelText("Card title"), {
      target: { value: "Persist this task" },
    });
    fireEvent.change(screen.getByLabelText("Responsible person"), {
      target: { value: "Aria Chen" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Add card" }));

    expect(onColumnsChange).toHaveBeenCalledWith(
      expect.arrayContaining([
        expect.objectContaining({
          id: "col-backlog",
          cards: expect.arrayContaining([
            expect.objectContaining({ title: "Persist this task" }),
          ]),
        }),
      ])
    );
  });

  it("deletes a card from a column", () => {
    render(<KanbanBoard />);

    fireEvent.click(
      screen.getByRole("button", { name: "Delete card Audit API rate-limit headers" })
    );

    expect(
      screen.queryByText("Audit API rate-limit headers")
    ).not.toBeInTheDocument();
    expect(screen.getByTestId("total-cards")).toHaveTextContent("8 cards");
  });

  it("switches between Day and Night modes", () => {
    render(<KanbanBoard />);

    expect(document.documentElement.classList.contains("dark")).toBe(false);

    fireEvent.click(screen.getByRole("button", { name: "Switch to Night mode" }));
    expect(document.documentElement.classList.contains("dark")).toBe(true);
    expect(
      screen.getByRole("button", { name: "Switch to Day mode" })
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Switch to Day mode" }));
    expect(document.documentElement.classList.contains("dark")).toBe(false);
  });
});
