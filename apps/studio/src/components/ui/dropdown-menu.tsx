import type { JSX } from "@solidjs/web";
import * as MenuPrimitive from "@ui-sdk/solid/menu";
import { omit, type ComponentProps } from "solid-js";
import CheckIcon from "~icons/lucide/check";
import ChevronRightIcon from "~icons/lucide/chevron-right";

import { cn, stateClass } from "~/lib/utils";

import {
  menuCheckItemClass,
  menuIndicatorClass,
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
export const DropdownMenu = MenuPrimitive.Menu;

/** The button that opens the menu. */
export const DropdownMenuTrigger = MenuPrimitive.MenuTrigger;

export type DropdownMenuContentProps = ComponentProps<typeof MenuPrimitive.MenuContent>;

/** The menu's popup, below the trigger and aligned to its start unless `side` and `align` say otherwise. */
export function DropdownMenuContent(props: DropdownMenuContentProps) {
  const rest = omit(props, "class");
  return <MenuPrimitive.MenuContent class={(state) => cn(menuPopupClass, stateClass(props.class, state))} {...rest} />;
}

/** A group of items, named by a `DropdownMenuLabel` or `aria-label`. */
export const DropdownMenuGroup = MenuPrimitive.MenuGroup;

/** A group's heading. */
export function DropdownMenuLabel(props: ComponentProps<typeof MenuPrimitive.MenuGroupLabel>) {
  const rest = omit(props, "class");
  return (
    <MenuPrimitive.MenuGroupLabel class={(state) => cn(menuLabelClass, stateClass(props.class, state))} {...rest} />
  );
}

/**
 * An action, run by `onSelect`; `destructive` marks it as dangerous, like Delete. A handler that returns a Promise
 * keeps the menu open and the item pending until it settles, so fire-and-forget work uses a block body.
 */
export function DropdownMenuItem(props: ComponentProps<typeof MenuPrimitive.MenuItem>) {
  const rest = omit(props, "class");
  return <MenuPrimitive.MenuItem class={(state) => cn(menuItemClass, stateClass(props.class, state))} {...rest} />;
}

/** A decorative icon in an item, which screen readers and typeahead skip. */
export function DropdownMenuItemIcon(props: ComponentProps<typeof MenuPrimitive.MenuItemIcon>) {
  const rest = omit(props, "class");
  return <MenuPrimitive.MenuItemIcon class={(state) => cn("flex", stateClass(props.class, state))} {...rest} />;
}

/** A submenu: holds a `DropdownMenuSubTrigger` and a `DropdownMenuSubContent`. */
export const DropdownMenuSub = MenuPrimitive.MenuSub;

/** The item that opens its submenu, with a chevron. */
export function DropdownMenuSubTrigger(props: ComponentProps<typeof MenuPrimitive.MenuSubTrigger>) {
  const rest = omit(props, "class", "children");
  return (
    <MenuPrimitive.MenuSubTrigger
      class={(state) => cn(menuItemClass, "data-open:bg-sage-23", stateClass(props.class, state))}
      {...rest}
    >
      {props.children as JSX.Element}
      <MenuPrimitive.MenuItemIcon mirror class="ml-auto flex">
        <ChevronRightIcon />
      </MenuPrimitive.MenuItemIcon>
    </MenuPrimitive.MenuSubTrigger>
  );
}

/** The submenu's popup, beside its trigger with its first item level with it. */
export function DropdownMenuSubContent(props: DropdownMenuContentProps) {
  const rest = omit(props, "class");
  return (
    <MenuPrimitive.MenuSubContent class={(state) => cn(menuPopupClass, stateClass(props.class, state))} {...rest} />
  );
}

/** An item that checks and unchecks an option, with a tick by its name while checked. */
export function DropdownMenuCheckboxItem(props: ComponentProps<typeof MenuPrimitive.MenuCheckboxItem>) {
  const rest = omit(props, "class", "children");
  return (
    <MenuPrimitive.MenuCheckboxItem class={(state) => cn(menuCheckItemClass, stateClass(props.class, state))} {...rest}>
      {props.children as JSX.Element}
      <MenuPrimitive.MenuItemIndicator class={menuIndicatorClass}>
        <CheckIcon />
      </MenuPrimitive.MenuItemIndicator>
    </MenuPrimitive.MenuCheckboxItem>
  );
}

/** Radio items that share one value. */
export const DropdownMenuRadioGroup = MenuPrimitive.MenuRadioGroup;

/** An item in a `DropdownMenuRadioGroup`, with a tick by its name while it's the group's value. */
export function DropdownMenuRadioItem(props: ComponentProps<typeof MenuPrimitive.MenuRadioItem>) {
  const rest = omit(props, "class", "children");
  return (
    <MenuPrimitive.MenuRadioItem class={(state) => cn(menuCheckItemClass, stateClass(props.class, state))} {...rest}>
      {props.children as JSX.Element}
      <MenuPrimitive.MenuItemIndicator class={menuIndicatorClass}>
        <CheckIcon />
      </MenuPrimitive.MenuItemIndicator>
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

/**
 * An item's keys as the app shows them (`keyOf`), hidden from screen readers. Display only: the app's own key
 * handlers run them. ui-sdk's item `shortcut` formats keys its own way, so it isn't used for these.
 */
export function DropdownMenuShortcut(props: ComponentProps<typeof MenuPrimitive.MenuShortcut>) {
  const rest = omit(props, "class");
  return (
    <MenuPrimitive.MenuShortcut class={(state) => cn(menuShortcutClass, stateClass(props.class, state))} {...rest} />
  );
}
