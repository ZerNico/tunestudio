import { render, screen } from "@solidjs/testing-library";
import userEvent from "@testing-library/user-event";
import { createAgent } from "@ui-sdk/solid/agent";
import { createSignal, untrack } from "solid-js";
import { describe, expect, it, vi } from "vitest";

import { Input } from "./input";
import { InputGroup, InputGroupInput } from "./input-group";

const agent = createAgent();

/** A stored name that refuses an empty one and tidies the rest, as the editor's fields do. */
function setup() {
  const [stored, setStored] = createSignal("Amazing Grace");
  const onCommit = vi.fn((text: string) => {
    if (text.trim()) setStored(text.trim());
  });
  render(() => (
    <>
      <Input aria-label="Song title" value={stored()} onCommit={onCommit} />
      <Input aria-label="Other field" value="" />
    </>
  ));
  const input = screen.getByRole<HTMLInputElement>("textbox", { name: "Song title" });
  return { input, onCommit, stored };
}

describe("Input", () => {
  it("keeps typed text on Enter, and shows the value as stored", async () => {
    const user = userEvent.setup();
    const { input, onCommit, stored } = setup();
    await user.clear(input);
    await user.type(input, "  New title {Enter}");
    expect(onCommit).toHaveBeenCalledExactlyOnceWith("  New title ");
    expect(untrack(stored)).toBe("New title");
    expect(input).toHaveValue("New title");
  });

  it("keeps typed text when it is left, and nothing when it wasn't changed", async () => {
    const user = userEvent.setup();
    const { input, onCommit } = setup();
    await user.click(input);
    await user.tab();
    expect(onCommit).not.toHaveBeenCalled();
    await user.click(input);
    await user.type(input, "!");
    await user.tab();
    expect(onCommit).toHaveBeenCalledExactlyOnceWith("Amazing Grace!");
    expect(input).toHaveValue("Amazing Grace!");
  });

  it("goes back to the stored value when the text is refused", async () => {
    const user = userEvent.setup();
    const { input, onCommit } = setup();
    await user.clear(input);
    await user.keyboard("{Enter}");
    expect(onCommit).toHaveBeenCalledExactlyOnceWith("");
    expect(input).toHaveValue("Amazing Grace");
  });

  it("keeps the typed text without committing on Escape", async () => {
    const user = userEvent.setup();
    const { input, onCommit } = setup();
    await user.type(input, " 2");
    await user.keyboard("{Escape}");
    expect(onCommit).not.toHaveBeenCalled();
    expect(input).toHaveValue("Amazing Grace 2");
  });

  it("follows the stored value when it changes", async () => {
    const [stored, setStored] = createSignal("One");
    render(() => <Input aria-label="Name" value={stored()} onCommit={() => {}} />);
    setStored("Two");
    await expect.poll(() => screen.getByRole("textbox", { name: "Name" })).toHaveValue("Two");
  });

  it("commits an agent's change at once, since an agent presses no keys", async () => {
    const { input, onCommit, stored } = setup();
    const result = await agent.act({ steps: [{ ref: "Song title", action: "setValue", args: [" Agent title "] }] });
    expect(result.ok, result.error?.message).toBe(true);
    expect(onCommit).toHaveBeenCalledExactlyOnceWith(" Agent title ");
    expect(untrack(stored)).toBe("Agent title");
    expect(input).toHaveValue("Agent title");
  });

  it("follows typing and an agent's change through onValueChange", async () => {
    const user = userEvent.setup();
    const [query, setQuery] = createSignal("");
    render(() => (
      <InputGroup>
        <InputGroupInput aria-label="Search songs" value={query()} onValueChange={setQuery} />
      </InputGroup>
    ));
    await user.type(screen.getByRole("textbox", { name: "Search songs" }), "grace");
    expect(untrack(query)).toBe("grace");
    const result = await agent.act({ steps: [{ ref: "Search songs", action: "setValue", args: ["hallelujah"] }] });
    expect(result.ok, result.error?.message).toBe(true);
    expect(untrack(query)).toBe("hallelujah");
    expect(screen.getByRole("textbox", { name: "Search songs" })).toHaveValue("hallelujah");
  });
});
