import { render, screen, waitFor } from "@solidjs/testing-library";
import userEvent from "@testing-library/user-event";
import { createSignal } from "solid-js";
import { describe, expect, it, vi } from "vitest";

import type { NoteFlag } from "~/lib/editor/edits";
import { keyOf } from "~/lib/editor/shortcuts";

import { NoteMenu, type NoteMenuActions } from "./note-menu";

function setup(sungBy: number[]) {
  const [flags, setFlags] = createSignal<NoteFlag[]>(["golden"]);
  const actions: NoteMenuActions = {
    open: () => true,
    canAutoPitch: () => true,
    autoPitch: vi.fn(),
    canChartRange: () => true,
    chartRange: vi.fn(),
    canSplitAtPlayhead: () => true,
    splitAtPlayhead: vi.fn(),
    canMerge: () => false,
    merge: vi.fn(),
    lineBreakAfter: vi.fn(),
    editLineLyrics: vi.fn(),
    singers: () => [
      { index: 1, label: "Anna" },
      { index: 2, label: "Ben" },
    ],
    sungBy: () => sungBy,
    assign: vi.fn(),
    copyTarget: () => "Ben",
    copyToOther: vi.fn(),
    flagOn: (flag) => flags().includes(flag),
    toggleFlag: vi.fn((flag: NoteFlag) =>
      setFlags((current) => (current.includes(flag) ? current.filter((on) => on !== flag) : [...current, flag])),
    ),
    cut: vi.fn(),
    copy: vi.fn(),
    paste: vi.fn(),
    remove: vi.fn(),
    selectAll: vi.fn(),
  };
  render(() => (
    <NoteMenu actions={actions}>
      <div data-testid="roll">roll</div>
    </NoteMenu>
  ));
  const user = userEvent.setup();
  const open = () => user.pointer({ keys: "[MouseRight]", target: screen.getByTestId("roll") });
  return { actions, user, open };
}

describe("NoteMenu", () => {
  it("shows the keys without naming them, and toggles a note type", async () => {
    const { actions, user, open } = setup([1]);
    await open();
    const merge = await screen.findByRole("menuitem", { name: "Merge" });
    expect(merge).toHaveTextContent(`Merge${keyOf("merge")}`);
    expect(merge).toHaveAttribute("aria-disabled", "true");
    expect(screen.getByRole("menuitemcheckbox", { name: "Golden" })).toHaveAttribute("aria-checked", "true");
    await user.click(screen.getByRole("menuitemcheckbox", { name: "Rap" }));
    expect(actions.toggleFlag).toHaveBeenCalledExactlyOnceWith("rap");
    await waitFor(() => expect(screen.queryByTestId("note-menu")).not.toBeInTheDocument());
  });

  it("checks the singer of the selection, none for both, and gives the notes to another", async () => {
    const { actions, user, open } = setup([1]);
    await open();
    await user.click(await screen.findByRole("menuitem", { name: "Sung by" }));
    expect(await screen.findByRole("menuitemradio", { name: "Anna" })).toHaveAttribute("aria-checked", "true");
    expect(screen.getByRole("menuitemradio", { name: "Ben" })).toHaveAttribute("aria-checked", "false");
    await user.click(screen.getByRole("menuitemradio", { name: "Ben" }));
    expect(actions.assign).toHaveBeenCalledExactlyOnceWith(2);
    await waitFor(() => expect(screen.queryByTestId("note-menu")).not.toBeInTheDocument());
  });

  it("checks no singer while the selection is both singers'", async () => {
    const { user, open } = setup([1, 2]);
    await open();
    await user.click(await screen.findByRole("menuitem", { name: "Sung by" }));
    expect(await screen.findByRole("menuitemradio", { name: "Anna" })).toHaveAttribute("aria-checked", "false");
    expect(screen.getByRole("menuitemradio", { name: "Ben" })).toHaveAttribute("aria-checked", "false");
  });
});
