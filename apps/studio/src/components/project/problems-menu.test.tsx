import { render, screen } from "@solidjs/testing-library";
import userEvent from "@testing-library/user-event";
import { createAgent } from "@ui-sdk/solid/agent";
import { describe, expect, it, vi } from "vitest";

import type { ChartProblem } from "~/lib/editor/checks";

import { ProblemsMenu } from "./problems-menu";

const PROBLEMS: ChartProblem[] = [
  { key: "overlap:1", message: "Notes overlap", noteIds: [1, 2], start: 12.4, end: 13 },
  { key: "empty:7", message: "Empty syllable", noteIds: [7], start: 64.25, end: 64.5 },
];

const agent = createAgent();

describe("ProblemsMenu", () => {
  it("shows a check mark while nothing is wrong", () => {
    render(() => <ProblemsMenu problems={[]} onShow={() => {}} />);
    expect(screen.getByTestId("problems")).toHaveAccessibleName("No problems found");
  });

  it("counts the problems, lists them by time, and shows the one chosen", async () => {
    const onShow = vi.fn();
    render(() => <ProblemsMenu problems={PROBLEMS} onShow={onShow} />);
    const user = userEvent.setup();
    expect(screen.getByTestId("problems")).toHaveTextContent("2");
    await user.click(screen.getByTestId("problems"));
    const items = await screen.findAllByTestId("problem");
    expect(items.map((item) => item.textContent)).toEqual(["Notes overlap 0:12.4", "Empty syllable 1:04.2"]);
    await user.click(items[1]!);
    expect(onShow).toHaveBeenCalledWith(PROBLEMS[1]);
  });

  it("lets an agent open the problems and show one", async () => {
    const onShow = vi.fn();
    render(() => <ProblemsMenu problems={PROBLEMS} onShow={onShow} />);
    const components = agent.snapshot().filter((entry) => !entry.offPage);
    for (const entry of components) expect(entry.label, `${entry.component} ${entry.ref} has no name`).toBeTruthy();
    const menu = components.find((entry) => entry.component === "menu");
    expect(menu?.label).toBe("2 problems");
    const result = await agent.act({ steps: [{ ref: menu!.ref, action: "press", args: ["Empty syllable"] }] });
    expect(result.ok, result.error?.message).toBe(true);
    expect(onShow).toHaveBeenCalledWith(PROBLEMS[1]);
  });
});
