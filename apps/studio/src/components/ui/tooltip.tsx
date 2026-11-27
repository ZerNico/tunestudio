import {
  Tooltip as TooltipPrimitive,
  TooltipContent as TooltipPrimitiveContent,
  type TooltipProps,
} from "@ui-sdk/solid/tooltip";
import { type ComponentProps, omit } from "solid-js";

import { cn, stateClass } from "~/lib/utils";

/** The element the tooltip names or describes. */
export { TooltipTrigger } from "@ui-sdk/solid/tooltip";

/**
 * shadcn/ui Tooltip on ui-sdk, opening after 450 ms. Tooltips group without a provider: while one is open, the
 * next opens at once.
 */
export function Tooltip(props: TooltipProps) {
  return <TooltipPrimitive delay={450} {...props} />;
}

export type TooltipContentProps = ComponentProps<typeof TooltipPrimitiveContent>;

/**
 * The studio's dark tooltip, below its trigger by default and without an arrow. It renders in place (closed, it
 * stays in the page, hidden, naming or describing its trigger) and lets the pointer through to what's under it.
 */
export function TooltipContent(props: TooltipContentProps) {
  const rest = omit(props, "class");
  return (
    <TooltipPrimitiveContent
      side="bottom"
      sideOffset={6}
      {...rest}
      class={(state) =>
        cn(
          // In place it would inherit the type of whatever it sits in.
          "pointer-events-none inline-flex w-fit max-w-xs origin-(--transform-origin) items-center gap-2 rounded-[5px] border border-tooltip-border bg-tooltip px-2 py-[5px] font-sans text-[11px] leading-normal font-normal tracking-normal whitespace-nowrap text-sage-91 normal-case shadow-[0_6px_20px_#0008]",
          "transition-[opacity,scale] duration-100 data-ending-style:scale-96 data-ending-style:opacity-0 data-instant:transition-none data-starting-style:scale-96 data-starting-style:opacity-0 motion-reduce:transition-none",
          stateClass(props.class, state),
        )
      }
    />
  );
}
