import type { JSX } from "@solidjs/web";
import {
  Popover as PopoverPrimitive,
  PopoverContent as PopoverPrimitiveContent,
  PopoverDescription as PopoverPrimitiveDescription,
  PopoverTitle as PopoverPrimitiveTitle,
  PopoverTrigger as PopoverPrimitiveTrigger,
} from "@ui-sdk/solid/popover";
import { type ComponentProps, omit } from "solid-js";

import { cn, stateClass } from "~/lib/utils";

/** shadcn/ui Popover on ui-sdk. The content sits in the browser's top layer, so no portal or positioner. */
export function Popover(props: ComponentProps<typeof PopoverPrimitive>) {
  return <PopoverPrimitive {...props} />;
}
/** The button that opens the popover. */
export function PopoverTrigger(props: ComponentProps<typeof PopoverPrimitiveTrigger>) {
  return <PopoverPrimitiveTrigger {...props} />;
}

export type PopoverContentProps = ComponentProps<typeof PopoverPrimitiveContent>;

/** The popover's panel, below its trigger and centered on it unless placed otherwise. */
export function PopoverContent(props: PopoverContentProps) {
  const rest = omit(props, "class", "side", "sideOffset", "align", "alignOffset");
  return (
    <PopoverPrimitiveContent
      {...rest}
      align={props.align ?? "center"}
      alignOffset={props.alignOffset ?? 0}
      side={props.side ?? "bottom"}
      sideOffset={props.sideOffset ?? 4}
      class={(state) =>
        cn(
          "flex w-72 origin-(--transform-origin) flex-col gap-2.5 rounded-lg border border-popover-border bg-popover p-2.5 text-[11px] text-popover-foreground shadow-[0_10px_40px_#0009] outline-hidden duration-100 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-95",
          stateClass(props.class, state),
        )
      }
    />
  );
}

/** Groups the popover's title and description. */
export function PopoverHeader(props: JSX.HTMLAttributes<HTMLDivElement>) {
  const rest = omit(props, "class");
  return (
    <div data-slot="popover-header" class={cn("flex flex-col gap-0.5 text-[11px]", props.class as string)} {...rest} />
  );
}
/** Names the popover. */
export function PopoverTitle(props: ComponentProps<typeof PopoverPrimitiveTitle>) {
  const rest = omit(props, "class");
  return <PopoverPrimitiveTitle class={(state) => cn("font-medium", stateClass(props.class, state))} {...rest} />;
}
/** Describes the popover. */
export function PopoverDescription(props: ComponentProps<typeof PopoverPrimitiveDescription>) {
  const rest = omit(props, "class");
  return (
    <PopoverPrimitiveDescription
      class={(state) => cn("text-popover-muted", stateClass(props.class, state))}
      {...rest}
    />
  );
}
