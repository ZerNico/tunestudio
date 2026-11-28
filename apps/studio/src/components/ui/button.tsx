import { Button as ButtonPrimitive } from "@ui-sdk/solid/button";
import { cva, type VariantProps } from "class-variance-authority";
import { omit, type ComponentProps } from "solid-js";

import { cn, stateClass } from "~/lib/utils";

/**
 * shadcn/ui Button (base-nova) on ui-sdk, tuned to the studio's compact
 * density: 11px labels, 34px default height, lime primary.
 */
export const buttonVariants = cva(
  "group/button inline-flex shrink-0 items-center justify-center gap-2 rounded-lg border border-transparent bg-clip-padding text-[11px] font-semibold whitespace-nowrap transition-[background-color,color,border-color,box-shadow] duration-100 select-none aria-invalid:border-destructive data-disabled:pointer-events-none data-disabled:opacity-35 data-pending:cursor-progress motion-reduce:transition-none [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default:
          "border-primary bg-primary text-primary-foreground shadow-[0_1px_1px_#0003] hover:bg-[color-mix(in_oklab,var(--primary),white_22%)]",
        outline:
          "border-input bg-transparent text-secondary-foreground hover:bg-muted hover:text-foreground aria-expanded:bg-muted",
        secondary:
          "border-slate-27 bg-secondary text-secondary-foreground hover:border-sage-39 hover:bg-slate-23 hover:text-white aria-expanded:bg-slate-23",
        ghost: "text-sage-73 hover:bg-accent hover:text-white aria-expanded:bg-accent aria-expanded:text-white",
        destructive: "border-rust-47 bg-rust-31 text-foreground hover:bg-rust-35 hover:text-white",
        link: "h-auto gap-[7px] p-0 font-normal text-sage-73 hover:text-primary",
        assist:
          "border-violet-line bg-violet-soft text-violet-text hover:border-violet-38 hover:bg-violet-22 hover:text-white",
        /** Over a picture (the video preview): a dark round chip that reads on any frame. */
        overlay: "rounded-full bg-black/55 text-white/85 hover:bg-black/75 hover:text-white",
        /** The start screen's rail: icon over label, the current page marked with a lime bar. */
        rail: "relative font-medium text-sage-63 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground focus-visible:outline-offset-1 aria-[current=page]:bg-sidebar-accent aria-[current=page]:text-primary-text aria-[current=page]:before:absolute aria-[current=page]:before:top-2.5 aria-[current=page]:before:bottom-2.5 aria-[current=page]:before:-left-2 aria-[current=page]:before:w-[3px] aria-[current=page]:before:rounded-r-full aria-[current=page]:before:bg-primary",
        /** A dashed tile beside picture tiles (a cover picker's Choose). */
        tile: "border-dashed border-popover-line bg-transparent font-normal text-popover-muted ring-offset-2 ring-offset-popover transition-shadow hover:ring-1 hover:ring-sage-38 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none data-disabled:opacity-60",
        /** An amber count, like the title bar's problems. */
        warning:
          "border-amber-33 bg-warning-soft font-normal text-warning focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
        /** Text that is a button without looking like one, like a file name. */
        text: "min-w-0 justify-start rounded-[3px] text-left font-normal",
        /** The song's name in the title bar. */
        title: "items-baseline gap-1.5 rounded-md text-[12.5px] font-normal hover:bg-sage-20",
      },
      size: {
        default: "min-h-[34px] px-3 py-2",
        sm: "h-7 gap-1.5 px-2.5 [&_svg:not([class*='size-'])]:size-3.5",
        xs: "h-[22px] gap-1 rounded-[5px] px-[7px] text-[10px] font-normal [&_svg:not([class*='size-'])]:size-3",
        lg: "h-9 px-3.5",
        icon: "size-8 font-normal [&_svg:not([class*='size-'])]:size-[18px]",
        "icon-sm": "size-[26px] font-normal [&_svg:not([class*='size-'])]:size-[18px]",
        "icon-xs": "size-[18px] rounded-[4px] font-normal [&_svg:not([class*='size-'])]:size-3",
        "icon-lg": "size-9 font-normal [&_svg:not([class*='size-'])]:size-[18px]",
        rail: "w-[60px] flex-col gap-1 border-0 py-2 text-[10px] [&_svg:not([class*='size-'])]:size-5",
        tile: "aspect-square w-full min-w-0 flex-col gap-1 overflow-hidden text-[9.5px]",
        pill: "h-[22px] gap-1 rounded-[11px] px-1.5 font-mono text-[10px] [&_svg:not([class*='size-'])]:size-3.5",
        title: "border-0 px-1.5 py-1",
      },
    },
    compoundVariants: [
      {
        variant: "ghost",
        size: ["icon", "icon-sm", "icon-xs", "icon-lg"],
        class: "text-sage-67-2 hover:text-accent-foreground",
      },
      { variant: ["link", "text"], size: ["default", "sm", "xs", "lg"], class: "h-auto min-h-0 p-0" },
    ],
    defaultVariants: { variant: "default", size: "default" },
  },
);

export type ButtonProps = ComponentProps<typeof ButtonPrimitive> & VariantProps<typeof buttonVariants>;

/** A ui-sdk Button with the studio's variants. Also works as another part's `render` target. */
export function Button(props: ButtonProps) {
  const rest = omit(props, "class", "variant", "size");
  return (
    <ButtonPrimitive
      class={(state) =>
        cn(buttonVariants({ variant: props.variant, size: props.size }), stateClass(props.class, state))
      }
      {...rest}
    />
  );
}
