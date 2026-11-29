import { fireEvent, render, screen } from "@solidjs/testing-library";
import userEvent from "@testing-library/user-event";
import { createAgent } from "@ui-sdk/solid/agent";
import { createSignal } from "solid-js";
import { describe, expect, it, vi } from "vitest";

import { Toolbar } from "~/components/ui/toolbar";
import type { Tool } from "~/lib/editor/tools";

import { HistoryButton, MergeButton, SungBySwitch, ToolSwitch } from "./edit-controls";

describe("HistoryButton", () => {
  it("runs its action when clicked, saying what it undoes", () => {
    const onClick = vi.fn();
    render(() => (
      <HistoryButton label="Move note" action="Undo" onClick={onClick} testid="undo">
        ↶
      </HistoryButton>
    ));
    const button = screen.getByTestId("undo");
    expect(button).toHaveAccessibleName("Undo Move note");
    fireEvent.click(button);
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it("is disabled with nothing to undo", () => {
    render(() => (
      <HistoryButton label={null} action="Redo" onClick={() => {}} testid="redo">
        ↷
      </HistoryButton>
    ));
    expect(screen.getByTestId("redo")).toHaveAttribute("aria-disabled", "true");
  });
});

describe("ToolSwitch", () => {
  it("switches tools with a click", () => {
    const onTool = vi.fn();
    render(() => <ToolSwitch tool="select" onTool={onTool} />);
    fireEvent.click(screen.getByTestId("tool-split"));
    expect(onTool).toHaveBeenCalledWith("split");
  });
});

describe("MergeButton", () => {
  it("merges when the selection can be merged, and is disabled otherwise", () => {
    const onMerge = vi.fn();
    const { unmount } = render(() => <MergeButton canMerge={false} onMerge={onMerge} />);
    expect(screen.getByTestId("merge")).toHaveAttribute("aria-disabled", "true");
    unmount();
    render(() => <MergeButton canMerge onMerge={onMerge} />);
    fireEvent.click(screen.getByTestId("merge"));
    expect(onMerge).toHaveBeenCalledTimes(1);
  });
});

describe("the Edit toolbar", () => {
  function setup() {
    const [tool, setTool] = createSignal<Tool>("select");
    const [sungBy, setSungBy] = createSignal([1, 2]);
    const onAssign = vi.fn((index: number) => setSungBy([index]));
    render(() => (
      <Toolbar aria-label="Edit" pageKeysAfterClick>
        <HistoryButton label="Move note" action="Undo" onClick={() => {}} testid="undo">
          ↶
        </HistoryButton>
        <ToolSwitch tool={tool()} onTool={setTool} />
        <MergeButton canMerge={false} onMerge={() => {}} />
        <SungBySwitch
          singers={[
            { index: 1, label: "P1" },
            { index: 2, label: "P2" },
          ]}
          sungBy={sungBy()}
          onAssign={onAssign}
        />
      </Toolbar>
    ));
    return { tool, onAssign, user: userEvent.setup() };
  }

  it("is one tab stop whose arrows move focus without switching the tool or the singer", async () => {
    const { tool, onAssign, user } = setup();
    await user.tab();
    const names: (string | null)[] = [];
    for (let step = 0; step < 7; step++) {
      names.push(document.activeElement!.getAttribute("aria-label"));
      await user.keyboard("{ArrowRight}");
    }
    // Merge is disabled but still reachable, for its tooltip.
    expect(names).toEqual(["Undo Move note", "Select", "Draw", "Split", "Merge", "Sung by P1", "Sung by P2"]);
    expect(tool()).toBe("select");
    expect(onAssign).not.toHaveBeenCalled();
    await user.keyboard("{ArrowLeft}{ArrowLeft}{ArrowLeft}{ArrowLeft}{Enter}");
    expect(tool()).toBe("split");
  });

  it("gives notes sung by both to the singer pressed", async () => {
    const { onAssign, user } = setup();
    expect(screen.getByRole("button", { name: "Sung by P1" })).toHaveAttribute("aria-pressed", "false");
    await user.click(screen.getByRole("button", { name: "Sung by P2" }));
    expect(onAssign).toHaveBeenCalledExactlyOnceWith(2);
  });

  it("lets an agent pick a tool and a singer", async () => {
    const { tool, onAssign } = setup();
    const agent = createAgent();
    for (const entry of agent.snapshot()) expect(entry.label, `${entry.component} has no name`).toBeTruthy();
    const result = await agent.act({
      steps: [
        { ref: "Tool", action: "setValue", args: [["draw"]] },
        { ref: "Sung by", action: "setValue", args: [["1"]] },
      ],
    });
    expect(result.ok, result.error?.message).toBe(true);
    expect(tool()).toBe("draw");
    expect(onAssign).toHaveBeenCalledExactlyOnceWith(1);
  });
});
