import type { JSX } from "@solidjs/web";
import {
  PopoverContent as PopoverPrimitiveContent,
  PopoverDescription as PopoverPrimitiveDescription,
  PopoverTitle as PopoverPrimitiveTitle,
} from "@ui-sdk/solid/popover";
import { type ComponentProps, omit } from "solid-js";

import { cn, stateClass } from "~/lib/utils";

/** shadcn/ui Popover on ui-sdk: the root and trigger as they are, styled content below. */
export { Popover, PopoverClose, PopoverTrigger } from "@ui-sdk/solid/popover";

export type PopoverContentProps = ComponentProps<typeof PopoverPrimitiveContent>;

/**
 * The popover's panel, below its trigger by default (ui-sdk's placement props). It fades and grows in from the
 * trigger, nudged in from the side it opened on.
 */
export function PopoverContent(props: PopoverContentProps) {
  const rest = omit(props, "class");
  return (
    <PopoverPrimitiveContent
      {...rest}
      class={(state) =>
        cn(
          "flex w-72 origin-(--transform-origin) flex-col gap-2.5 rounded-lg border border-popover-border bg-popover p-2.5 text-[11px] text-popover-foreground shadow-[0_10px_40px_#0009] outline-hidden transition-[opacity,scale,translate] duration-100 motion-reduce:transition-none",
          "data-ending-style:scale-95 data-ending-style:opacity-0 data-starting-style:scale-95 data-starting-style:opacity-0",
          "data-[side=bottom]:data-starting-style:-translate-y-2 data-[side=left]:data-starting-style:translate-x-2 data-[side=right]:data-starting-style:-translate-x-2 data-[side=top]:data-starting-style:translate-y-2",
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
