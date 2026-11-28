import { render, screen, within } from "@solidjs/testing-library";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { ConfirmHost } from "~/components/ui/alert-dialog";
import { Button } from "~/components/ui/button";

import { agent } from "./agent";

function setup() {
  const remove = vi.fn();
  render(() => (
    <>
      <Button data-agent-confirm="Deletes x" onClick={remove}>
        Delete x
      </Button>
      <ConfirmHost />
    </>
  ));
  const pressed = agent.act({ steps: [{ ref: "Delete x", action: "press" }] });
  return { remove, pressed };
}

describe("the agent bridge", () => {
  it("runs a marked step once the person allows it", async () => {
    const { remove, pressed } = setup();
    const dialog = await screen.findByRole("alertdialog");
    expect(dialog).toHaveTextContent("Deletes x");
    expect(remove).not.toHaveBeenCalled();
    // The question is the person's: the agent can't see it, so can't answer it.
    expect(agent.snapshot().filter((entry) => !entry.offPage && entry.component.includes("dialog"))).toEqual([]);
    await userEvent.setup().click(within(dialog).getByRole("button", { name: "Allow" }));
    const result = await pressed;
    expect(result.ok, result.error?.message).toBe(true);
    expect(remove).toHaveBeenCalledOnce();
  });

  it("refuses a marked step the person doesn't allow", async () => {
    const { remove, pressed } = setup();
    const dialog = await screen.findByRole("alertdialog");
    await userEvent.setup().click(within(dialog).getByRole("button", { name: "Don't allow" }));
    const result = await pressed;
    expect(result.ok).toBe(false);
    expect(remove).not.toHaveBeenCalled();
    expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument();
  });
});
