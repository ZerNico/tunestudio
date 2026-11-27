import * as SelectPrimitive from "@ui-sdk/solid/select";
import { cva, type VariantProps } from "class-variance-authority";
import { omit, type ComponentProps } from "solid-js";
import CheckIcon from "~icons/lucide/check";
import ChevronDownIcon from "~icons/lucide/chevron-down";

import { cn, stateClass } from "~/lib/utils";

import { menuLabelClass, menuPopupClass, menuSeparatorClass } from "./menu-classes";

/**
 * shadcn/ui Select on ui-sdk's Select. The value is `null` while nothing is selected; pass `items` so the trigger
 * knows each value's label before the list opens. The trigger gains studio variants: `default` is a bordered field
 * (inspector), `ghost` a filled borderless chip (tool bars).
 */
export const Select = SelectPrimitive.Select;

/** A group of items, named by a `SelectLabel`. */
export function SelectGroup(props: ComponentProps<typeof SelectPrimitive.SelectGroup>) {
  const rest = omit(props, "class");
  return (
    <SelectPrimitive.SelectGroup class={(state) => cn("scroll-my-1 p-1", stateClass(props.class, state))} {...rest} />
  );
}

/** The selected item's label, or the placeholder; children may be a function of its state (`value`, `label`). */
export function SelectValue(props: ComponentProps<typeof SelectPrimitive.SelectValue>) {
  const rest = omit(props, "class");
  return (
    <SelectPrimitive.SelectValue
      class={(state) => cn("flex flex-1 truncate text-left", stateClass(props.class, state))}
      {...rest}
    />
  );
}

export const selectTriggerVariants = cva(
  "flex w-fit items-center justify-between gap-1 rounded-lg border whitespace-nowrap text-foreground transition-colors outline-none select-none disabled:cursor-not-allowed disabled:opacity-50 data-placeholder:text-muted-foreground [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-3.5",
  {
    variants: {
      variant: {
        default: "border-input bg-field hover:border-slate-36 data-open:border-lime-59",
        ghost: "border-transparent bg-muted hover:border-sage-28-2 data-open:border-slate-36",
      },
      size: {
        default: "h-7 pr-1.5 pl-2 text-[11px]",
        sm: "h-[26px] pr-1 pl-[7px] text-[11px]",
        xs: "h-[22px] rounded-[5px] pr-1 pl-1.5 text-[9px] [&_svg:not([class*='size-'])]:size-3",
      },
    },
    defaultVariants: { variant: "default", size: "default" },
  },
);

export type SelectTriggerProps = ComponentProps<typeof SelectPrimitive.SelectTrigger> &
  VariantProps<typeof selectTriggerVariants>;

/** The button that opens the list, with a chevron. */
export function SelectTrigger(props: SelectTriggerProps) {
  const rest = omit(props, "class", "children", "variant", "size");
  return (
    <SelectPrimitive.SelectTrigger
      data-size={props.size ?? "default"}
      class={(state) =>
        cn(selectTriggerVariants({ variant: props.variant, size: props.size }), stateClass(props.class, state))
      }
      {...rest}
    >
      {props.children as never}
      <span aria-hidden="true" class="flex text-muted-foreground">
        <ChevronDownIcon class="pointer-events-none" />
      </span>
    </SelectPrimitive.SelectTrigger>
  );
}

export type SelectContentProps = ComponentProps<typeof SelectPrimitive.SelectContent>;

/**
 * The list's popup. By default the selected item sits over the trigger (`alignItemWithTrigger`); otherwise it opens
 * below, centred. It scrolls when taller than the room it has.
 */
export function SelectContent(props: SelectContentProps) {
  const rest = omit(props, "class", "side", "sideOffset", "align", "alignOffset", "alignItemWithTrigger");
  return (
    <SelectPrimitive.SelectContent
      side={props.side ?? "bottom"}
      sideOffset={props.sideOffset ?? 4}
      align={props.align ?? "center"}
      alignOffset={props.alignOffset ?? 0}
      alignItemWithTrigger={props.alignItemWithTrigger ?? true}
      data-align-trigger={String(props.alignItemWithTrigger ?? true)}
      class={(state) =>
        cn(
          menuPopupClass,
          "relative isolate w-(--anchor-width) min-w-24 data-[align-trigger=true]:animate-none",
          stateClass(props.class, state),
        )
      }
      {...rest}
    />
  );
}

/** A group's heading. */
export function SelectLabel(props: ComponentProps<typeof SelectPrimitive.SelectGroupLabel>) {
  const rest = omit(props, "class");
  return (
    <SelectPrimitive.SelectGroupLabel class={(state) => cn(menuLabelClass, stateClass(props.class, state))} {...rest} />
  );
}

/** An option, with a check while it's selected. */
export function SelectItem<T = string>(props: ComponentProps<typeof SelectPrimitive.SelectItem<T>>) {
  const rest = omit(props, "class", "children");
  return (
    <SelectPrimitive.SelectItem<T>
      class={(state) =>
        cn(
          "relative flex w-full cursor-default items-center gap-2 rounded-md py-[5px] pr-7 pl-2 text-[11px] outline-hidden select-none data-highlighted:bg-sage-23 data-highlighted:text-white data-[selected]:text-primary-text data-disabled:pointer-events-none data-disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-3.5",
          stateClass(props.class, state),
        )
      }
      {...(rest as ComponentProps<typeof SelectPrimitive.SelectItem<T>>)}
    >
      <span class="flex flex-1 shrink-0 gap-2 whitespace-nowrap">{props.children as never}</span>
      <SelectPrimitive.SelectItemIndicator class="pointer-events-none absolute right-2 flex size-3.5 items-center justify-center text-primary">
        <CheckIcon />
      </SelectPrimitive.SelectItemIndicator>
    </SelectPrimitive.SelectItem>
  );
}

/** A line between items or groups. */
export function SelectSeparator(props: ComponentProps<typeof SelectPrimitive.SelectSeparator>) {
  const rest = omit(props, "class");
  return (
    <SelectPrimitive.SelectSeparator
      class={(state) => cn("pointer-events-none", menuSeparatorClass, stateClass(props.class, state))}
      {...rest}
    />
  );
}
