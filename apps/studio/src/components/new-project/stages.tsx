import { createSignal, Show } from "solid-js";
import FolderOutputIcon from "~icons/lucide/folder-output";

import { ReplaceExportDialog } from "~/components/project/replace-export-dialog";
import { Button } from "~/components/ui/button";
import { Note } from "~/components/ui/note";
import { ProgressBar } from "~/components/ui/progress-bar";
import { toast } from "~/components/ui/toast";
import { revealLabel } from "~/lib/desktop";
import { formatFileSize } from "~/lib/format";
import { languageName } from "~/lib/languages";
import { native } from "~/lib/native/client";
import { errorMessage } from "~/lib/native/errors";
import { follow, percentOf } from "~/lib/native/progress";
import type { Progress, OpenedProject } from "~/lib/native/types";
import { SAVING_THE_PROJECT } from "~/lib/steps";

import { ChartChoice } from "./chart-choice";
import type { Stage } from "./flow-runner";
import { LyricsReview } from "./lyrics-review";
import type { NewProject } from "./new-project";
import { SummaryRow } from "./summary";

/** The lyrics the project starts with: found online, heard in the song, or the user's own. */
export function lyricsStage(project: NewProject): Stage {
  return {
    id: "lyrics",
    tag: "Lyrics",
    enter: () => project.searchLyricsIfChanged(),
    canAdvance: () =>
      !(project.lyricsSource() === "found" && project.lyricsSearch().status === "searching") &&
      // Saving removes the draft that listening still reads from.
      project.listening().status !== "listening",
    body: () => (
      <LyricsReview
        search={project.lyricsSearch()}
        listening={project.listening()}
        listeningModelMissing={project.models()?.whisper === false}
        source={project.lyricsSource()}
        ownText={project.ownLyrics()}
        videoDuration={project.basis()?.duration ?? null}
        language={project.chosenLanguage()}
        onSource={project.pickLyricsSource}
        onOwnText={project.editLyrics}
        onRetry={project.retryLyrics}
        onListen={(heard) => void project.listen(heard)}
      />
    ),
  };
}

/** Whether to make the chart now; Next makes it (once for the same lyrics and language) and keeps it in the draft. */
export function chartStage(project: NewProject): Stage {
  const [making, setMaking] = createSignal<Progress | null | undefined>(undefined);
  const [error, setError] = createSignal<string | null>(null);
  return {
    id: "chart",
    tag: "Chart",
    enter: () => setError(null),
    canAdvance: () => true,
    run: async (signal) => {
      setError(null);
      const draft = project.draft();
      const language = project.songLanguage();
      const lyrics = project.projectLyrics();
      if (!project.wantsChart() || project.currentChart()) return true;
      if (!draft || !language || !lyrics) return false;
      // Main forgets the chart it had as soon as a new one is started; so does this side.
      project.setMadeChart(null);
      setMaking(null);
      try {
        const made = await follow(
          () =>
            native.drafts.makeChart(
              { draftId: draft.draftId, lines: lyrics.lines, source: lyrics.source, language },
              { signal },
            ),
          signal,
          setMaking,
        );
        if (!made) return false;
        project.setMadeChart(made);
        return true;
      } catch (failure) {
        setError(errorMessage(failure));
        return false;
      } finally {
        setMaking(undefined);
      }
    },
    body: () => (
      <>
        <ChartChoice
          language={project.songLanguage()}
          makeChart={project.makeChart()}
          hasLyrics={project.projectLyrics() !== null}
          modelsMissing={project.models() ? !project.models()!.chart : null}
          made={project.currentChart()}
          making={making()}
          disabled={making() !== undefined}
          onLanguage={project.setLanguage}
          onMakeChart={project.setMakeChart}
          goldenNotes={project.goldenNotes()}
          onGoldenNotes={project.setGoldenNotes}
        />
        <Show when={error()}>
          {(message) => (
            <Note tone="error" testid="chart-error">
              {message()} You can save the project without a chart and add the notes in the editor.
            </Note>
          )}
        </Show>
      </>
    ),
  };
}

const lineCount = (count: number) => `${count} ${count === 1 ? "line" : "lines"}`;

/** The lyrics in a few words. */
function describeLyrics(project: NewProject): string {
  const lyrics = project.projectLyrics();
  if (!lyrics) return "None. The project starts without lyrics.";
  const from = { lrclib: "from LRCLIB", whisper: "heard in the song", user: "written by you" }[lyrics.source];
  return `${lineCount(lyrics.lines.length)} ${from}`;
}

/** The cover in a few words. */
function describeCover(project: NewProject, sourcePicture: string): string {
  const choice = project.coverChoice();
  if (choice.kind === "none") return "None";
  if (choice.kind === "thumbnail") return sourcePicture;
  if (choice.kind === "file") return "Your image";
  const found = project.covers()?.find((candidate) => candidate.url === choice.url);
  return found?.album ? `The cover of “${found.album}”` : "A cover found online";
}

/** The media in a few words. */
function describeMedia(project: NewProject): string {
  const draft = project.draft();
  if (!draft) return "";
  const parts = [`Audio (${formatFileSize(draft.audio.size)})`];
  if (draft.video) parts.push(`video (${formatFileSize(draft.video.size)})`);
  parts.push("the voice separated from the music");
  return parts.join(", ");
}

/**
 * The last stage: what the project will be made of (Back leads to where each was chosen), and "Create project",
 * which asks where to save and writes the project. "Export song folder…" writes the song for games (and other
 * editors) instead, without keeping a project, and closes the dialog.
 */
export function finishStage(
  project: NewProject,
  options: {
    /** What the source's own picture is called ("The video's thumbnail"). */
    sourcePicture: string;
    onOpened: (opened: OpenedProject) => void;
    /** The song was exported instead of made a project: the dialog closes. */
    onExported: () => void;
  },
): Stage {
  const [saving, setSaving] = createSignal<Progress | null | undefined>(undefined);
  const [error, setError] = createSignal<string | null>(null);
  /** An export's song folder that is there already, asked about before it is replaced. */
  const [replacing, setReplacing] = createSignal<{ folder: string; existing: string } | null>(null);

  /** What the project is made of, for creating it or exporting it. */
  const choices = (draftId: string) => ({
    draftId,
    artist: project.artist().trim(),
    title: project.title().trim(),
    year: project.songSource()?.year ?? project.basis()?.year ?? null,
    genre: project.songSource()?.genre ?? null,
    cover: project.coverChoice(),
    lyrics: project.projectLyrics(),
    language: project.songLanguage(),
    chart: project.wantsChart() && project.currentChart() ? ("made" as const) : ("empty" as const),
    goldenNotes: project.goldenNotes(),
  });

  /** Exports the song folder into `folder`, replacing one there only with `replace`. */
  const exportTo = async (folder: string, replace: boolean) => {
    const draft = project.draft();
    if (!draft) return;
    setError(null);
    setSaving(null);
    try {
      const result = await follow(
        () => native.drafts.exportSong({ ...choices(draft.draftId), folder, replace }),
        new AbortController().signal,
        setSaving,
      );
      if (!result) return;
      if (result.status === "exists") {
        setReplacing({ folder, existing: result.folder });
        return;
      }
      project.markSaved();
      toast.add({
        type: "success",
        title: "Exported for games",
        description: [result.folder, ...result.warnings].join(" "),
        actionProps: {
          children: revealLabel,
          onClick: () => void native.files.reveal({ path: result.folder }).catch(() => {}),
        },
      });
      options.onExported();
    } catch (failure) {
      setError(errorMessage(failure));
    } finally {
      setSaving(undefined);
    }
  };

  const exportSongFolder = async () => {
    setError(null);
    try {
      const folder = await native.dialogs.chooseExportFolder();
      if (folder) await exportTo(folder, false);
    } catch (failure) {
      setError(errorMessage(failure));
    }
  };
  return {
    id: "finish",
    tag: "Finish",
    primary: "Create project",
    // Once saving starts, the draft goes into the project: stopping halfway would leave neither.
    stoppable: false,
    enter: () => setError(null),
    canAdvance: () => project.draft() !== null,
    run: async (signal) => {
      setError(null);
      const draft = project.draft();
      if (!draft) return false;
      let target: string | null;
      try {
        target = await native.dialogs.chooseProjectLocation({
          name: `${project.artist().trim()} - ${project.title().trim()}`,
        });
      } catch (failure) {
        setError(errorMessage(failure));
        return false;
      }
      if (!target || signal.aborted) return false;
      setSaving(null);
      try {
        const opened = await follow(
          () => native.drafts.create({ ...choices(draft.draftId), target }, { signal }),
          signal,
          setSaving,
        );
        if (!opened) return false;
        project.markSaved();
        options.onOpened(opened);
        return true;
      } catch (failure) {
        setError(errorMessage(failure));
        return false;
      } finally {
        setSaving(undefined);
      }
    },
    body: () => {
      const language = () => project.songLanguage();
      const chart = () => project.currentChart();
      return (
        <>
          <ul class="m-0 flex list-none flex-col divide-y divide-popover-line p-0" data-testid="finish-summary">
            <SummaryRow label="Song" testid="finish-song">
              {project.artist().trim()} – {project.title().trim()}
              <Show when={language()}>
                {(code) => <span class="text-popover-muted"> · {languageName(code())}</span>}
              </Show>
            </SummaryRow>
            <SummaryRow label="Cover" testid="finish-cover">
              {describeCover(project, options.sourcePicture)}
            </SummaryRow>
            <SummaryRow label="Lyrics" testid="finish-lyrics">
              {describeLyrics(project)}
            </SummaryRow>
            <SummaryRow label="Chart" testid="finish-chart">
              <Show when={project.wantsChart() && chart()} fallback="Empty, to add the notes in the editor">
                {(made) => (
                  <>
                    Made: {made().notes} notes in {lineCount(made().lines)}
                  </>
                )}
              </Show>
            </SummaryRow>
            <SummaryRow label="Media" testid="finish-media">
              {describeMedia(project)}
              <Show when={project.draft()?.videoProblem}>
                {(problem) => <span class="block text-amber-73">No video: {problem()}</span>}
              </Show>
            </SummaryRow>
          </ul>
          <div class="flex items-center justify-between gap-3">
            <span class="text-[11px] text-popover-muted">Only need the song for a game or another editor?</span>
            <Button
              variant="outline"
              size="sm"
              disabled={saving() !== undefined || project.draft() === null}
              onClick={() => void exportSongFolder()}
              data-testid="finish-export"
            >
              <FolderOutputIcon />
              Export song folder…
            </Button>
          </div>
          <ReplaceExportDialog
            target={replacing()}
            onCancel={() => setReplacing(null)}
            onReplace={(folder) => {
              setReplacing(null);
              void exportTo(folder, true);
            }}
          />
          <Show when={saving() !== undefined}>
            <div class="flex flex-col gap-2" data-testid="finish-progress">
              <span class="text-[11px] text-popover-foreground" aria-live="polite">
                {saving()?.step ?? SAVING_THE_PROJECT}…
              </span>
              <ProgressBar label="Saving progress" value={percentOf(saving() ?? null)} />
            </div>
          </Show>
          <Show when={error()}>
            {(message) => (
              <Note tone="error" testid="finish-error">
                {message()}
              </Note>
            )}
          </Show>
        </>
      );
    },
  };
}
