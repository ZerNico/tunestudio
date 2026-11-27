import type { JSX } from "@solidjs/web";
import {
  Tooltip as TooltipPrimitive,
  TooltipContent as TooltipPrimitiveContent,
  type TooltipProps,
  TooltipTrigger as TooltipPrimitiveTrigger,
} from "@ui-sdk/solid/tooltip";
import { type ComponentProps, omit } from "solid-js";

import { cn, stateClass } from "~/lib/utils";

/**
 * Kept for the app's root: ui-sdk's tooltips group without a provider (the next one opens at once
 * while another is open), so this only renders its children. The 450 ms delay is `Tooltip`'s default.
 */
export function TooltipProvider(props: { children?: JSX.Element }) {
  return <>{props.children}</>;
}

/**
 * shadcn/ui Tooltip on ui-sdk. Differences from base-nova: the studio's dark tooltip surface
 * instead of the inverted foreground one, no arrow, a 450 ms delay.
 */
export function Tooltip(props: TooltipProps) {
  const rest = omit(props, "delay", "closeDelay");
  return <TooltipPrimitive {...rest} delay={props.delay ?? 450} closeDelay={props.closeDelay ?? 0} />;
}

/** The element the tooltip names or describes. */
export function TooltipTrigger(props: ComponentProps<typeof TooltipPrimitiveTrigger>) {
  return <TooltipPrimitiveTrigger {...props} />;
}

export type TooltipContentProps = ComponentProps<typeof TooltipPrimitiveContent>;

/**
 * The tooltip itself, below its trigger by default, rendered in the body unless `container` says
 * otherwise. It lets the pointer through to what's under it.
 */
export function TooltipContent(props: TooltipContentProps) {
  const rest = omit(props, "class", "side", "sideOffset", "align", "alignOffset", "container");
  return (
    <TooltipPrimitiveContent
      {...rest}
      // A tooltip stays in the page while closed (it names or describes its trigger). In the body, its
      // text stays out of the text of the row or toolbar it sits in.
      container={props.container ?? document.body}
      align={props.align ?? "center"}
      alignOffset={props.alignOffset ?? 0}
      side={props.side ?? "bottom"}
      sideOffset={props.sideOffset ?? 6}
      class={(state) =>
        cn(
          "pointer-events-none inline-flex w-fit max-w-xs origin-(--transform-origin) items-center gap-2 rounded-[5px] border border-tooltip-border bg-tooltip px-2 py-[5px] text-[11px] whitespace-nowrap text-sage-91 shadow-[0_6px_20px_#0008] transition-[opacity,scale] duration-100 data-ending-style:scale-96 data-ending-style:opacity-0 data-instant:transition-none data-starting-style:scale-96 data-starting-style:opacity-0",
          stateClass(props.class, state),
        )
      }
    />
  );
}
