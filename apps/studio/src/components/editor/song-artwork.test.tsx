import { fireEvent, render, screen } from "@solidjs/testing-library";
import { createAgent } from "@ui-sdk/solid/agent";
import { createSignal } from "solid-js";
import { describe, expect, it, vi } from "vitest";

import type { CoverCandidate } from "~/lib/native/types";

import { type ArtworkActions, CoverDialog } from "./song-artwork";

const found: CoverCandidate = {
  url: "https://is1-ssl.mzstatic.com/cover.jpg",
  preview: "data:image/jpeg;base64,AA==",
  source: "itunes",
  release: "single",
  artist: "Test Artist",
  title: "Night Signals",
  album: null,
  year: 2024,
  genre: null,
  confident: true,
};

function setup(overrides: Partial<ArtworkActions> = {}, open = true) {
  const actions: ArtworkActions = {
    set: vi.fn(async () => {}),
    findCovers: vi.fn(async () => [found]),
    chooseImage: vi.fn(async () => ({ path: "/picked/front.jpg", preview: "data:," })),
    onError: vi.fn(),
    ...overrides,
  };
  const [isOpen, setOpen] = createSignal(open);
  render(() => <CoverDialog open={isOpen()} onOpenChange={setOpen} url="media://p/2" actions={actions} />);
  return { actions, isOpen, setOpen };
}

const agent = createAgent();

describe("cover dialog", () => {
  it("looks for covers only once it opens", async () => {
    const { actions, setOpen } = setup({}, false);
    expect(actions.findCovers).not.toHaveBeenCalled();
    setOpen(true);
    expect(await screen.findByRole("radio", { name: "The song's cover" })).toBeChecked();
    await vi.waitFor(() => expect(actions.findCovers).toHaveBeenCalledTimes(1));
  });

  it("applies a found cover and closes", async () => {
    const { actions, isOpen } = setup();
    fireEvent.click(await screen.findByRole("radio", { name: /Test Artist, Night Signals \(Apple Music\)/ }));
    await vi.waitFor(() => expect(actions.set).toHaveBeenCalledWith("cover", { kind: "found", url: found.url }));
    await vi.waitFor(() => expect(isOpen()).toBe(false));
  });

  it("says what went wrong and stays open, then takes a picked file", async () => {
    const failure = new Error("Disk full.");
    const set = vi.fn(async () => {});
    set.mockRejectedValueOnce(failure);
    const { actions, isOpen } = setup({ set });
    fireEvent.click(await screen.findByRole("radio", { name: "No cover" }));
    await vi.waitFor(() => expect(actions.onError).toHaveBeenCalledWith("Couldn't change the cover", failure));
    expect(isOpen()).toBe(true);
    // Unticked again, so the same tile can be picked again.
    expect(screen.getByRole("radio", { name: "No cover" })).not.toBeChecked();
    expect(screen.getByRole("radio", { name: "The song's cover" })).toBeChecked();
    fireEvent.click(screen.getByTestId("cover-choose"));
    await vi.waitFor(() => expect(set).toHaveBeenCalledWith("cover", { kind: "file", path: "/picked/front.jpg" }));
  });

  it("lets an agent pick a found cover by its name", async () => {
    const { actions, isOpen } = setup();
    await screen.findByRole("radio", { name: /Test Artist/ });
    const components = agent.snapshot().filter((entry) => !entry.offPage);
    for (const entry of components) expect(entry.label, `${entry.component} ${entry.ref} has no name`).toBeTruthy();
    const labels = components.map((entry) => entry.label);
    for (const label of ["Change the cover", "Song cover", "Choose an image", "Close the cover dialog"]) {
      expect(labels, `${label} is missing from the snapshot`).toContain(label);
    }
    const group = components.find((entry) => entry.label === "Song cover");
    expect(group?.items?.map((item) => item.label)).toEqual(
      expect.arrayContaining(["The song's cover", "No cover", "Test Artist, Night Signals (Apple Music)"]),
    );
    const found = group?.items?.find((item) => item.label.startsWith("Test Artist"));
    const result = await agent.act({ steps: [{ ref: "Song cover", action: "setValue", args: [found?.value] }] });
    expect(result.ok, result.error?.message).toBe(true);
    await vi.waitFor(() => expect(actions.set).toHaveBeenCalledWith("cover", { kind: "found", url: found?.value }));
    await vi.waitFor(() => expect(isOpen()).toBe(false));
  });
});
