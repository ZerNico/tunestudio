import { render, screen } from "@solidjs/testing-library";
import userEvent from "@testing-library/user-event";
import { createAgent } from "@ui-sdk/solid/agent";
import { createSignal, untrack } from "solid-js";
import { describe, expect, it, vi } from "vitest";

import { testSong } from "~/lib/editor/test-chart";
import type { EditorSong } from "~/lib/native/types";

import { listFrom, SongDetailsDialog, type SongDetailsSinger, yearFrom } from "./song-details-dialog";

const agent = createAgent();

function setup(singers: SongDetailsSinger[] = [{ id: 1, index: 1, name: null }]) {
  const onChange = vi.fn();
  const onSingerName = vi.fn();
  render(() => (
    <SongDetailsDialog
      open
      onOpenChange={() => {}}
      song={{ ...testSong, year: 2024, tags: ["live"] }}
      bpm={300}
      singers={singers}
      otherHeaders={[["COMMENT", "kept"]]}
      onChange={onChange}
      onSingerName={onSingerName}
    />
  ));
  const user = userEvent.setup();
  /** Types over a field and presses Enter. */
  const enter = async (testid: string, text: string) => {
    const input = screen.getByTestId(testid);
    await user.clear(input);
    await user.type(input, `${text}{Enter}`);
    return input;
  };
  return { onChange, onSingerName, enter };
}

describe("song details", () => {
  it("reads lists and years as typed", () => {
    expect(listFrom(" English,, German ")).toEqual(["English", "German"]);
    expect([yearFrom(""), yearFrom(" 1999 "), yearFrom("99"), yearFrom("abcd")]).toEqual([
      null,
      1999,
      undefined,
      undefined,
    ]);
  });

  it("saves each field as its own edit when it is left", async () => {
    const { onChange, enter } = setup();
    expect(await screen.findByTestId("song-title")).toHaveValue("Night Signals");
    expect(screen.getByTestId("song-tags")).toHaveValue("live");
    await enter("song-title", "  Day Signals ");
    expect(onChange).toHaveBeenLastCalledWith("Change title", { title: "Day Signals" });
    await enter("song-tags", "live, acoustic");
    expect(onChange).toHaveBeenLastCalledWith("Change tags", { tags: ["live", "acoustic"] });
    await enter("song-genre", " ");
    expect(onChange).toHaveBeenLastCalledWith("Change genre", { genre: null });
    expect(screen.getByTestId("song-grid")).toHaveTextContent("300 BPM");
    expect(screen.getByText("#COMMENT")).toBeInTheDocument();
  });

  it("takes a YouTube link as the song's video, and leaves anything else as it was", async () => {
    const { onChange, enter } = setup();
    expect(await screen.findByTestId("song-youtube")).toHaveValue("");
    await enter("song-youtube", "https://youtu.be/kPBzTxZQG5Q?si=abc");
    expect(onChange).toHaveBeenLastCalledWith("Change YouTube video", { youtubeId: "kPBzTxZQG5Q" });
    onChange.mockClear();
    await enter("song-youtube", "not a video");
    expect(onChange).not.toHaveBeenCalled();
    await enter("song-youtube", " ");
    expect(onChange).toHaveBeenLastCalledWith("Change YouTube video", { youtubeId: null });
  });

  it("stores only IDs for both sources and shows clean URLs after editing", async () => {
    const [song, setSong] = createSignal<EditorSong>({ ...testSong });
    render(() => (
      <SongDetailsDialog
        open
        onOpenChange={() => {}}
        song={song()}
        bpm={300}
        singers={[{ id: 1, index: 1, name: null }]}
        otherHeaders={[]}
        onChange={(_label, patch) => setSong({ ...song(), ...patch })}
        onSingerName={() => {}}
      />
    ));
    const user = userEvent.setup();
    const video = await screen.findByRole("textbox", { name: "YouTube video" });
    const audio = screen.getByRole("textbox", { name: "YouTube audio" });
    await user.type(video, "kPBzTxZQG5Q{Enter}");
    await user.type(audio, "https://youtu.be/dQw4w9WgXcQ?si=tracking{Enter}");
    expect(untrack(song)).toMatchObject({ youtubeId: "kPBzTxZQG5Q", youtubeAudioId: "dQw4w9WgXcQ" });
    expect(video).toHaveValue("https://www.youtube.com/watch?v=kPBzTxZQG5Q");
    expect(audio).toHaveValue("https://www.youtube.com/watch?v=dQw4w9WgXcQ");
    await user.clear(audio);
    await user.type(audio, "invalid{Enter}");
    expect(audio).toHaveValue("https://www.youtube.com/watch?v=dQw4w9WgXcQ");
    // Identical uploads need only the video field.
    await user.clear(audio);
    await user.type(audio, "kPBzTxZQG5Q{Enter}");
    expect(untrack(song).youtubeAudioId).toBeNull();
    expect(audio).toHaveValue("");
    await user.type(audio, "dQw4w9WgXcQ{Enter}");
    await user.clear(video);
    await user.type(video, "dQw4w9WgXcQ{Enter}");
    expect(untrack(song)).toMatchObject({ youtubeId: "dQw4w9WgXcQ", youtubeAudioId: null });
    await user.clear(video);
    await user.tab();
    await user.type(audio, "kPBzTxZQG5Q{Enter}");
    expect(untrack(song)).toMatchObject({ youtubeId: null, youtubeAudioId: "kPBzTxZQG5Q" });
    await user.clear(audio);
    await user.tab();
    expect(untrack(song)).toMatchObject({ youtubeId: null, youtubeAudioId: null });
  });

  it("puts back a title left empty and a year that isn't one", async () => {
    const { onChange, enter } = setup();
    await screen.findByTestId("song-title");
    expect(await enter("song-title", "  ")).toHaveValue("Night Signals");
    expect(await enter("song-year", "20x4")).toHaveValue("2024");
    expect(onChange).not.toHaveBeenCalled();
  });

  it("names a duet's singers", async () => {
    const { onSingerName, enter } = setup([
      { id: 1, index: 1, name: null },
      { id: 2, index: 2, name: "Kai" },
    ]);
    expect(await screen.findByTestId("singer-name-2")).toHaveValue("Kai");
    await enter("singer-name-1", "Mia");
    expect(onSingerName).toHaveBeenCalledWith(1, "Mia");
  });

  it("keeps the singers' fields (and their focus) when their names change", async () => {
    const [singers, setSingers] = createSignal<SongDetailsSinger[]>([
      { id: 1, index: 1, name: null },
      { id: 2, index: 2, name: "Kai" },
    ]);
    render(() => (
      <SongDetailsDialog
        open
        onOpenChange={() => {}}
        song={testSong}
        bpm={300}
        singers={singers()}
        otherHeaders={[]}
        onChange={() => {}}
        onSingerName={(id, name) =>
          setSingers(singers().map((item) => (item.id === id ? { ...item, name } : { ...item })))
        }
      />
    ));
    const second = await screen.findByTestId("singer-name-2");
    const first = screen.getByTestId("singer-name-1");
    await userEvent.type(first, "Mia");
    await userEvent.tab();
    expect(screen.getByTestId("singer-name-2")).toBe(second);
    expect(screen.getByTestId("singer-name-1")).toHaveValue("Mia");
  });

  it("lets an agent find every field by its name and change it, saved as typing and Enter would", async () => {
    const [song, setSong] = createSignal<EditorSong>({ ...testSong });
    const [singers, setSingers] = createSignal<SongDetailsSinger[]>([
      { id: 1, index: 1, name: null },
      { id: 2, index: 2, name: "Kai" },
    ]);
    const onChange = vi.fn((_label: string, patch: Partial<EditorSong>) =>
      setSong((current) => ({ ...current, ...patch })),
    );
    const onSingerName = vi.fn((id: number, name: string | null) =>
      setSingers((current) => current.map((item) => (item.id === id ? { ...item, name } : item))),
    );
    render(() => (
      <SongDetailsDialog
        open
        onOpenChange={() => {}}
        song={song()}
        bpm={300}
        singers={singers()}
        otherHeaders={[]}
        onChange={onChange}
        onSingerName={onSingerName}
      />
    ));
    await screen.findByTestId("song-title");
    const components = agent.snapshot().filter((entry) => !entry.offPage);
    for (const entry of components) expect(entry.label, `${entry.component} ${entry.ref} has no name`).toBeTruthy();
    const labels = components.map((entry) => entry.label);
    for (const label of ["Title", "Artist", "Languages", "Year", "Genre", "Edition", "Creator", "Tags"])
      expect(labels).toContain(label);
    expect(labels).toEqual(expect.arrayContaining(["YouTube video", "YouTube audio", "Singer 1", "Singer 2"]));

    const result = await agent.act({
      steps: [
        { ref: "Title", action: "setValue", args: ["Day Signals"] },
        { ref: "Year", action: "setValue", args: ["1999"] },
        { ref: "Singer 1", action: "setValue", args: ["Mia"] },
      ],
    });
    expect(result.ok, result.error?.message).toBe(true);
    expect(onChange).toHaveBeenCalledWith("Change title", { title: "Day Signals" });
    expect(onChange).toHaveBeenCalledWith("Change year", { year: 1999 });
    expect(onSingerName).toHaveBeenCalledWith(1, "Mia");
    expect(screen.getByTestId("song-title")).toHaveValue("Day Signals");

    // A title the song can't take goes back, and the agent hears so.
    const refused = await agent.act({ steps: [{ ref: "Title", action: "setValue", args: [" "] }] });
    expect(refused.ok).toBe(false);
    expect(screen.getByTestId("song-title")).toHaveValue("Day Signals");
  });
});
