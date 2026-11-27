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
 * shadcn/ui ContextMenu on ui-sdk's Menu: `ContextMenuTrigger` is a `MenuContextTrigger`, which opens the menu at
 * the pointer on a right-click or long press. Items run `onSelect` (or the menu's `onAction`).
 */
export const ContextMenu = MenuPrimitive.Menu;

/** The area that opens the menu. */
export function ContextMenuTrigger(props: ComponentProps<typeof MenuPrimitive.MenuContextTrigger>) {
  const rest = omit(props, "class");
  return (
    <MenuPrimitive.MenuContextTrigger class={(state) => cn("select-none", stateClass(props.class, state))} {...rest} />
  );
}

export type ContextMenuContentProps = ComponentProps<typeof MenuPrimitive.MenuContent>;

/** The menu's popup, opening below and after the pointer unless `side` and `align` say otherwise. */
export function ContextMenuContent(props: ContextMenuContentProps) {
  const rest = omit(props, "class");
  return <MenuPrimitive.MenuContent class={(state) => cn(menuPopupClass, stateClass(props.class, state))} {...rest} />;
}

/** A group of items, named by a `ContextMenuLabel` or `aria-label`. */
export const ContextMenuGroup = MenuPrimitive.MenuGroup;

/** A group's heading. */
export function ContextMenuLabel(props: ComponentProps<typeof MenuPrimitive.MenuGroupLabel>) {
  const rest = omit(props, "class");
  return (
    <MenuPrimitive.MenuGroupLabel class={(state) => cn(menuLabelClass, stateClass(props.class, state))} {...rest} />
  );
}

/**
 * An action, run by `onSelect`; `destructive` marks it as dangerous, like Delete. A handler that returns a Promise
 * keeps the menu open and the item pending until it settles, so fire-and-forget work uses a block body.
 */
export function ContextMenuItem(props: ComponentProps<typeof MenuPrimitive.MenuItem>) {
  const rest = omit(props, "class");
  return <MenuPrimitive.MenuItem class={(state) => cn(menuItemClass, stateClass(props.class, state))} {...rest} />;
}

/** A decorative icon in an item, which screen readers and typeahead skip. */
export function ContextMenuItemIcon(props: ComponentProps<typeof MenuPrimitive.MenuItemIcon>) {
  const rest = omit(props, "class");
  return <MenuPrimitive.MenuItemIcon class={(state) => cn("flex", stateClass(props.class, state))} {...rest} />;
}

/** A submenu: holds a `ContextMenuSubTrigger` and a `ContextMenuSubContent`. */
export const ContextMenuSub = MenuPrimitive.MenuSub;

/** The item that opens its submenu, with a chevron. */
export function ContextMenuSubTrigger(props: ComponentProps<typeof MenuPrimitive.MenuSubTrigger>) {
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
export function ContextMenuSubContent(props: ContextMenuContentProps) {
  const rest = omit(props, "class");
  return (
    <MenuPrimitive.MenuSubContent class={(state) => cn(menuPopupClass, stateClass(props.class, state))} {...rest} />
  );
}

/** An item that checks and unchecks an option, with a tick by its name while checked. */
export function ContextMenuCheckboxItem(props: ComponentProps<typeof MenuPrimitive.MenuCheckboxItem>) {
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
export const ContextMenuRadioGroup = MenuPrimitive.MenuRadioGroup;

/** An item in a `ContextMenuRadioGroup`, with a tick by its name while it's the group's value. */
export function ContextMenuRadioItem(props: ComponentProps<typeof MenuPrimitive.MenuRadioItem>) {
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
export function ContextMenuSeparator(props: ComponentProps<typeof MenuPrimitive.MenuSeparator>) {
  const rest = omit(props, "class");
  return (
    <MenuPrimitive.MenuSeparator class={(state) => cn(menuSeparatorClass, stateClass(props.class, state))} {...rest} />
  );
}

/**
 * An item's keys as the app shows them (`keyOf`), hidden from screen readers. Display only: the app's own key
 * handlers run them. ui-sdk's item `shortcut` formats keys its own way, so it isn't used for these.
 */
export function ContextMenuShortcut(props: ComponentProps<typeof MenuPrimitive.MenuShortcut>) {
  const rest = omit(props, "class");
  return (
    <MenuPrimitive.MenuShortcut class={(state) => cn(menuShortcutClass, stateClass(props.class, state))} {...rest} />
  );
}
