/**
 * The piano roll's right-click menu. On a note it is for the selection (the note joins it unless it is in it already):
 * every action the keys have, with its key, so the menu also teaches them (in a duet, who sings the notes too). On empty space: Chart range, Paste and Select all.
 */
import type { JSX } from "@solidjs/web";
import { createSignal, For, Show } from "solid-js";

import {
  ContextMenu,
  ContextMenuCheckboxItem,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuRadioGroup,
  ContextMenuRadioItem,
  ContextMenuSeparator,
  ContextMenuShortcut,
  ContextMenuSub,
  ContextMenuSubContent,
  ContextMenuSubTrigger,
  ContextMenuTrigger,
} from "~/components/ui/context-menu";
import { NOTE_FLAGS, type NoteFlag } from "~/lib/editor/edits";
import { keyOf } from "~/lib/editor/shortcuts";

export interface NoteMenuActions {
  /** The menu is opening: whether it was over a note (which joins the selection). */
  open: () => boolean;
  canAutoPitch: () => boolean;
  autoPitch: () => void;
  canChartRange: () => boolean;
  chartRange: () => void;
  canSplitAtPlayhead: () => boolean;
  splitAtPlayhead: () => void;
  canMerge: () => boolean;
  merge: () => void;
  lineBreakAfter: () => void;
  /** Edits the lyrics of the selected notes' first line as text. */
  editLineLyrics: () => void;
  /** The singers of a duet (none: solo), for Sung by. */
  singers: () => { index: number; label: string }[];
  /** Which singers (indexes) sing the selected notes. */
  sungBy: () => number[];
  assign: (index: number) => void;
  /** The singer Copy to copies to (null: the selection is both singers'), named. */
  copyTarget: () => string | null;
  copyToOther: () => void;
  flagOn: (flag: NoteFlag) => boolean;
  toggleFlag: (flag: NoteFlag) => void;
  cut: () => void;
  copy: () => void;
  paste: () => void;
  remove: () => void;
  selectAll: () => void;
}

export function NoteMenu(props: { actions: NoteMenuActions; children: JSX.Element }) {
  const [onNote, setOnNote] = createSignal(false);
  /** The singer of every selected note, or null when the selection is both singers'. */
  const singerOfAll = () => {
    const [first, ...others] = props.actions.sungBy();
    return first !== undefined && others.every((index) => index === first) ? String(first) : null;
  };
  return (
    <ContextMenu>
      <ContextMenuTrigger
        class="flex min-h-0 min-w-0 flex-1"
        onContextMenu={() => setOnNote(props.actions.open())}
        data-testid="note-menu-trigger"
      >
        {props.children}
      </ContextMenuTrigger>
      <ContextMenuContent class="min-w-[200px]" data-testid="note-menu">
        <ContextMenuItem
          disabled={!props.actions.canChartRange()}
          onSelect={() => {
            props.actions.chartRange();
          }}
        >
          Chart range
        </ContextMenuItem>
        <Show
          when={onNote()}
          fallback={
            <>
              <ContextMenuItem
                onSelect={() => {
                  props.actions.paste();
                }}
              >
                Paste
                <ContextMenuShortcut>{keyOf("paste")}</ContextMenuShortcut>
              </ContextMenuItem>
              <ContextMenuItem
                onSelect={() => {
                  props.actions.selectAll();
                }}
              >
                Select all
                <ContextMenuShortcut>{keyOf("selectAll")}</ContextMenuShortcut>
              </ContextMenuItem>
            </>
          }
        >
          <ContextMenuItem
            disabled={!props.actions.canAutoPitch()}
            onSelect={() => {
              props.actions.autoPitch();
            }}
          >
            Auto pitch
            <ContextMenuShortcut>{keyOf("autoPitch")}</ContextMenuShortcut>
          </ContextMenuItem>
          <ContextMenuSeparator />
          <ContextMenuItem
            disabled={!props.actions.canSplitAtPlayhead()}
            onSelect={() => {
              props.actions.splitAtPlayhead();
            }}
          >
            Split at playhead
            <ContextMenuShortcut>{keyOf("splitAtPlayhead")}</ContextMenuShortcut>
          </ContextMenuItem>
          <ContextMenuItem
            disabled={!props.actions.canMerge()}
            onSelect={() => {
              props.actions.merge();
            }}
          >
            Merge
            <ContextMenuShortcut>{keyOf("merge")}</ContextMenuShortcut>
          </ContextMenuItem>
          <ContextMenuItem
            onSelect={() => {
              props.actions.lineBreakAfter();
            }}
          >
            Line break after
            <ContextMenuShortcut>{keyOf("lineBreak")}</ContextMenuShortcut>
          </ContextMenuItem>
          <ContextMenuItem
            onSelect={() => {
              props.actions.editLineLyrics();
            }}
          >
            Edit line lyrics
          </ContextMenuItem>
          <Show when={props.actions.singers().length > 1}>
            <ContextMenuSeparator />
            <ContextMenuSub>
              <ContextMenuSubTrigger>Sung by</ContextMenuSubTrigger>
              <ContextMenuSubContent class="min-w-[160px]">
                {/* Nothing is checked while the selection is both singers'. */}
                <ContextMenuRadioGroup
                  aria-label="Sung by"
                  value={singerOfAll()}
                  onValueChange={(value) => {
                    props.actions.assign(Number(value));
                  }}
                >
                  <For each={props.actions.singers()}>
                    {(singer) => (
                      <ContextMenuRadioItem value={String(singer.index)} closeOnSelect>
                        <span
                          data-singer={singer.index}
                          class="size-2 rounded-full bg-primary data-[singer=2]:bg-violet-text"
                          aria-hidden="true"
                        />
                        {singer.label}
                      </ContextMenuRadioItem>
                    )}
                  </For>
                </ContextMenuRadioGroup>
              </ContextMenuSubContent>
            </ContextMenuSub>
            <ContextMenuItem
              disabled={!props.actions.copyTarget()}
              onSelect={() => {
                props.actions.copyToOther();
              }}
            >
              Copy to {props.actions.copyTarget() ?? "the other singer"}
            </ContextMenuItem>
          </Show>
          <ContextMenuSeparator />
          <For each={NOTE_FLAGS}>
            {(item) => (
              <ContextMenuCheckboxItem
                value={item.flag}
                checked={props.actions.flagOn(item.flag)}
                onCheckedChange={() => {
                  props.actions.toggleFlag(item.flag);
                }}
                closeOnSelect
              >
                {item.label}
                <ContextMenuShortcut>{item.key}</ContextMenuShortcut>
              </ContextMenuCheckboxItem>
            )}
          </For>
          <ContextMenuSeparator />
          <ContextMenuItem
            onSelect={() => {
              props.actions.cut();
            }}
          >
            Cut
            <ContextMenuShortcut>{keyOf("cut")}</ContextMenuShortcut>
          </ContextMenuItem>
          <ContextMenuItem
            onSelect={() => {
              props.actions.copy();
            }}
          >
            Copy
            <ContextMenuShortcut>{keyOf("copy")}</ContextMenuShortcut>
          </ContextMenuItem>
          <ContextMenuItem
            onSelect={() => {
              props.actions.paste();
            }}
          >
            Paste
            <ContextMenuShortcut>{keyOf("paste")}</ContextMenuShortcut>
          </ContextMenuItem>
          <ContextMenuSeparator />
          <ContextMenuItem
            destructive
            onSelect={() => {
              props.actions.remove();
            }}
          >
            Delete
            <ContextMenuShortcut>{keyOf("delete")}</ContextMenuShortcut>
          </ContextMenuItem>
        </Show>
      </ContextMenuContent>
    </ContextMenu>
  );
}
