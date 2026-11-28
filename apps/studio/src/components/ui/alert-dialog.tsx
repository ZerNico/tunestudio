import type { JSX } from "@solidjs/web";
import {
  AlertDialog,
  AlertDialogBackdrop as AlertDialogPrimitiveBackdrop,
  AlertDialogClose,
  AlertDialogContent as AlertDialogPrimitiveContent,
  AlertDialogDescription as AlertDialogPrimitiveDescription,
  AlertDialogTitle as AlertDialogPrimitiveTitle,
  createConfirm,
} from "@ui-sdk/solid/alert-dialog";
import { type ComponentProps, omit, Show } from "solid-js";

import { cn, stateClass } from "~/lib/utils";

import { Button } from "./button";

/**
 * shadcn/ui Alert Dialog on ui-sdk, in the studio's dialog look (`dialog.tsx`): always modal, never closed by an
 * outside press, no close button. The root, trigger and close as they are; `AlertDialogClose value="confirm"` is the
 * agreeing answer.
 */
export { AlertDialog, AlertDialogClose };
export { AlertDialogTrigger } from "@ui-sdk/solid/alert-dialog";

/** The alert dialog with its blurred backdrop. */
export function AlertDialogContent(props: ComponentProps<typeof AlertDialogPrimitiveContent>) {
  const rest = omit(props, "class");
  return (
    <>
      <AlertDialogPrimitiveBackdrop class="fixed inset-0 bg-gray-2-a72 backdrop-blur-[5px] transition-opacity duration-100 data-ending-style:opacity-0 data-starting-style:opacity-0 motion-reduce:transition-none" />
      <AlertDialogPrimitiveContent
        class={(state) =>
          cn(
            "fixed top-1/2 left-1/2 flex max-h-[calc(100dvh-50px)] w-[min(440px,calc(100vw-32px))] -translate-x-1/2 -translate-y-1/2 flex-col overflow-hidden rounded-[13px] border border-popover-border bg-popover text-popover-foreground shadow-[0_32px_120px_#000a] transition-[opacity,scale,filter] duration-100 outline-none data-ending-style:scale-[.98] data-ending-style:opacity-0 data-starting-style:scale-[.98] data-starting-style:opacity-0 motion-reduce:transition-none",
            stateClass(props.class, state),
          )
        }
        {...rest}
      />
    </>
  );
}

/** The question and what agreeing does. */
export function AlertDialogHeader(props: JSX.HTMLAttributes<HTMLDivElement>) {
  const rest = omit(props, "class");
  return (
    <div
      data-slot="alert-dialog-header"
      class={cn("flex shrink-0 flex-col gap-[9px] px-[25px] pt-[25px] pb-5", props.class as string)}
      {...rest}
    />
  );
}

/** The answers, below a hairline: the least destructive first. */
export function AlertDialogFooter(props: JSX.HTMLAttributes<HTMLDivElement>) {
  const rest = omit(props, "class");
  return (
    <div
      data-slot="alert-dialog-footer"
      class={cn(
        "flex shrink-0 justify-end gap-[9px] rounded-b-[13px] border-t border-popover-line bg-sage-11 px-[25px] py-[17px]",
        props.class as string,
      )}
      {...rest}
    />
  );
}

/** The question; names the dialog. */
export function AlertDialogTitle(props: ComponentProps<typeof AlertDialogPrimitiveTitle>) {
  const rest = omit(props, "class");
  return (
    <AlertDialogPrimitiveTitle
      class={(state) => cn("m-0 text-[21px] leading-[1.3] font-[550] tracking-[-.6px]", stateClass(props.class, state))}
      {...rest}
    />
  );
}

/** What agreeing does; describes the dialog. */
export function AlertDialogDescription(props: ComponentProps<typeof AlertDialogPrimitiveDescription>) {
  const rest = omit(props, "class");
  return (
    <AlertDialogPrimitiveDescription
      class={(state) => cn("m-0 text-[11px] leading-[1.8] text-popover-muted", stateClass(props.class, state))}
      {...rest}
    />
  );
}

/** A question for `askToConfirm`. */
export interface ConfirmQuestion {
  title: string;
  description?: string;
  /** The agreeing button's text ("OK" by default). */
  confirmLabel?: string;
  /** The other button's text ("Cancel" by default). */
  cancelLabel?: string;
  /** Draws the agreeing button as destructive. */
  destructive?: boolean;
}

const ask = createConfirm<ConfirmQuestion>();

/**
 * Asks the person a question in the studio's alert dialog (`ConfirmHost` shows it) and resolves true when they
 * agree. Questions wait their turn; aborting `signal` closes this one unanswered (false).
 */
export async function askToConfirm(question: ConfirmQuestion, options: { signal?: AbortSignal } = {}) {
  const signal = options.signal;
  if (signal?.aborted) return false;
  // A copy, so the open dialog can be told apart from one asking the same thing.
  const payload = { ...question };
  const stop = () => {
    if (ask.controller.isOpen() && ask.controller.getPayload() === payload) ask.controller.close();
  };
  signal?.addEventListener("abort", stop, { once: true });
  try {
    const yes = await ask(payload);
    return yes && !signal?.aborted;
  } finally {
    signal?.removeEventListener("abort", stop);
  }
}

/**
 * Shows `askToConfirm`'s questions. Place it once, beside the app. Hidden from agents (`data-agent-hidden`): its
 * questions are for the person, so an agent can't answer one itself.
 */
export function ConfirmHost() {
  return (
    <AlertDialog controller={ask.controller}>
      <AlertDialogContent data-agent-hidden data-testid="confirm-dialog">
        {(state) => {
          const question = () => state.payload as ConfirmQuestion | undefined;
          return (
            <>
              <AlertDialogHeader>
                <AlertDialogTitle>{question()?.title}</AlertDialogTitle>
                <Show when={question()?.description}>
                  {(description) => <AlertDialogDescription>{description()}</AlertDialogDescription>}
                </Show>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogClose render={(closeProps) => <Button variant="outline" {...closeProps} />}>
                  {question()?.cancelLabel ?? "Cancel"}
                </AlertDialogClose>
                <AlertDialogClose
                  value="confirm"
                  render={(closeProps) => (
                    <Button variant={question()?.destructive ? "destructive" : "default"} {...closeProps} />
                  )}
                >
                  {question()?.confirmLabel ?? "OK"}
                </AlertDialogClose>
              </AlertDialogFooter>
            </>
          );
        }}
      </AlertDialogContent>
    </AlertDialog>
  );
}
