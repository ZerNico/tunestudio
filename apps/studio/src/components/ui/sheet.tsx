import type { JSX } from "@solidjs/web";
import {
  Dialog as SheetPrimitive,
  DialogBackdrop as SheetPrimitiveBackdrop,
  DialogClose as SheetPrimitiveClose,
  DialogContent as SheetPrimitiveContent,
  DialogDescription as SheetPrimitiveDescription,
  type DialogProps as SheetProps,
  DialogTitle as SheetPrimitiveTitle,
  DialogTrigger as SheetPrimitiveTrigger,
} from "@ui-sdk/solid/dialog";
import { type ComponentProps, Show, omit } from "solid-js";
import XIcon from "~icons/lucide/x";

import { cn, stateClass } from "~/lib/utils";

import { Button } from "./button";

/**
 * shadcn/ui Sheet: a modal side panel on ui-sdk's Dialog (focus trap, Escape/outside dismissal, focus
 * return to the opener). Dialog rather than Drawer: a desktop panel that slides in, with no swiping.
 */
export function Sheet(props: SheetProps) {
  return <SheetPrimitive {...props} />;
}
/** The button that opens the sheet. */
export function SheetTrigger(props: ComponentProps<typeof SheetPrimitiveTrigger>) {
  return <SheetPrimitiveTrigger {...props} />;
}
/** A button that closes the sheet. */
export function SheetClose(props: ComponentProps<typeof SheetPrimitiveClose>) {
  return <SheetPrimitiveClose {...props} />;
}

/** The dark layer behind the sheet. */
export function SheetOverlay(props: ComponentProps<typeof SheetPrimitiveBackdrop>) {
  const rest = omit(props, "class");
  return (
    <SheetPrimitiveBackdrop
      class={(state) =>
        cn(
          "fixed inset-0 bg-gray-2-a60 transition-opacity duration-150 data-ending-style:opacity-0 data-starting-style:opacity-0",
          stateClass(props.class, state),
        )
      }
      {...rest}
    />
  );
}

export type SheetContentProps = ComponentProps<typeof SheetPrimitiveContent> & {
  side?: "top" | "right" | "bottom" | "left";
  showCloseButton?: boolean;
  closeLabel?: string;
};

/** The panel, sliding in from `side` (the right by default), with its backdrop and a close button. */
export function SheetContent(props: SheetContentProps) {
  const rest = omit(props, "class", "children", "side", "showCloseButton", "closeLabel");
  return (
    <>
      <SheetOverlay />
      <SheetPrimitiveContent
        data-side={props.side ?? "right"}
        class={(state) =>
          cn(
            "fixed flex flex-col bg-gray-12 text-popover-foreground shadow-[-24px_0_80px_#0009] transition-transform duration-[180ms] ease-out outline-none",
            "data-[side=right]:inset-y-0 data-[side=right]:right-0 data-[side=right]:w-[min(380px,100vw)] data-[side=right]:border-l data-[side=right]:border-sage-29 data-[side=right]:data-ending-style:translate-x-full data-[side=right]:data-starting-style:translate-x-full",
            "data-[side=left]:inset-y-0 data-[side=left]:left-0 data-[side=left]:w-[min(380px,100vw)] data-[side=left]:border-r data-[side=left]:border-sage-29 data-[side=left]:data-ending-style:-translate-x-full data-[side=left]:data-starting-style:-translate-x-full",
            "data-[side=top]:inset-x-0 data-[side=top]:top-0 data-[side=top]:border-b data-[side=top]:data-ending-style:-translate-y-full data-[side=top]:data-starting-style:-translate-y-full",
            "data-[side=bottom]:inset-x-0 data-[side=bottom]:bottom-0 data-[side=bottom]:border-t data-[side=bottom]:data-ending-style:translate-y-full data-[side=bottom]:data-starting-style:translate-y-full",
            stateClass(props.class, state),
          )
        }
        {...rest}
      >
        <Show when={props.showCloseButton !== false}>
          <SheetPrimitiveClose
            aria-label={props.closeLabel ?? "Close panel"}
            render={(p) => <Button variant="ghost" size="icon-sm" {...p} class="absolute top-4 right-[18px]" />}
          >
            <XIcon class="size-4" />
          </SheetPrimitiveClose>
        </Show>
        {props.children}
      </SheetPrimitiveContent>
    </>
  );
}

/** The title and description, above a hairline. */
export function SheetHeader(props: JSX.HTMLAttributes<HTMLDivElement>) {
  const rest = omit(props, "class");
  return (
    <div
      data-slot="sheet-header"
      class={cn("flex flex-col gap-1 border-b border-sage-23-2 px-[18px] pt-4 pr-14 pb-3", props.class as string)}
      {...rest}
    />
  );
}
/** The sheet's buttons, at its bottom. */
export function SheetFooter(props: JSX.HTMLAttributes<HTMLDivElement>) {
  const rest = omit(props, "class");
  return (
    <div data-slot="sheet-footer" class={cn("mt-auto flex flex-col gap-2 p-4", props.class as string)} {...rest} />
  );
}
/** Names the sheet. */
export function SheetTitle(props: ComponentProps<typeof SheetPrimitiveTitle>) {
  const rest = omit(props, "class");
  return (
    <SheetPrimitiveTitle
      class={(state) =>
        cn("m-0 text-[16px] font-[550] tracking-[-.3px] text-foreground", stateClass(props.class, state))
      }
      {...rest}
    />
  );
}
/** Describes the sheet. */
export function SheetDescription(props: ComponentProps<typeof SheetPrimitiveDescription>) {
  const rest = omit(props, "class");
  return (
    <SheetPrimitiveDescription
      class={(state) => cn("m-0 text-[11px] text-sage-64", stateClass(props.class, state))}
      {...rest}
    />
  );
}
