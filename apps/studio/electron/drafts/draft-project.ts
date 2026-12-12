/**
 * A new project's draft after its song is in it, whatever it came from: listening to the vocals, making the chart, and
 * saving it all as a project. Getting the song into a draft is the source's part (`youtube/youtube-draft.ts`).
 */
import { Effect, FileSystem, Path } from "effect";

import { chartInputsKey } from "../../src/lib/chart-inputs";
import { songFileName } from "../../src/lib/file-names";
import { languageName } from "../../src/lib/languages";
import type { DraftExportInput, DraftProjectInput } from "../../src/lib/native/contract";
import type { ExportResult, Progress, MadeChart } from "../../src/lib/native/types";
import type { Settings } from "../../src/lib/settings";
import { SAVING_THE_PROJECT } from "../../src/lib/steps";
import { watchUrl } from "../../src/lib/youtube";
import { chartFromFiles, chartLanguage } from "../charting/generate";
import type { ChartSongDetails } from "../charting/project-chart";
import { ChartFailed, ChartOutdated, DraftGone, mapFileError, quoted, VideoDownloadFailed } from "../errors";
import { listenToVocals } from "../listening/listening";
import { downloadCover } from "../project/artwork";
import { writeChart } from "../project/chart";
import { orDiskFull, writeMeta } from "../project/database";
import { readImage } from "../project/images";
import { writeLyrics } from "../project/lyrics";
import { type MediaInput, type MediaSource, writeMedia } from "../project/media";
import { writePitch } from "../project/pitch";
import { Projects } from "../project/projects";
import { type Draft, type DraftSource, Drafts } from "../services/drafts";
import { AppSettings } from "../services/settings";
import { Tools } from "../tools/tools";
import type { ProjectChart } from "../ultrastar/chart-mapping";
import { exportSong } from "../ultrastar/song-export";
import { coverTagUrl } from "../youtube/covers";

/** A chart has to name a tempo; this one gives 50 ms beats until the chart is made. */
const DEFAULT_BPM = 300;

/** Song details for a chart that is made before they are chosen; the project gets the chosen ones. */
const PLACEHOLDER_DETAILS: ChartSongDetails = {
  title: "",
  artist: "",
  language: [],
  year: null,
  genre: null,
  edition: null,
  creator: null,
};

/** What a project records about where its song came from, and what the source's own picture is called. */
function sourceDetails(source: DraftSource): { media: MediaSource; importedFrom: string; picture: string } {
  return source.kind === "youtube"
    ? { media: "youtube", importedFrom: watchUrl(source.videoId), picture: "the video's thumbnail" }
    : { media: "imported", importedFrom: source.path, picture: "the file's artwork" };
}

/** A draft whose song is in it. */
function downloadedDraft(draftId: string) {
  return Effect.gen(function* () {
    const draft = yield* Drafts.use((drafts) => drafts.get(draftId));
    if (!draft.media) return yield* new DraftGone({ message: "The song isn't downloaded yet." });
    return { ...draft, media: draft.media } satisfies Draft;
  });
}

/** What Whisper hears in a draft's separated vocals. */
export function listenToDraft(
  draftId: string,
  heard: { language: string | null; mixed: boolean },
  onProgress: (progress: Progress) => Effect.Effect<void> = () => Effect.void,
) {
  return Effect.gen(function* () {
    const draft = yield* downloadedDraft(draftId);
    const vocals = draft.media.vocals;
    if (!vocals) return yield* new DraftGone({ message: "The voice wasn't separated from the song." });
    const { ffmpeg } = (yield* Tools.use((tools) => tools.ensure(["ffmpeg"]))).ffmpeg;
    if (!ffmpeg) return yield* new VideoDownloadFailed({ message: "The download tools are incomplete. Try again." });
    return yield* listenToVocals({ ffmpeg, vocals, folder: draft.folder, ...heard }, onProgress);
  });
}

/**
 * Makes the chart for a draft from its vocals and these lyrics, and keeps it in the draft until the project is
 * created. A chart made before is forgotten first, so a failed or cancelled one leaves none.
 */
export function makeDraftChart(
  input: {
    draftId: string;
    lines: readonly { start: number | null; text: string }[];
    source?: "lrclib" | "whisper" | "user";
    language: string;
  },
  onProgress: (progress: Progress) => Effect.Effect<void> = () => Effect.void,
) {
  return Effect.gen(function* () {
    const drafts = yield* Drafts;
    const draft = yield* downloadedDraft(input.draftId);
    yield* drafts.setChart(draft.id, null);
    const language = chartLanguage([languageName(input.language)]);
    if (typeof language === "string") return yield* new ChartFailed({ message: language });
    if (!draft.media.vocals) {
      return yield* new ChartFailed({
        message: "The voice wasn't separated from the song, so there is nothing to chart.",
      });
    }
    const { chart, pitch } = yield* chartFromFiles(
      {
        vocalsFile: draft.media.vocals,
        audioFile: draft.media.audio,
        lines: input.lines,
        ownLines: input.source === "user",
        language,
      },
      PLACEHOLDER_DETAILS,
      onProgress,
    );
    const madeFrom = chartInputsKey(input.lines, input.language);
    yield* drafts.setChart(draft.id, { chart, madeFrom, pitch });
    const lines = chart.singers.flatMap((singer) => singer.lines);
    return {
      notes: lines.reduce((count, line) => count + line.notes.length, 0),
      lines: lines.length,
      madeFrom,
    } satisfies MadeChart;
  });
}

/**
 * Writes a draft into a new project at `input.target`: the song details, the chart made for it (or an empty one), the
 * lyrics, and the audio, video and cover. The draft is removed once the project is saved; if saving fails, it stays
 * so the user can try again. The song's language and the golden notes choice are remembered for the next new project.
 */
export function createDraftProject(
  input: DraftProjectInput,
  onProgress: (progress: Progress) => Effect.Effect<void> = () => Effect.void,
) {
  return Effect.scoped(
    Effect.gen(function* () {
      const fs = yield* FileSystem.FileSystem;
      const path = yield* Path.Path;
      const projects = yield* Projects;
      const drafts = yield* Drafts;
      const draft = yield* downloadedDraft(input.draftId);
      const { media, folder } = draft;
      const source = sourceDetails(draft.source);

      let made = null;
      let madePitch: Float32Array | null = null;
      if (input.chart === "made") {
        if (!draft.chart) return yield* new ChartOutdated({ message: "The chart wasn't made. Make it again." });
        if (draft.chart.madeFrom !== chartInputsKey(input.lyrics?.lines, input.language)) {
          return yield* new ChartOutdated({
            message: "The lyrics or the language changed after the chart was made. Make it again.",
          });
        }
        made = draft.chart.chart;
        madePitch = draft.chart.pitch;
      }

      const name = songFileName(input.artist, input.title);
      const files: MediaInput[] = [
        { path: media.audio, role: "audio", fileName: `${name}${path.extname(media.audio)}`, source: source.media },
      ];
      if (media.vocals) {
        files.push({
          path: media.vocals,
          role: "vocals",
          fileName: `${name} [VOC]${path.extname(media.vocals)}`,
          source: "generated",
        });
      }
      if (media.instrumental) {
        files.push({
          path: media.instrumental,
          role: "instrumental",
          fileName: `${name} [INSTR]${path.extname(media.instrumental)}`,
          source: "generated",
        });
      }
      if (media.video) {
        files.push({
          path: media.video,
          role: "video",
          fileName: `${name}${path.extname(media.video)}`,
          source: source.media,
        });
      }
      const warnings = media.videoProblem
        ? [`The video couldn't be downloaded, so the project only has the audio. ${media.videoProblem}`]
        : [];
      let cover: string | null = null;
      let coverUrl: string | null = null;
      if (input.cover.kind === "thumbnail") cover = media.cover;
      if (input.cover.kind === "file") {
        const image = yield* readImage(input.cover.path);
        cover = path.join(folder, `chosen-cover${image.extension}`);
        yield* fs.writeFile(cover, image.bytes).pipe(mapFileError("the cover", "save"));
      }
      if (input.cover.kind === "found") {
        yield* onProgress({ step: "Downloading the cover", done: 0, total: 0 });
        cover = yield* downloadCover(input.cover.url, folder);
        if (cover) coverUrl = coverTagUrl(input.cover.url);
        if (!cover) {
          cover = media.cover;
          warnings.push(
            media.cover
              ? `The chosen cover couldn't be downloaded, so ${source.picture} is the cover.`
              : "The chosen cover couldn't be downloaded, so the project has none.",
          );
        }
      }
      if (cover) {
        files.push({
          path: cover,
          role: "cover",
          fileName: `${name} [CO]${path.extname(cover)}`,
          source: source.media,
          url: coverUrl,
        });
      }

      const details = {
        title: input.title.trim() || "Untitled",
        artist: input.artist.trim() || "Unknown artist",
        language: input.language ? [languageName(input.language)] : [],
        year: input.year,
        genre: input.genre?.trim() || null,
        edition: null,
        creator: (yield* AppSettings.use((stored) => stored.get)).chart.creator.trim() || null,
        // The video the song came from, for USDB and usdb_syncer.
        youtubeId: draft.source.kind === "youtube" ? draft.source.videoId : null,
        youtubeAudioId: null,
      };
      const chart = made
        ? { ...(input.goldenNotes === false ? withoutGolden(made) : made), song: { ...made.song, ...details } }
        : {
            song: {
              ...details,
              bpm: DEFAULT_BPM,
              gap: 0,
              videoGap: null,
              start: null,
              end: null,
              previewStart: null,
              medleyStart: null,
              medleyEnd: null,
              extraHeaders: [],
            },
            singers: [{ index: 1, name: null, lines: [] }],
          };

      const session = yield* projects.create(input.target, (db) =>
        Effect.gen(function* () {
          yield* onProgress({ step: SAVING_THE_PROJECT, done: 0, total: 0 });
          yield* db
            .transaction((tx) =>
              Effect.gen(function* () {
                yield* writeChart(tx, chart);
                yield* writeMeta(tx, {
                  imported_from: source.importedFrom,
                  import_warnings: JSON.stringify(warnings),
                });
              }),
            )
            .pipe(orDiskFull);
          for (const file of files) {
            const size = Number((yield* fs.stat(file.path).pipe(Effect.orDie)).size);
            const row = yield* writeMedia(db, file, (written) =>
              onProgress({ step: `Saving ${file.fileName}`, done: written, total: size }),
            ).pipe(Effect.provideService(FileSystem.FileSystem, fs));
            if (file.role === "audio" && input.lyrics && input.lyrics.lines.length > 0) {
              yield* writeLyrics(db, row, input.lyrics).pipe(orDiskFull);
            }
            // The pitch the chart was made from, for the editor (a chart left empty has none yet).
            if (file.role === "vocals" && madePitch) yield* writePitch(db, row, madePitch);
          }
        }),
      );
      yield* drafts.discard(draft.id);
      yield* rememberChoices({
        ...(input.language ? { language: input.language } : {}),
        // Only a made chart says whether golden notes were wanted.
        ...(made && input.goldenNotes !== undefined ? { goldenNotes: input.goldenNotes } : {}),
      });
      return session;
    }),
  );
}

/**
 * The draft as a song folder for games in `input.folder`, without keeping a project: it becomes a project in a
 * scratch folder (`createDraftProject`, so the chart, lyrics, media and cover are exactly what creating one gives), is
 * exported in the set format and is removed again. A song folder already there is only replaced with `replace`; then
 * nothing is done and the draft stays.
 */
export function exportDraftSong(
  input: Omit<DraftExportInput, "folder"> & { folder: string },
  onProgress: (progress: Progress) => Effect.Effect<void> = () => Effect.void,
) {
  return Effect.scoped(
    Effect.gen(function* () {
      const fs = yield* FileSystem.FileSystem;
      const path = yield* Path.Path;
      const name = songFileName(input.artist, input.title);
      const existing = path.join(input.folder, name);
      if (!input.replace && (yield* fs.exists(existing).pipe(mapFileError(quoted(name), "check")))) {
        return { status: "exists", folder: existing } satisfies ExportResult;
      }
      const scratch = yield* fs
        .makeTempDirectoryScoped({ prefix: "tunestudio-export-" })
        .pipe(mapFileError("a temporary folder", "create"));
      const { folder: _folder, replace: _replace, ...draftInput } = input;
      const session = yield* createDraftProject(
        { ...draftInput, target: path.join(scratch, `${name}.tunestudio`) },
        onProgress,
      );
      const { exportFormat } = (yield* AppSettings.use((settings) => settings.get)).chart;
      return yield* exportSong(session, input.folder, true, exportFormat).pipe(
        Effect.ensuring(Projects.use((projects) => projects.close(session.id))),
      );
    }),
  );
}

/** The made chart with its golden notes made normal ones (golden rap becomes rap). */
function withoutGolden(chart: ProjectChart): ProjectChart {
  const plain = { golden: "normal", "golden-rap": "rap" } as const;
  return {
    ...chart,
    singers: chart.singers.map((singer) => ({
      ...singer,
      lines: singer.lines.map((line) => ({
        ...line,
        notes: line.notes.map((note) =>
          note.type === "golden" || note.type === "golden-rap" ? { ...note, type: plain[note.type] } : note,
        ),
      })),
    })),
  };
}

/** Offers this project's language and golden notes choice first for the next one; not being able to save that doesn't matter. */
function rememberChoices(change: Partial<Settings["newProject"]>) {
  if (Object.keys(change).length === 0) return Effect.void;
  return AppSettings.use((stored) => stored.remember(change)).pipe(Effect.ignore);
}
