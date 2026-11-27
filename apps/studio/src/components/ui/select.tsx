import * as SelectPrimitive from "@ui-sdk/solid/select";
import type { ListData, ListItem, SelectContentState } from "@ui-sdk/solid/select";
import { cva, type VariantProps } from "class-variance-authority";
import { For, omit, Show, type ComponentProps } from "solid-js";
import CheckIcon from "~icons/lucide/check";
import ChevronDownIcon from "~icons/lucide/chevron-down";

import { cn, stateClass } from "~/lib/utils";

import { menuLabelClass, menuPopupClass, menuSeparatorClass } from "./menu-classes";

export type { ListData } from "@ui-sdk/solid/select";

/**
 * shadcn/ui Select on ui-sdk's Select. The value is `null` while nothing is selected. Pass the options as `items`
 * (`ListData`: items, groups and separators, with `itemToValue`/`itemToLabel` for object values): `SelectValue`
 * then shows the chosen label before the list first opens, and an empty `SelectContent` renders them.
 */
export const Select = SelectPrimitive.Select;

/** A group of items, named by a `SelectGroupLabel`. */
export const SelectGroup = SelectPrimitive.SelectGroup;

/** The selected item's label, or the placeholder. */
export function SelectValue(props: ComponentProps<typeof SelectPrimitive.SelectValue>) {
  const rest = omit(props, "class");
  return (
    <SelectPrimitive.SelectValue
      class={(state) => cn("flex flex-1 truncate text-left", stateClass(props.class, state))}
      {...rest}
    />
  );
}

/** The trigger's look: `default` is a bordered field (inspector), `ghost` a filled borderless chip (tool bars). */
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
      class={(state) =>
        cn(selectTriggerVariants({ variant: props.variant, size: props.size }), stateClass(props.class, state))
      }
      {...rest}
    >
      {props.children as never}
      <ChevronDownIcon aria-hidden="true" class="text-muted-foreground" />
    </SelectPrimitive.SelectTrigger>
  );
}

export type SelectContentProps = ComponentProps<typeof SelectPrimitive.SelectContent>;

/**
 * The list's popup, at least as wide as the trigger. Without children it renders the select's `items` as
 * `SelectItem`s, groups and separators. By default the selected item sits over the trigger (`alignItemWithTrigger`),
 * appearing in place without the popup's scale and slide; otherwise it opens below.
 */
export function SelectContent(props: SelectContentProps) {
  const rest = omit(props, "class", "alignItemWithTrigger", "children");
  const overTrigger = () => props.alignItemWithTrigger ?? true;
  return (
    <SelectPrimitive.SelectContent
      alignItemWithTrigger={overTrigger()}
      class={(state) =>
        cn(
          menuPopupClass,
          "w-(--anchor-width) min-w-24",
          overTrigger() && "transition-none",
          stateClass(props.class, state),
        )
      }
      {...rest}
    >
      {props.children ?? ((state: SelectContentState) => <SelectItems items={state.items} />)}
    </SelectPrimitive.SelectContent>
  );
}

/** Data items (`ListData`) as styled parts. */
function SelectItems(props: { items: ListData<unknown> }) {
  return (
    <For each={props.items}>
      {(entry) => {
        if (typeof entry === "string") return <SelectItem value={entry}>{entry}</SelectItem>;
        if ("type" in entry && entry.type === "separator") return <SelectSeparator />;
        if ("type" in entry && entry.type === "group") {
          return (
            <SelectGroup>
              <Show when={entry.label}>{(label) => <SelectGroupLabel>{label()}</SelectGroupLabel>}</Show>
              <SelectItems items={entry.items} />
            </SelectGroup>
          );
        }
        const item = entry as ListItem<unknown>;
        return (
          <SelectItem value={item.value} disabled={item.disabled}>
            {item.label}
          </SelectItem>
        );
      }}
    </For>
  );
}

/** A group's heading. */
export function SelectGroupLabel(props: ComponentProps<typeof SelectPrimitive.SelectGroupLabel>) {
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
          "relative flex w-full cursor-default items-center gap-2 rounded-md py-[5px] pr-7 pl-2 text-[11px] outline-hidden select-none data-disabled:pointer-events-none data-disabled:opacity-50 data-highlighted:bg-sage-23 data-highlighted:text-white data-[selected]:text-primary-text [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-3.5",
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
      class={(state) => cn(menuSeparatorClass, stateClass(props.class, state))}
      {...rest}
    />
  );
}
