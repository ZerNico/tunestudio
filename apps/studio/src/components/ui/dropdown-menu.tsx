import type { JSX } from "@solidjs/web";
import * as MenuPrimitive from "@ui-sdk/solid/menu";
import { omit, type ComponentProps } from "solid-js";
import CheckIcon from "~icons/lucide/check";
import ChevronRightIcon from "~icons/lucide/chevron-right";

import { cn, stateClass } from "~/lib/utils";

import {
  menuCheckItemClass,
  menuItemClass,
  menuLabelClass,
  menuPopupClass,
  menuSeparatorClass,
  menuShortcutClass,
} from "./menu-classes";

/**
 * shadcn/ui DropdownMenu on ui-sdk's Menu. The content renders in the browser's top layer, so there is no portal
 * or positioner: placement props go on `DropdownMenuContent`. Items run `onSelect` (or the menu's `onAction`).
 */
export function DropdownMenu(props: MenuPrimitive.MenuProps) {
  return <MenuPrimitive.Menu {...props} />;
}

/** The button that opens the menu. */
export function DropdownMenuTrigger(props: ComponentProps<typeof MenuPrimitive.MenuTrigger>) {
  return <MenuPrimitive.MenuTrigger {...props} />;
}

export type DropdownMenuContentProps = ComponentProps<typeof MenuPrimitive.MenuContent>;

/** The menu's popup, below the trigger and aligned to its start by default. */
export function DropdownMenuContent(props: DropdownMenuContentProps) {
  const rest = omit(props, "class", "side", "sideOffset", "align", "alignOffset");
  return (
    <MenuPrimitive.MenuContent
      align={props.align ?? "start"}
      alignOffset={props.alignOffset ?? 0}
      side={props.side ?? "bottom"}
      sideOffset={props.sideOffset ?? 4}
      class={(state) => cn(menuPopupClass, stateClass(props.class, state))}
      {...rest}
    />
  );
}

/** A group of items, named by a `DropdownMenuLabel` or `aria-label`. */
export function DropdownMenuGroup(props: ComponentProps<typeof MenuPrimitive.MenuGroup>) {
  return <MenuPrimitive.MenuGroup {...props} />;
}

/** A group's heading. */
export function DropdownMenuLabel(props: ComponentProps<typeof MenuPrimitive.MenuGroupLabel> & { inset?: boolean }) {
  const rest = omit(props, "class", "inset");
  return (
    <MenuPrimitive.MenuGroupLabel
      data-inset={props.inset ? "" : undefined}
      class={(state) => cn(menuLabelClass, stateClass(props.class, state))}
      {...rest}
    />
  );
}

/**
 * An action, run by `onSelect`. `variant="destructive"` marks it as dangerous, like Delete. A handler that
 * returns a Promise keeps the menu open and the item pending until it settles, so fire-and-forget work uses a
 * block body.
 */
export function DropdownMenuItem(
  props: ComponentProps<typeof MenuPrimitive.MenuItem> & { inset?: boolean; variant?: "default" | "destructive" },
) {
  const rest = omit(props, "class", "inset", "variant");
  return (
    <MenuPrimitive.MenuItem
      data-inset={props.inset ? "" : undefined}
      data-variant={props.variant ?? "default"}
      destructive={props.variant === "destructive"}
      class={(state) => cn(menuItemClass, stateClass(props.class, state))}
      {...rest}
    />
  );
}

/** A submenu: holds a `DropdownMenuSubTrigger` and a `DropdownMenuSubContent`. */
export function DropdownMenuSub(props: ComponentProps<typeof MenuPrimitive.MenuSub>) {
  return <MenuPrimitive.MenuSub {...props} />;
}

/** The item that opens its submenu, with a chevron. */
export function DropdownMenuSubTrigger(
  props: ComponentProps<typeof MenuPrimitive.MenuSubTrigger> & { inset?: boolean },
) {
  const rest = omit(props, "class", "inset", "children");
  return (
    <MenuPrimitive.MenuSubTrigger
      data-inset={props.inset ? "" : undefined}
      class={(state) => cn(menuItemClass, "data-open:bg-sage-23", stateClass(props.class, state))}
      {...rest}
    >
      {props.children as JSX.Element}
      <ChevronRightIcon class="ml-auto" />
    </MenuPrimitive.MenuSubTrigger>
  );
}

/** The submenu's popup, beside its trigger. */
export function DropdownMenuSubContent(props: DropdownMenuContentProps) {
  const rest = omit(props, "class", "side", "sideOffset", "align", "alignOffset");
  return (
    <MenuPrimitive.MenuSubContent
      align={props.align ?? "start"}
      alignOffset={props.alignOffset}
      side={props.side ?? "right"}
      sideOffset={props.sideOffset ?? 4}
      class={(state) => cn(menuPopupClass, stateClass(props.class, state))}
      {...rest}
    />
  );
}

/** An item that checks and unchecks an option; `value` names it in the menu's `onCheckedChange`. */
export function DropdownMenuCheckboxItem(
  props: ComponentProps<typeof MenuPrimitive.MenuCheckboxItem> & { inset?: boolean },
) {
  const rest = omit(props, "class", "inset", "children");
  return (
    <MenuPrimitive.MenuCheckboxItem
      data-inset={props.inset ? "" : undefined}
      class={(state) => cn(menuCheckItemClass, stateClass(props.class, state))}
      {...rest}
    >
      <span class="pointer-events-none absolute right-2 flex items-center">
        <MenuPrimitive.MenuItemIndicator>
          <CheckIcon />
        </MenuPrimitive.MenuItemIndicator>
      </span>
      {props.children as JSX.Element}
    </MenuPrimitive.MenuCheckboxItem>
  );
}

/** Radio items that share one value. */
export function DropdownMenuRadioGroup(props: ComponentProps<typeof MenuPrimitive.MenuRadioGroup>) {
  return <MenuPrimitive.MenuRadioGroup {...props} />;
}

/** An item in a `DropdownMenuRadioGroup`. */
export function DropdownMenuRadioItem(props: ComponentProps<typeof MenuPrimitive.MenuRadioItem> & { inset?: boolean }) {
  const rest = omit(props, "class", "inset", "children");
  return (
    <MenuPrimitive.MenuRadioItem
      data-inset={props.inset ? "" : undefined}
      class={(state) => cn(menuCheckItemClass, stateClass(props.class, state))}
      {...rest}
    >
      <span class="pointer-events-none absolute right-2 flex items-center">
        <MenuPrimitive.MenuItemIndicator>
          <CheckIcon />
        </MenuPrimitive.MenuItemIndicator>
      </span>
      {props.children as JSX.Element}
    </MenuPrimitive.MenuRadioItem>
  );
}

/** A line between items or groups. */
export function DropdownMenuSeparator(props: ComponentProps<typeof MenuPrimitive.MenuSeparator>) {
  const rest = omit(props, "class");
  return (
    <MenuPrimitive.MenuSeparator class={(state) => cn(menuSeparatorClass, stateClass(props.class, state))} {...rest} />
  );
}

/** The keys of an item's shortcut, as text at the item's end. */
export function DropdownMenuShortcut(props: JSX.HTMLAttributes<HTMLSpanElement>) {
  const rest = omit(props, "class");
  return <span data-slot="dropdown-menu-shortcut" class={cn(menuShortcutClass, props.class as string)} {...rest} />;
}
