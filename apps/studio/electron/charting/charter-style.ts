/**
 * What the finished chart gets beyond the PoC's `build_song` (which `finishLines` reproduces): a beat between notes, as
 * usdb_syncer makes it on download, a held syllable's closing consonants and punctuation on its last held note, where
 * charters put them, and line ends that stop where the voice fades.
 */
import { toSec, unit, type Grid } from "./grid";
import type { Note } from "./notes";
import { nuclei } from "./syllables";

/** Languages whose spelling says where a sung vowel ends; others keep "Hand ~". */
const VOWEL_SPLIT = new Set(["german"]);

/**
 * Shortens every note that touches the next one (in place), so a beat lies between them: usdb_syncer shortens them on
 * download (`fix_overlapping_and_touching_notes`), so the chart reads the same before. A one-beat note stays.
 */
export function keepNotesApart(lines: Note[][]): void {
  const notes = lines.flat();
  for (let i = 0; i + 1 < notes.length; i++) {
    const [a, b] = [notes[i]!, notes[i + 1]!];
    if (a.start + a.length >= b.start) a.length = Math.max(1, b.start - a.start - 1);
  }
}

/** A syllable as its leading space, its letters and what follows them (punctuation, the space). */
const SYLLABLE = /^(\s*)(.*?)([^\p{L}]*)$/su;

/** Apostrophes at a syllable's end belong to the word ("goin’"), not to the line's punctuation. */
const APOSTROPHES = /^['’]*/u;

/**
 * Moves the end of a held syllable onto its last held note (in place), where charters put it: its punctuation in
 * every language ("you," on two notes becomes "you" and "~,"), and in `language`s whose spelling says where the vowel
 * ends its closing consonants too ("Hand," becomes "Ha" and "~nd,": the vowel is held, the consonants come at the end).
 */
export function codaOnHold(lines: Note[][], language: string): void {
  const splitVowel = VOWEL_SPLIT.has(language);
  for (const line of lines) {
    for (let i = 0; i < line.length; i++) {
      const first = line[i]!;
      if (first.text.trim().startsWith("~")) continue;
      let last = i;
      while (line[last + 1]?.text.trim() === "~") last++;
      if (last === i) continue;
      const [, lead, letters, after] = SYLLABLE.exec(first.text)!;
      const chars = [...letters!];
      const end = splitVowel
        ? nuclei(
            chars.map((char) => char.toLowerCase()),
            language,
          ).at(-1)?.[1]
        : undefined;
      // Without a vowel to split, only the punctuation moves (apostrophes stay with the word).
      const kept = end === undefined ? (APOSTROPHES.exec(after!)?.[0] ?? "") : "";
      const moved = (end === undefined ? after!.slice(kept.length) : after!).trimEnd();
      const coda = end === undefined ? "" : chars.slice(end).join("");
      // Nothing to move.
      if (!coda && !moved) continue;
      const hold = line[last]!;
      const space = /\s$/.test(after!) || /\s$/.test(hold.text) ? " " : "";
      first.text = `${lead}${end === undefined ? letters : chars.slice(0, end).join("")}${kept}`;
      hold.text = `~${coda}${moved}${space}`;
      i = last;
    }
  }
}

/** How far below a line's last note's own peak its loudness may fall before the note ends there, in dB. */
const FADE_DB = 15;
/** The note goes on this long past its last loud frame (the voice doesn't stop on a frame), in seconds. */
const FADE_MARGIN = 0.05;
/** Notes that run on less than this past the fade are left as they are, in seconds. */
const FADE_SLACK = 0.15;

/**
 * Ends each line's last note where its loudness has fallen `FADE_DB` below the note's peak (in place). Held notes at
 * the end of a line ran on through the reverb or backing singers left in the vocals, a second or more past where
 * charters end them; the notes inside a line end at the next syllable anyway.
 */
export function endLinesAtFade(lines: Note[][], grid: Grid, track: { times: Float64Array; rms: Float32Array }): void {
  const firstFrame = (t: number) => {
    let lo = 0;
    let hi = track.times.length;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (track.times[mid]! < t) lo = mid + 1;
      else hi = mid;
    }
    return lo;
  };
  for (const line of lines) {
    const note = line.at(-1);
    if (!note) continue;
    const start = toSec(grid, note.start);
    const end = toSec(grid, note.start + note.length);
    const [from, to] = [firstFrame(start), firstFrame(end)];
    if (to - from < 3) continue;
    let peak = -Infinity;
    for (let i = from; i < to; i++) peak = Math.max(peak, track.rms[i]!);
    let last = to - 1;
    while (last > from && track.rms[last]! <= peak - FADE_DB) last--;
    const fade = track.times[last]! + FADE_MARGIN;
    if (end - fade <= FADE_SLACK) continue;
    note.length = Math.max(1, Math.ceil((fade - grid.gap) / unit(grid)) - note.start);
  }
}
