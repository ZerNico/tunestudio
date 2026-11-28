/**
 * Changing the song's cover, in a dialog of its own (from "Change" in the song's files): tiles like setup's cover
 * picker: the cover the song has now, covers found online (looked for when this opens), none, and
 * choosing an image file. Picking a tile changes it at once (not part of undo) and closes the dialog.
 */
import type { JSX } from "@solidjs/web";
import { createSignal, For, onCleanup, onSettled, Show } from "solid-js";
import BanIcon from "~icons/lucide/ban";
import ImagePlusIcon from "~icons/lucide/image-plus";
import LoaderCircleIcon from "~icons/lucide/loader-circle";

import { describeCover, tileClass } from "~/components/new-project/cover-picker";
import { Button } from "~/components/ui/button";
import {
  Dialog,
  DialogBody,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "~/components/ui/dialog";
import { RadioGroup, RadioTile } from "~/components/ui/radio";
import { Tooltip, TooltipContent, TooltipTrigger } from "~/components/ui/tooltip";
import type { ArtworkChoice } from "~/lib/native/contract";
import type { ChosenImage, CoverCandidate } from "~/lib/native/types";

export type ArtworkRole = "cover" | "background";

export interface ArtworkActions {
  /** Replaces (or removes) the cover or background; rejects with what went wrong. */
  set: (role: ArtworkRole, choice: ArtworkChoice) => Promise<void>;
  findCovers: () => Promise<readonly CoverCandidate[]>;
  chooseImage: () => Promise<ChosenImage | null>;
  /** Shows what went wrong. */
  onError: (title: string, error: unknown) => void;
}

const SOURCE_LABELS: Record<CoverCandidate["source"], string> = {
  itunes: "Apple Music",
  deezer: "Deezer",
  musicbrainz: "MusicBrainz",
};

/** One cover to pick: its picture, its name for screen readers and agents, and a hint on hover. */
function CoverTile(props: { value: string; label: string; hint: string; testid: string; children: JSX.Element }) {
  return (
    <Tooltip>
      <TooltipTrigger
        render={(triggerProps) => (
          <RadioTile {...triggerProps} value={props.value} data-testid={props.testid}>
            {props.children}
            <span class="sr-only">{props.label}</span>
          </RadioTile>
        )}
      />
      <TooltipContent>{props.hint}</TooltipContent>
    </Tooltip>
  );
}

/** The radio value of no cover; the others are the song's ("song") and found covers' URLs. */
const NONE = "none";

/** The tiles; `onDone` once a choice is applied. */
function CoverTiles(props: { url: string | undefined; actions: ArtworkActions; onDone: () => void }) {
  const [busy, setBusy] = createSignal(false);
  /**
   * The tile picked: whatever the song has ("song"), a found cover (by URL) or none. A change that fails goes back to what the song
   * has, so the radio of the tile that failed is unticked and can be picked again.
   */
  const [picked, setPicked] = createSignal<"song" | string | null>("song");
  /** Closed (and maybe opened again) while a change was under way: that change doesn't close the new one. */
  let gone = false;
  onCleanup(() => (gone = true));
  /** Found covers: null while looking. */
  const [covers, setCovers] = createSignal<readonly CoverCandidate[] | null>(null);
  onSettled(() => {
    props.actions.findCovers().then(setCovers, (error: unknown) => {
      setCovers([]);
      props.actions.onError("Couldn't look for covers", error);
    });
  });
  /** Changes the cover to `choice` (for a file, the one the user picks; none picked: nothing changes). */
  const apply = async (choice: ArtworkChoice | "file") => {
    setBusy(true);
    try {
      if (choice !== "file")
        setPicked(choice.kind === "found" ? choice.url : choice.kind === "none" ? null : "current");
      let chosen = choice;
      if (chosen === "file") {
        const image = await props.actions.chooseImage();
        if (!image) return;
        chosen = { kind: "file", path: image.path };
      }
      await props.actions.set("cover", chosen);
      if (!gone) props.onDone();
    } catch (error) {
      setPicked("song");
      props.actions.onError("Couldn't change the cover", error);
    } finally {
      setBusy(false);
    }
  };
  const value = () => {
    const tile = picked();
    return tile === null || (tile === "song" && !props.url) ? NONE : tile;
  };
  return (
    <div class="grid grid-cols-[repeat(auto-fill,minmax(80px,1fr))] gap-2.5 p-0.5" data-testid="cover-tiles">
      {/* `contents`: the tiles and Choose share the grid, and only the tiles are radios. Read-only while busy, not
          disabled: a disabled radio can't be focused, so its tooltip would never show to keyboard users. */}
      <RadioGroup
        aria-label="Song cover"
        aria-busy={busy() ? "true" : "false"}
        readOnly={busy()}
        class="contents"
        value={value()}
        onValueChange={(next) => {
          if (next === NONE) void apply({ kind: "none" });
          else if (next && next !== "song") void apply({ kind: "found", url: next });
        }}
      >
        <Show when={props.url}>
          {(url) => (
            <CoverTile value="song" label="The song's cover" hint="The song's cover now" testid="cover-current">
              <img src={url()} alt="" class="size-full object-cover" />
            </CoverTile>
          )}
        </Show>
        <For each={covers() ?? []}>
          {(cover) => (
            <CoverTile
              value={cover.url}
              label={`${cover.artist}, ${cover.album ?? cover.title} (${SOURCE_LABELS[cover.source]})`}
              hint={describeCover(cover)}
              testid="cover-option"
            >
              <img src={cover.preview} alt="" class="size-full object-cover" />
            </CoverTile>
          )}
        </For>
        <Show when={covers() === null}>
          <span class={`${tileClass} pointer-events-none`} data-testid="cover-loading">
            <LoaderCircleIcon class="size-4 animate-spin text-primary" aria-hidden="true" />
            <span class="sr-only">Looking for covers</span>
          </span>
        </Show>
        <CoverTile value={NONE} label="No cover" hint="No cover" testid="cover-none">
          <BanIcon class="size-5 text-popover-muted" />
        </CoverTile>
      </RadioGroup>
      <Button
        variant="tile"
        size="tile"
        disabled={busy()}
        aria-label="Choose an image"
        onClick={() => void apply("file")}
        data-testid="cover-choose"
      >
        <ImagePlusIcon class="size-4" />
        Choose
      </Button>
    </div>
  );
}

export function CoverDialog(props: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  url: string | undefined;
  actions: ArtworkActions;
}) {
  return (
    <Dialog open={props.open} onOpenChange={(open: boolean) => props.onOpenChange(open)}>
      <DialogContent
        class="w-[min(520px,calc(100vw-32px))]"
        closeLabel="Close the cover dialog"
        data-testid="cover-dialog"
      >
        <DialogHeader>
          <DialogTitle>Change the cover</DialogTitle>
          <DialogDescription>Covers found for the song, an image of yours, or none.</DialogDescription>
        </DialogHeader>
        <DialogBody>
          {/* Only while open: the search runs when the dialog opens. */}
          <Show when={props.open}>
            <CoverTiles url={props.url} actions={props.actions} onDone={() => props.onOpenChange(false)} />
          </Show>
        </DialogBody>
      </DialogContent>
    </Dialog>
  );
}
