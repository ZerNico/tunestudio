import { render, screen } from "@solidjs/testing-library";
import userEvent from "@testing-library/user-event";
import { createAgent } from "@ui-sdk/solid/agent";
import { describe, expect, it, vi } from "vitest";

import { InlineField } from "./inline-field";

const agent = createAgent();

function setup() {
  const onDone = vi.fn();
  render(() => (
    <InlineField value="la" label="Syllable" style={{ left: "0px" }} tabs onDone={onDone} testid="lyric-input" />
  ));
  return { onDone, field: screen.getByRole("textbox", { name: "Syllable" }), user: userEvent.setup() };
}

describe("inline field", () => {
  it("keeps the text on Enter and Tab, and drops it on Esc", async () => {
    const { onDone, field, user } = setup();
    await user.type(field, "-la{Enter}");
    expect(onDone).toHaveBeenLastCalledWith("la-la", "enter");
    await user.type(field, "{Shift>}{Tab}{/Shift}");
    expect(onDone).toHaveBeenLastCalledWith("la-la", "shift-tab");
    await user.type(field, "{Escape}");
    expect(onDone).toHaveBeenLastCalledWith(null, "enter");
  });

  it("keeps the text when it is left", async () => {
    const { onDone, field, user } = setup();
    await user.type(field, "h");
    field.blur();
    expect(onDone).toHaveBeenCalledExactlyOnceWith("lah", "blur");
  });

  it("keeps an agent's text as Enter would", async () => {
    const { onDone } = setup();
    const result = await agent.act({ steps: [{ ref: "Syllable", action: "setValue", args: ["love"] }] });
    expect(result.ok, result.error?.message).toBe(true);
    await vi.waitFor(() => expect(onDone).toHaveBeenCalledExactlyOnceWith("love", "enter"));
  });
});
