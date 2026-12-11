import { describe, expect, it } from "vitest";

import { linesToAlign, makeChart, type ChartEngines } from "./pipeline";

describe("makeChart", () => {
  it("runs no further model once it's cancelled", async () => {
    const controller = new AbortController();
    const ran: string[] = [];
    const unused = (name: string) => () => {
      ran.push(name);
      return Promise.reject(new Error(`${name} ran`));
    };
    const engines: ChartEngines = {
      trackPitch: (samples) => {
        ran.push("trackPitch");
        // Cancelled while the pitch is worked out.
        controller.abort();
        return Promise.resolve(new Float32Array(Math.floor(samples.length / 160)));
      },
      beatLogits: unused("beatLogits"),
      alignerOutputs: unused("alignerOutputs"),
      forcedAlign: unused("forcedAlign"),
      transcribeNotes: unused("transcribeNotes"),
      harmonicRatios: unused("harmonicRatios"),
      predictPitchShifts: unused("predictPitchShifts"),
      predictNoteEnds: unused("predictNoteEnds"),
      predictGolden: unused("predictGolden"),
    };
    const input = {
      vocals16k: new Float32Array(16_000),
      vocals44k: new Float32Array(44_100),
      mix22k: new Float32Array(22_050),
      lines: [{ text: "la la", start: null, end: null }],
      language: { name: "english", code: "eng" },
    };
    await expect(makeChart(input, engines, () => {}, controller.signal)).rejects.toThrow(/abort/i);
    expect(ran).toEqual(["trackPitch"]);
  });
});

describe("linesToAlign", () => {
  const line = (text: string) => ({ text, start: null, end: null });

  it("leaves found lyrics' backing vocals out", () => {
    const lines = [line("I'll follow you (follow you)"), line("(spoken part)"), line("...")];
    expect(linesToAlign(lines, false).map((l) => l.text)).toEqual(["I'll follow you"]);
  });

  it("keeps the user's own lyrics as written, brackets too", () => {
    const lines = [line("I'll follow you (follow you)"), line("(spoken part)"), line("...")];
    expect(linesToAlign(lines, true).map((l) => l.text)).toEqual(["I'll follow you (follow you)", "(spoken part)"]);
  });
});
