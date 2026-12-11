/**
 * What the finished chart gets beyond the PoC's `build_song` (which `finishLines` reproduces): a beat between notes, as
 * usdb_syncer makes it on download, and a held syllable's closing consonants on its last held note, where charters
 * put them.
 */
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
