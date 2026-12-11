import { describe, expect, it } from "vitest";

import { codaOnHold, endLinesAtFade, keepNotesApart } from "./charter-style";
import type { Note } from "./notes";

const n = (start: number, length: number, text: string): Note => ({ type: "normal", start, length, pitch: 0, text });
const texts = (lines: Note[][]) => lines.map((line) => line.map((note) => note.text));

describe("keepNotesApart", () => {
  it("leaves a beat between notes, as usdb_syncer would", () => {
    const lines = [[n(1160, 4, "mit"), n(1164, 6, "~ ")], [n(1170, 4, "uns ")]];
    keepNotesApart(lines);
    expect(lines.flat().map((note) => note.length)).toEqual([3, 5, 4]);
  });

  it("keeps a one-beat note", () => {
    const lines = [[n(10, 1, "a"), n(11, 2, "b ")]];
    keepNotesApart(lines);
    expect(lines[0]!.map((note) => note.length)).toEqual([1, 2]);
  });
});

describe("codaOnHold", () => {
  it("puts a held German syllable's closing consonants on its last held note", () => {
    const lines = [
      [n(400, 6, "Hand,"), n(408, 4, "~ "), n(414, 5, "die ")],
      [n(1392, 6, "Nein"), n(1398, 14, "~ ")],
      [n(648, 4, "Ge"), n(654, 6, "fühl"), n(663, 5, "~ "), n(672, 5, "o")],
    ];
    codaOnHold(lines, "german");
    expect(texts(lines)).toEqual([
      ["Ha", "~nd, ", "die "],
      ["Nei", "~n "],
      ["Ge", "fü", "~hl ", "o"],
    ]);
  });

  it("moves them past every held note, onto the last", () => {
    const lines = [[n(0, 4, "mir"), n(5, 4, "~"), n(10, 4, "~ ")]];
    codaOnHold(lines, "german");
    expect(texts(lines)).toEqual([["mi", "~", "~r "]]);
  });

  it("leaves a syllable that ends in its vowel, and a note that isn't held", () => {
    const lines = [[n(0, 4, "lei"), n(5, 4, "~"), n(10, 4, "ne "), n(15, 4, "Herz, ")]];
    codaOnHold(lines, "german");
    expect(texts(lines)).toEqual([["lei", "~", "ne ", "Herz, "]]);
  });

  it("keeps punctuation and apostrophes after the consonants", () => {
    const lines = [
      [n(0, 4, "Konnt’"), n(5, 4, "~ ")],
      [n(20, 4, "Herz!"), n(25, 4, "~")],
    ];
    codaOnHold(lines, "german");
    expect(texts(lines)).toEqual([
      ["Ko", "~nnt’ "],
      ["He", "~rz!"],
    ]);
  });

  it("leaves English letters as they are: its spelling doesn't say where the vowel ends", () => {
    const lines = [[n(0, 4, "smile"), n(5, 4, "~ ")]];
    codaOnHold(lines, "english");
    expect(texts(lines)).toEqual([["smile", "~ "]]);
  });

  it("moves a held syllable's punctuation onto its last held note in every language", () => {
    const lines = [
      [n(0, 4, "you,"), n(5, 4, "~ "), n(10, 4, "I ")],
      [n(20, 4, "go!"), n(25, 4, "~"), n(30, 4, "~")],
      [n(40, 4, "Hei,"), n(45, 4, "~ ")],
    ];
    codaOnHold(lines.slice(0, 2), "english");
    codaOnHold(lines.slice(2), "german");
    expect(texts(lines)).toEqual([
      ["you", "~, ", "I "],
      ["go", "~", "~!"],
      ["Hei", "~, "],
    ]);
  });

  it("keeps a word's closing apostrophe on its syllable", () => {
    const lines = [[n(0, 4, "goin’,"), n(5, 4, "~ ")]];
    codaOnHold(lines, "english");
    expect(texts(lines)).toEqual([["goin’", "~, "]]);
  });
});

describe("endLinesAtFade", () => {
  // 10 ms frames; one grid unit is 25 ms (#BPM 600), the grid starts at 0.
  const grid = { bpm: 600, gap: 0 };
  /** Loudness per 10 ms frame: `loud` dB until `fadeAt` seconds, then 30 dB quieter (a reverb tail). */
  const track = (fadeAt: number, seconds = 10) => ({
    times: Float64Array.from({ length: seconds * 100 }, (_, i) => i / 100),
    rms: Float32Array.from({ length: seconds * 100 }, (_, i) => (i / 100 < fadeAt ? -20 : -50)),
  });

  it("ends a line's last note where its loudness fades, and leaves the other notes", () => {
    // Line ends at 1 s + 3 s (4 s); the voice fades at 2 s.
    const lines = [[n(0, 20, "a"), n(40, 120, "b ")]];
    endLinesAtFade(lines, grid, track(2));
    expect(lines[0]!.map((note) => note.length)).toEqual([20, 42]);
  });

  it("leaves a note that ends close to where the voice fades", () => {
    const lines = [[n(40, 44, "b ")]];
    endLinesAtFade(lines, grid, track(2));
    expect(lines[0]![0]!.length).toBe(44);
  });
});
