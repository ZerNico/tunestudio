import {
  SegmentedControlIndicator,
  SegmentedControlItem as SegmentedControlItemPrimitive,
  SegmentedControl as SegmentedControlPrimitive,
} from "@ui-sdk/solid/segmented-control";
import { cva, type VariantProps } from "class-variance-authority";
import { omit, type ComponentProps } from "solid-js";

import { cn, stateClass } from "~/lib/utils";

/**
 * ui-sdk SegmentedControl in a field well: one choice among a few options (a radio group), with a lime-tinted
 * indicator that slides to the checked item. The value is `null` while nothing is checked.
 */
export function SegmentedControl(props: ComponentProps<typeof SegmentedControlPrimitive>) {
  const rest = omit(props, "class", "children");
  return (
    <SegmentedControlPrimitive
      class={(state) =>
        cn(
          "relative isolate inline-flex w-fit items-center gap-0.5 rounded-lg border border-popover-line bg-field p-0.5 data-[orientation=vertical]:flex-col data-[orientation=vertical]:items-stretch",
          stateClass(props.class, state),
        )
      }
      {...rest}
    >
      <SegmentedControlIndicator class="absolute top-(--segmented-control-indicator-top) left-(--segmented-control-indicator-left) -z-10 h-(--segmented-control-indicator-height) w-(--segmented-control-indicator-width) rounded-[6px] bg-sage-23-2 shadow-[inset_0_0_0_1px_#405040] transition-[top,left,width,height] duration-200 data-[activation-direction=none]:transition-none motion-reduce:transition-none" />
      {props.children}
    </SegmentedControlPrimitive>
  );
}

export const segmentedControlItemVariants = cva(
  "inline-flex shrink-0 items-center justify-center rounded-[6px] whitespace-nowrap text-sage-63 transition-colors duration-100 select-none hover:text-white data-checked:text-primary-text data-disabled:pointer-events-none data-disabled:opacity-35 motion-reduce:transition-none [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-3.5",
  {
    variants: {
      size: {
        default: "h-7 gap-1.5 px-3 text-[11.5px]",
        /** Icons only (the editor's tool strip). */
        icon: "size-7",
      },
    },
    defaultVariants: { size: "default" },
  },
);

/** One option of a `SegmentedControl`. */
export function SegmentedControlItem(
  props: ComponentProps<typeof SegmentedControlItemPrimitive> & VariantProps<typeof segmentedControlItemVariants>,
) {
  const rest = omit(props, "class", "size");
  return (
    <SegmentedControlItemPrimitive
      class={(state) => cn(segmentedControlItemVariants({ size: props.size }), stateClass(props.class, state))}
      {...rest}
    />
  );
}
