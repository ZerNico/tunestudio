import type { JSX } from "@solidjs/web";
import { Button as ButtonPrimitive } from "@ui-sdk/solid/button";
import { For, Show } from "solid-js";
import BanIcon from "~icons/lucide/ban";
import ImagePlusIcon from "~icons/lucide/image-plus";
import LoaderCircleIcon from "~icons/lucide/loader-circle";

import { RadioGroup, RadioTile } from "~/components/ui/radio";
import { Tooltip, TooltipContent, TooltipTrigger } from "~/components/ui/tooltip";
import type { ChosenImage, CoverCandidate } from "~/lib/native/types";

/** The project's cover: a found one, an image the user picked, the source's own picture, or none. */
export type CoverSelection =
  | { kind: "found"; url: string }
  | { kind: "file"; image: ChosenImage }
  | { kind: "thumbnail" }
  | { kind: "none" };

const SOURCE_LABELS: Record<CoverCandidate["source"], string> = {
  itunes: "Apple Music",
  deezer: "Deezer",
  musicbrainz: "MusicBrainz",
};

/** Where a found cover comes from, in a few words, e.g. "Single · 2022 · MusicBrainz". */
export function describeCover(cover: CoverCandidate): string {
  const release = cover.release === "single" ? "Single" : cover.album;
  return [release, cover.year, SOURCE_LABELS[cover.source]].filter(Boolean).join(" · ");
}

export const tileClass =
  "relative flex aspect-square w-full min-w-0 cursor-pointer items-center justify-center overflow-hidden rounded-lg bg-popover-well ring-offset-2 ring-offset-popover transition-shadow hover:ring-1 hover:ring-sage-38";
/** The source's own picture, as the cover picker offers it: the video's thumbnail or the file's artwork. */
export interface OwnPicture {
  label: string;
  hint: string;
  /** A preview, or null when it can't be shown. */
  image: string | null;
  /** Fills the tile without a preview. */
  placeholder: JSX.Element;
}

/** One choice: the tile is the radio, named by `label` (read out, not shown), with its hint in a tooltip. */
function CoverRadio(props: {
  value: string;
  label: string;
  /** Shown on hover. */
  hint: string;
  testid: string;
  children: JSX.Element;
}) {
  return (
    <Tooltip type="description">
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

const valueOf = (selection: CoverSelection) => (selection.kind === "found" ? `found:${selection.url}` : selection.kind);

/**
 * Choosing the project's cover: album covers found for the song, best first, then the source's own picture (`own`;
 * none when it has none), an image the user picked, and no cover. `covers` is null while searching.
 */
export function CoverPicker(props: {
  covers: readonly CoverCandidate[] | null;
  own: OwnPicture | null;
  /** The image the user picked, offered as an option once there is one. */
  custom: ChosenImage | null;
  selected: CoverSelection;
  disabled?: boolean;
  onSelect: (selection: CoverSelection) => void;
  /** Opens the file dialog for an image. */
  onChooseFile: () => void;
}) {
  const select = (value: string | null) => {
    const custom = props.custom;
    if (value === "thumbnail" || value === "none") props.onSelect({ kind: value });
    else if (value === "file" && custom) props.onSelect({ kind: "file", image: custom });
    else if (value?.startsWith("found:")) props.onSelect({ kind: "found", url: value.slice("found:".length) });
  };
  return (
    <div class="flex flex-col gap-1.5" data-testid="cover-picker">
      <span id="cover-label" class="text-[10px] leading-none text-sage-68">
        Cover
      </span>
      {/* Square tiles that share the row, wrapping once they would get smaller than 72px. `contents`: the tiles
          and Choose share the grid, and only the tiles are radios. */}
      <div class="grid grid-cols-[repeat(auto-fill,minmax(72px,1fr))] gap-2.5 p-0.5">
        <RadioGroup
          aria-labelledby="cover-label"
          class="contents"
          value={valueOf(props.selected)}
          disabled={props.disabled}
          onValueChange={select}
        >
          <For each={props.covers ?? []}>
            {(cover) => (
              <CoverRadio
                value={`found:${cover.url}`}
                label={`${cover.artist}, ${cover.album ?? cover.title} (${SOURCE_LABELS[cover.source]})`}
                hint={describeCover(cover)}
                testid="cover-option"
              >
                <img src={cover.preview} alt="" class="size-full object-cover" />
              </CoverRadio>
            )}
          </For>
          {/* Searching: the found covers take this tile's place, in front of the others. */}
          <Show when={props.covers === null}>
            <span class={`${tileClass} pointer-events-none`} data-testid="cover-loading">
              <LoaderCircleIcon class="size-4 animate-spin text-primary" aria-hidden="true" />
              <span class="sr-only">Looking for covers</span>
            </span>
          </Show>
          <Show when={props.own}>
            {(own) => (
              <CoverRadio value="thumbnail" label={own().label} hint={own().hint} testid="cover-thumbnail">
                <Show when={own().image} fallback={own().placeholder}>
                  {(image) => <img src={image()} alt="" class="size-full object-cover" />}
                </Show>
              </CoverRadio>
            )}
          </Show>
          <Show when={props.custom}>
            {(image) => (
              <CoverRadio
                value="file"
                label="Your image"
                hint={image().path.split(/[\\/]/).at(-1) ?? ""}
                testid="cover-file"
              >
                <img src={image().preview} alt="" class="size-full object-cover" />
              </CoverRadio>
            )}
          </Show>
          <CoverRadio value="none" label="No cover" hint="No cover" testid="cover-none">
            <BanIcon class="size-5 text-popover-muted" />
          </CoverRadio>
        </RadioGroup>
        <ButtonPrimitive
          disabled={props.disabled}
          class={`${tileClass} flex-col gap-1 border border-dashed border-popover-line bg-transparent text-[9.5px] text-popover-muted outline-none focus-visible:ring-2 focus-visible:ring-ring data-disabled:pointer-events-none data-disabled:opacity-60`}
          aria-label="Choose an image"
          onClick={() => props.onChooseFile()}
          data-testid="cover-choose"
        >
          <ImagePlusIcon class="size-4" />
          Choose
        </ButtonPrimitive>
      </div>
    </div>
  );
}
