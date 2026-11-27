import type { JSX } from "@solidjs/web";
import {
  Dialog as DialogPrimitive,
  DialogBackdrop as DialogPrimitiveBackdrop,
  DialogClose as DialogPrimitiveClose,
  DialogContent as DialogPrimitiveContent,
  DialogDescription as DialogPrimitiveDescription,
  type DialogProps,
  DialogTitle as DialogPrimitiveTitle,
  DialogTrigger as DialogPrimitiveTrigger,
} from "@ui-sdk/solid/dialog";
import { type ComponentProps, Show, omit } from "solid-js";
import XIcon from "~icons/lucide/x";

import { cn, stateClass } from "~/lib/utils";

import { Button } from "./button";

/**
 * shadcn/ui Dialog on ui-sdk (modal by default, in the browser's top layer). Studio look: green-tinted
 * popover surface, 13px radius, blurred dark backdrop, header and footer separated by hairlines.
 */
export function Dialog(props: DialogProps) {
  return <DialogPrimitive {...props} />;
}
/** The button that opens the dialog. */
export function DialogTrigger(props: ComponentProps<typeof DialogPrimitiveTrigger>) {
  return <DialogPrimitiveTrigger {...props} />;
}
/** A button that closes the dialog. */
export function DialogClose(props: ComponentProps<typeof DialogPrimitiveClose>) {
  return <DialogPrimitiveClose {...props} />;
}

/** The blurred dark layer behind the dialog. A nested dialog has none: its parent darkens instead. */
export function DialogOverlay(props: ComponentProps<typeof DialogPrimitiveBackdrop>) {
  const rest = omit(props, "class");
  return (
    <DialogPrimitiveBackdrop
      class={(state) =>
        cn(
          "fixed inset-0 bg-gray-2-a72 backdrop-blur-[5px] duration-100 data-nested:hidden data-open:animate-in data-open:fade-in-0 data-closed:animate-out data-closed:fade-out-0",
          stateClass(props.class, state),
        )
      }
      {...rest}
    />
  );
}

export type DialogContentProps = ComponentProps<typeof DialogPrimitiveContent> & {
  showCloseButton?: boolean;
  /** Accessible name of the close button. */
  closeLabel?: string;
};

/** The dialog with its backdrop and, unless `showCloseButton` is false, a close button. */
export function DialogContent(props: DialogContentProps) {
  const rest = omit(props, "class", "children", "showCloseButton", "closeLabel");
  return (
    <>
      <DialogOverlay />
      <DialogPrimitiveContent
        class={(state) =>
          cn(
            "fixed top-1/2 left-1/2 flex max-h-[calc(100dvh-50px)] w-[min(540px,calc(100vw-32px))] -translate-x-1/2 -translate-y-1/2 flex-col overflow-hidden rounded-[13px] border border-popover-border bg-popover text-popover-foreground shadow-[0_32px_120px_#000a] transition-[filter] duration-100 outline-none data-nested-open:brightness-[.55] data-open:animate-in data-open:fade-in-0 data-open:zoom-in-[.98] data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-[.98]",
            stateClass(props.class, state),
          )
        }
        {...rest}
      >
        <Show when={props.showCloseButton !== false}>
          <DialogPrimitiveClose
            aria-label={props.closeLabel ?? "Close dialog"}
            render={(p) => <Button variant="ghost" size="icon-sm" {...p} class="absolute top-[25px] right-[25px]" />}
          >
            <XIcon />
          </DialogPrimitiveClose>
        </Show>
        {props.children}
      </DialogPrimitiveContent>
    </>
  );
}

/** The title and description, above a hairline. */
export function DialogHeader(props: JSX.HTMLAttributes<HTMLDivElement>) {
  const rest = omit(props, "class");
  return (
    <div
      data-slot="dialog-header"
      class={cn(
        "flex shrink-0 flex-col gap-[9px] border-b border-popover-line px-[25px] pt-[25px] pr-16 pb-5",
        props.class as string,
      )}
      {...rest}
    />
  );
}

/** The dialog's content between its header and footer. */
export function DialogBody(props: JSX.HTMLAttributes<HTMLDivElement>) {
  const rest = omit(props, "class");
  return (
    // The body scrolls on a small window; the header and the footer (with its buttons) stay.
    <div
      data-slot="dialog-body"
      class={cn(
        "flex min-h-0 flex-1 scrollbar-thin flex-col gap-4 overflow-y-auto px-[25px] py-5",
        props.class as string,
      )}
      {...rest}
    />
  );
}

/** The dialog's buttons, below a hairline. */
export function DialogFooter(props: JSX.HTMLAttributes<HTMLDivElement>) {
  const rest = omit(props, "class");
  return (
    <div
      data-slot="dialog-footer"
      class={cn(
        "flex shrink-0 justify-end gap-[9px] rounded-b-[13px] border-t border-popover-line bg-sage-11 px-[25px] py-[17px]",
        props.class as string,
      )}
      {...rest}
    />
  );
}

/** Names the dialog. */
export function DialogTitle(props: ComponentProps<typeof DialogPrimitiveTitle>) {
  const rest = omit(props, "class");
  return (
    <DialogPrimitiveTitle
      class={(state) => cn("m-0 text-[21px] leading-[1.3] font-[550] tracking-[-.6px]", stateClass(props.class, state))}
      {...rest}
    />
  );
}

/** Describes the dialog. */
export function DialogDescription(props: ComponentProps<typeof DialogPrimitiveDescription>) {
  const rest = omit(props, "class");
  return (
    <DialogPrimitiveDescription
      class={(state) => cn("m-0 text-[11px] leading-[1.8] text-popover-muted", stateClass(props.class, state))}
      {...rest}
    />
  );
}
