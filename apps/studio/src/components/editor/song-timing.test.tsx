import { render, screen } from "@solidjs/testing-library";
import userEvent from "@testing-library/user-event";
import { createAgent } from "@ui-sdk/solid/agent";
import { createSignal } from "solid-js";
import { describe, expect, it, vi } from "vitest";

import { testSong } from "~/lib/editor/test-chart";

import { SongTiming, type TimingActions } from "./song-timing";

function setup() {
  const [gap, setGapValue] = createSignal(1.25);
  const actions: TimingActions = {
    set: vi.fn(),
    setMedleyFromSelection: vi.fn(() => false),
    clear: vi.fn(),
    playFrom: vi.fn(),
    setVideoGap: vi.fn(),
    setGap: vi.fn((seconds: number) => {
      if (seconds < 0) return "Notes would start before the song.";
      setGapValue(seconds);
      return null;
    }),
  };
  render(() => (
    <SongTiming song={testSong} gap={gap()} hasVideo hasSelection={false} actions={actions} playheadTime={() => 0} />
  ));
  return { actions, user: userEvent.setup() };
}

describe("SongTiming", () => {
  it("names the gap and video offset fields, and ties a refused gap's reason to its field", async () => {
    const { actions, user } = setup();
    const gap = screen.getByRole("textbox", { name: "Gap (ms)" });
    expect(screen.getByRole("textbox", { name: "Video offset (s)" })).toBeInTheDocument();
    expect(gap).toHaveValue("1250");

    await user.clear(gap);
    await user.type(gap, "-5000{Enter}");
    expect(actions.setGap).toHaveBeenLastCalledWith(-5);
    expect(screen.getByRole("alert")).toHaveTextContent("Notes would start before the song.");
    expect(gap).toHaveAccessibleDescription("Notes would start before the song.");
    expect(gap).toHaveAttribute("aria-invalid", "true");

    await user.clear(gap);
    await user.type(gap, "1500{Enter}");
    expect(actions.setGap).toHaveBeenLastCalledWith(1.5);
    expect(screen.queryByRole("alert")).toBeNull();
    expect(gap).not.toHaveAttribute("aria-invalid", "true");
  });

  it("lets an agent set the gap", async () => {
    const { actions } = setup();
    const agent = createAgent();
    for (const entry of agent.snapshot()) expect(entry.label, `${entry.component} has no name`).toBeTruthy();
    const result = await agent.act({ steps: [{ ref: "Gap (ms)", action: "setValue", args: ["2000"] }] });
    expect(result.ok, result.error?.message).toBe(true);
    await Promise.resolve();
    expect(actions.setGap).toHaveBeenLastCalledWith(2);
  });
});
