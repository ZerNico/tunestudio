import { describe, expect, it } from "vitest";

import { assign } from "./boundary";
import { callsOf, goldenSongs, loadGolden } from "./goldens";
import { fitGrid, makeGrid, roundTempo, startAtFirstNote, toBeat, toSec } from "./grid";
import { estimateScale, snap, tuningOffset } from "./scale";

interface Track {
  midi: Float32Array;
}

describe("grid and scale", () => {
  it("fits the tempo whose grid all beats sit on", () => {
    const beats = Float64Array.from({ length: 64 }, (_, i) => 1.25 + (i * 60) / 96);
    const { bpm, t0, residual } = fitGrid(beats, Float64Array.of(1.25));
    expect(bpm).toBeCloseTo(96, 2);
    expect(t0).toBeCloseTo(1.25, 6);
    expect(residual).toBeLessThan(1e-6);
    // 16 grid units per beat; beat 0 on the beat before the first note.
    expect(makeGrid(96, 1.25, 3)).toEqual({ bpm: 384, gap: 2.5 });
    expect(toBeat({ bpm: 384, gap: 0 }, (60 / (384 * 4)) * 2.5)).toBe(2);
  });

  it("rounds the tempo to a whole BPM when no beat moves more than 10 ms", () => {
    // 149.9975 over 4 minutes moves the last beat by 4 ms: #BPM 600 rather than 599.99.
    expect(roundTempo(149.9975, 1, 0, 240)).toBe(150);
    // 149.95 would move it by 80 ms, off the song's beats.
    expect(roundTempo(149.95, 1, 0, 240)).toBe(149.95);
    // What counts is the distance from the fitted beat, on either side.
    expect(roundTempo(119.996, 100, 0, 200)).toBe(120);
  });

  it("else rounds the #BPM to as few decimals as keep every beat within 10 ms", () => {
    // 149.95 doesn't round to 150, but is #BPM 599.8 already.
    expect(roundTempo(149.95, 1, 0, 240) * 4).toBeCloseTo(599.8, 9);
    // #BPM 536.848 over three minutes: 536.85 moves the last beat by under a millisecond.
    expect(roundTempo(134.212, 0, 0, 180) * 4).toBeCloseTo(536.85, 9);
    expect(roundTempo(119.996, 0, 0, 400) * 4).toBeCloseTo(479.98, 9);
    // Nothing that short fits an hour: the fit stays.
    expect(roundTempo(134.2113, 0, 0, 3600)).toBe(134.2113);
  });

  it("moves the gap to the first note, keeping every note's time", () => {
    const grid = { bpm: 400, gap: 2 };
    const lines = [[{ start: 3 }, { start: 10 }], [{ start: 40 }]];
    const breaks = [20];
    const times = lines.flat().map((note) => toSec(grid, note.start));
    const moved = startAtFirstNote(lines, breaks, grid);
    expect(lines.map((line) => line.map((note) => note.start))).toEqual([[0, 7], [37]]);
    expect(breaks).toEqual([17]);
    expect(moved.bpm).toBe(400);
    lines.flat().forEach((note, i) => expect(toSec(moved, note.start)).toBeCloseTo(times[i]!, 12));
    // Already there, or nothing to sing: the grid stays.
    expect(startAtFirstNote(lines, breaks, moved)).toBe(moved);
    expect(startAtFirstNote([], [], grid)).toBe(grid);
  });

  it("prefers the song's scale between two semitones", () => {
    const major = [0, 2, 4, 5, 7, 9, 11];
    expect(snap(61.4, major, 0.35)).toBe(62);
    expect(snap(61.4, major, 0)).toBe(61);
    expect(snap(60.4, major, 0.35)).toBe(60);
  });

  it("estimates the scale from the sung pitches", () => {
    const midi = Float32Array.from([62, 64, 66, 67, 69, 71, 73, 74, Number.NaN]);
    expect(estimateScale(midi, 0)).toEqual([1, 2, 4, 6, 7, 9, 11]);
  });
});

describe.skipIf(!goldenSongs().length)("grid and scale against the PoC", () => {
  for (const song of goldenSongs()) {
    it(song, () => {
      const golden = loadGolden(song);
      const [fit] = callsOf(golden, "Beats.fit_grid");
      const beats = fit!.args[0] as { beats: Float64Array; downbeats: Float64Array };
      const { bpm, t0, residual } = fitGrid(beats.beats, beats.downbeats);
      const [expectedBpm, expectedT0, expectedResidual] = fit!.result as number[];
      expect(bpm).toBe(expectedBpm);
      expect(t0).toBeCloseTo(expectedT0!, 12);
      expect(residual).toBeCloseTo(expectedResidual!, 12);

      for (const call of callsOf(golden, "autotuner.chart.make_grid")) {
        const [b, t, first] = call.args as number[];
        const grid = call.result as { bpm: number; gap: number };
        expect(makeGrid(b!, t!, first!)).toEqual({ bpm: grid.bpm, gap: grid.gap });
      }
      const [tuning] = callsOf(golden, "autotuner.chart.tuning_offset");
      const track = tuning!.args[0] as Track;
      // NumPy computes this with the C library's float32 cosf/sinf/atan2f; JavaScript only has the float64 ones,
      // so the last float32 bit can differ (2e-10 semitones on one song).
      expect(tuningOffset(track.midi)).toBeCloseTo(tuning!.result as number, 9);
      const [scale] = callsOf(golden, "autotuner.chart.estimate_scale");
      expect(estimateScale(track.midi, scale!.args[1] as number)).toEqual(scale!.result);

      const assigned = callsOf(golden, "autotuner.boundary.assign");
      expect(assigned.length).toBeGreaterThan(0);
      for (const call of assigned) {
        const [starts, probs] = call.args as [number[], Float32Array];
        const { radius, min_prob, cost } = call.kwargs as { radius: number; min_prob: number; cost: number };
        expect(assign(starts, probs, radius, min_prob, cost)).toEqual(call.result);
      }
    });
  }
});
