import { Toast, ToastAction, ToastClose, ToastDescription, ToastRegion, ToastTitle, toast } from "@ui-sdk/solid/toast";
import { Show } from "solid-js";
import CircleCheckIcon from "~icons/lucide/circle-check";
import InfoIcon from "~icons/lucide/info";
import TriangleAlertIcon from "~icons/lucide/triangle-alert";
import XIcon from "~icons/lucide/x";

import { errorMessage, isAbort } from "~/lib/native/errors";
import { cn } from "~/lib/utils";

import { buttonVariants } from "./button";

/**
 * ui-sdk's shared toaster: `toast(title)`, `toast.success` / `toast.error` with `{ description, action, duration }`,
 * `toast.update(id, changes)` and `toast.dismiss(id)`. `<Toaster />` shows them.
 */
export { toast };

/** An error as a toast: `title` says what failed, the error why. A stopped request (an abort) isn't one. */
export function toastError(title: string, error: unknown) {
  if (!isAbort(error)) toast.error(title, { description: errorMessage(error) });
}

/**
 * The toasts in the studio's notification style (dark green surface, bottom centre), at most 3 in a stack that
 * spreads out under the pointer. Place it once, beside the app.
 */
export function Toaster() {
  return (
    <ToastRegion
      align="center"
      class="mb-6 h-(--toast-front-height) w-[min(460px,calc(100vw-32px))] data-expanded:h-[calc(var(--toast-stack-height)+(var(--toast-count)-1)*8px)]"
    >
      {(item) => (
        <Toast
          class={cn(
            "absolute inset-x-0 bottom-0 z-[calc(100-var(--toast-index))] flex h-(--toast-height) items-start gap-3 overflow-hidden rounded-[9px] border border-sage-42 bg-sage-20 py-3 pr-2 pl-4 text-[11px] leading-[1.6] text-sage-88 shadow-[0_10px_45px_#0008] select-none data-[type=error]:border-stone-39 data-[type=error]:bg-stone-19 data-[type=error]:text-stone-85",
            // The stack: the newest in front, the ones behind it cut to its height and peeking out above, spread out
            // by their offsets while expanded. A swipe moves it by --toast-swipe-x/y; one that dismisses goes on down.
            "[translate:var(--toast-swipe-x,0px)_calc(var(--y)+var(--toast-swipe-y,0px))] scale-[calc(1-var(--toast-index)*0.05)] [--y:calc(var(--toast-index)*-8px)] not-data-expanded:not-data-front:h-(--toast-front-height) data-expanded:scale-100 data-expanded:[--y:calc(-1*(var(--toast-offset)+var(--toast-index)*8px))]",
            "transition-[opacity,translate,scale,height] duration-200 data-ending-style:opacity-0 data-starting-style:opacity-0 data-starting-style:data-front:[--y:6px] data-swiping:transition-none data-ending-style:data-[swipe-direction=down]:[--y:150%] motion-reduce:transition-opacity",
          )}
        >
          <span class="mt-px flex text-primary-text in-data-[type=error]:text-destructive [&>svg]:size-4">
            <Show when={item.type === "error"} fallback={item.type === "success" ? <CircleCheckIcon /> : <InfoIcon />}>
              <TriangleAlertIcon />
            </Show>
          </span>
          <div class="flex min-w-0 flex-1 flex-col gap-0.5">
            <ToastTitle class="m-0 text-[12px] font-semibold text-foreground" />
            <ToastDescription class="m-0" />
          </div>
          <Show when={item.action}>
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
      )}
    </ToastRegion>
  );
}
