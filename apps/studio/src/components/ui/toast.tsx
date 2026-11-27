import type { JSX } from "@solidjs/web";
import {
  createToaster,
  Toast,
  ToastAction,
  ToastClose,
  type ToastData,
  ToastDescription,
  type ToastOptions as ToastDataOptions,
  ToastRegion,
  ToastTitle,
} from "@ui-sdk/solid/toast";
import { Show } from "solid-js";
import CircleCheckIcon from "~icons/lucide/circle-check";
import InfoIcon from "~icons/lucide/info";
import TriangleAlertIcon from "~icons/lucide/triangle-alert";
import XIcon from "~icons/lucide/x";

import { errorMessage, isAbort } from "~/lib/native/errors";
import { cn } from "~/lib/utils";

import { buttonVariants } from "./button";

/** What `toast.add` and `toast.update` take. */
export type ToastOptions = {
  title?: JSX.Element;
  description?: JSX.Element;
  /** "success", "info" (the default look) or "error". */
  type?: "success" | "info" | "error";
  /** How long it shows, in ms (5000 by default); 0 keeps it until it's dismissed. */
  timeout?: number;
  /** A button in the toast. Pressing it leaves the toast open, so its handler can update or close it. */
  actionProps?: { children: JSX.Element; onClick: () => void };
};

const toaster = createToaster();

function toData(options: ToastOptions) {
  const data: ToastDataOptions<JSX.Element> = {};
  if ("title" in options) data.title = options.title;
  if ("description" in options) data.description = options.description;
  if (options.type) data.type = options.type;
  if (options.timeout !== undefined) data.duration = options.timeout === 0 ? Infinity : options.timeout;
  if ("actionProps" in options) {
    const action = options.actionProps;
    data.action = action && { label: action.children, onAction: () => action.onClick(), dismiss: false };
  }
  return data;
}

/**
 * Toasts on ui-sdk's Toast, in the studio's notification style (dark green surface, bottom centre).
 * Show one from anywhere with `toast.add({ title, description, type })`, which returns its id for
 * `toast.update(id, changes)` and `toast.close(id)`.
 */
export const toast = {
  add: (options: ToastOptions) => toaster(toData(options)),
  update: (id: string, options: ToastOptions) => toaster.update(id, toData(options)),
  close: (id: string) => toaster.dismiss(id),
};

/** An error as a toast: `title` says what failed, the error why. A stopped request (an abort) isn't one. */
export function toastError(title: string, error: unknown) {
  if (!isAbort(error)) toast.add({ type: "error", title, description: errorMessage(error) });
}

/** Shows the toasts (at most 3 at once) over everything; wrap the app in it. */
export function Toaster(props: { children?: JSX.Element }) {
  return (
    <>
      {props.children}
      <ToastRegion
        toaster={toaster}
        side="bottom"
        align="center"
        maxVisible={3}
        // The popover's own inset, margin, border and colours are the browser's; the region sits bottom centre.
        class="top-auto right-auto bottom-6 left-1/2 m-0 h-auto w-[min(460px,calc(100vw-32px))] -translate-x-1/2 overflow-visible border-0 bg-transparent p-0 outline-none *:data-[slot=toast-list]:flex *:data-[slot=toast-list]:flex-col-reverse *:data-[slot=toast-list]:gap-2"
      >
        {(item) => <ToastItem item={item} />}
      </ToastRegion>
    </>
  );
}

function ToastItem(props: { item: ToastData<JSX.Element> }) {
  return (
    <Toast
      class={(state) =>
        cn(
          // While swiping, ui-sdk keeps the offset in --toast-swipe-x/y; the toast moves by it (without a transition),
          // and a swipe that dismisses continues down from there. --y is the enter and leave offset.
          "flex [translate:var(--toast-swipe-x,0px)_calc(var(--toast-swipe-y,0px)+var(--y,0px))] items-start gap-3 rounded-[9px] border border-sage-42 bg-sage-20 py-3 pr-2 pl-4 text-[11px] leading-[1.6] text-sage-88 shadow-[0_10px_45px_#0008] transition-[opacity,translate] duration-200 select-none data-ending-style:opacity-0 data-ending-style:[--y:6px] data-starting-style:opacity-0 data-starting-style:[--y:6px] data-swiping:transition-none data-ending-style:data-[swipe-direction=down]:[--y:150%]",
          state.type === "error" && "border-stone-39 bg-stone-19 text-stone-85",
        )
      }
    >
      <span class="mt-px flex text-primary-text in-data-[type=error]:text-destructive [&>svg]:size-4">
        <Show
          when={props.item.type === "error"}
          fallback={props.item.type === "success" ? <CircleCheckIcon /> : <InfoIcon />}
        >
          <TriangleAlertIcon />
        </Show>
      </span>
      <div class="flex min-w-0 flex-1 flex-col gap-0.5">
        <ToastTitle class="m-0 text-[12px] font-semibold text-foreground" />
        <ToastDescription class="m-0" />
      </div>
      <Show when={props.item.action}>
        <ToastAction class={cn(buttonVariants({ variant: "outline", size: "xs" }), "mt-px")} />
      </Show>
      <ToastClose
        aria-label="Dismiss notification"
        // Taller than a line of text: it overhangs the padding, so a one-line toast's text sits in the middle.
        class={cn(buttonVariants({ variant: "ghost", size: "icon-sm" }), "-my-1")}
      >
        <XIcon class="size-3.5" />
      </ToastClose>
    </Toast>
  );
}
