import { render, screen } from "@solidjs/testing-library";
import userEvent from "@testing-library/user-event";
import { createAgent } from "@ui-sdk/solid/agent";
import { describe, expect, it, vi } from "vitest";

import { NavRail } from "./nav-rail";

const agent = createAgent();

describe("NavRail", () => {
  it("marks the current page and goes to the one pressed", async () => {
    const onSelect = vi.fn();
    render(() => <NavRail active="home" onSelect={onSelect} />);
    expect(screen.getByRole("button", { name: "Home" })).toHaveAttribute("aria-current", "page");
    expect(screen.getByRole("button", { name: "Settings" })).not.toHaveAttribute("aria-current");
    await userEvent.setup().click(screen.getByRole("button", { name: "Settings" }));
    expect(onSelect).toHaveBeenCalledWith("settings");
  });

  it("lets an agent go to a page", async () => {
    const onSelect = vi.fn();
    render(() => <NavRail active="home" onSelect={onSelect} />);
    const components = agent.snapshot().filter((entry) => !entry.offPage);
    for (const entry of components) expect(entry.label, `${entry.component} ${entry.ref} has no name`).toBeTruthy();
    expect(components.map((entry) => entry.label)).toEqual(["Home", "Recent", "Settings"]);
    const result = await agent.act({ steps: [{ ref: "Recent", action: "press" }] });
    expect(result.ok, result.error?.message).toBe(true);
    expect(onSelect).toHaveBeenCalledWith("recent");
  });
});
