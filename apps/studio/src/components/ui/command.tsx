import type { JSX } from "@solidjs/web";
import {
  CommandEmpty as CommandEmptyPrimitive,
  CommandGroup as CommandGroupPrimitive,
  CommandGroupLabel as CommandGroupLabelPrimitive,
  CommandInput as CommandInputPrimitive,
  CommandItemIcon as CommandItemIconPrimitive,
  CommandItem as CommandItemPrimitive,
  CommandItemText as CommandItemTextPrimitive,
  CommandList as CommandListPrimitive,
  CommandSeparator as CommandSeparatorPrimitive,
  CommandShortcut as CommandShortcutPrimitive,
} from "@ui-sdk/solid/command";
import { type ComponentProps, omit } from "solid-js";
import SearchIcon from "~icons/lucide/search";

import { cn, stateClass } from "~/lib/utils";

/**
 * ui-sdk's Command, as it is: a search field over an always-open list of commands whose best match is highlighted.
 * Run commands with `onAction(value)`, or give it `items` as data. The parts below style it in the studio palette.
 */
export { Command, type CommandProps } from "@ui-sdk/solid/command";

export type CommandInputProps = ComponentProps<typeof CommandInputPrimitive> & { trailing?: JSX.Element };

/** The search field, with a search icon and an optional `trailing` element in its frame. Name it with `aria-label`. */
export function CommandInput(props: CommandInputProps) {
  const rest = omit(props, "class", "trailing");
  return (
    <div
      data-slot="command-input-wrapper"
      class="mx-5 my-[18px] flex items-center gap-3 rounded-[7px] border border-lime-48 bg-sage-9 px-[11px] py-2.5 shadow-[0_0_0_3px_#acc97907]"
    >
      <SearchIcon class="text-sage-71" />
      <CommandInputPrimitive
        class={(state) =>
          cn(
            "w-full flex-1 border-0 bg-transparent py-[3px] text-[12px] text-foreground outline-hidden placeholder:text-muted-foreground disabled:cursor-not-allowed disabled:opacity-50",
            stateClass(props.class, state),
          )
        }
        {...rest}
      />
      {props.trailing}
    </div>
  );
}

/** The commands' listbox; it scrolls the highlighted command into view. */
export function CommandList(props: ComponentProps<typeof CommandListPrimitive>) {
  const rest = omit(props, "class");
  return (
    <CommandListPrimitive
      class={(state) =>
        cn(
          "max-h-[390px] scroll-py-1 scrollbar-thin overflow-x-hidden overflow-y-auto px-[9px] pb-2.5 outline-none",
          stateClass(props.class, state),
        )
      }
      {...rest}
    />
  );
}

/** Shown while nothing matches; place it outside the list. */
export function CommandEmpty(props: ComponentProps<typeof CommandEmptyPrimitive>) {
  const rest = omit(props, "class");
  return (
    <CommandEmptyPrimitive
      class={(state) => cn("px-5 py-5 text-[12px] text-sage-69", stateClass(props.class, state))}
      {...rest}
    />
  );
}

/** A group of commands; it hides while none of them matches. Name it with `CommandGroupLabel`. */
export function CommandGroup(props: ComponentProps<typeof CommandGroupPrimitive>) {
  const rest = omit(props, "class");
  return (
    <CommandGroupPrimitive class={(state) => cn("p-1 text-foreground", stateClass(props.class, state))} {...rest} />
  );
}

/** A group's heading. */
export function CommandGroupLabel(props: ComponentProps<typeof CommandGroupLabelPrimitive>) {
  const rest = omit(props, "class");
  return (
    <CommandGroupLabelPrimitive
      class={(state) => cn("px-3 py-1.5 text-[11px] text-muted-foreground", stateClass(props.class, state))}
      {...rest}
    />
  );
}

/** A line between groups; hidden while the list is filtered. */
export function CommandSeparator(props: ComponentProps<typeof CommandSeparatorPrimitive>) {
  const rest = omit(props, "class");
  return (
    <CommandSeparatorPrimitive
      class={(state) => cn("-mx-1 h-px bg-popover-line", stateClass(props.class, state))}
      {...rest}
    />
  );
}

/**
 * A command: Enter while highlighted, a click or its `shortcut` runs it (`onSelect`, then the root's `onAction`).
 * A returned Promise keeps it pending (`data-pending`).
 */
export function CommandItem(props: ComponentProps<typeof CommandItemPrimitive>) {
  const rest = omit(props, "class");
  return (
    <CommandItemPrimitive
      class={(state) =>
        cn(
          "group/command-item relative my-0.5 flex w-full cursor-default items-center gap-[13px] rounded-[7px] border border-transparent p-3 text-left outline-hidden select-none data-disabled:pointer-events-none data-disabled:opacity-50 data-highlighted:border-lime-38 data-highlighted:bg-sage-23 data-pending:cursor-progress",
          stateClass(props.class, state),
        )
      }
      {...rest}
    />
  );
}

/** An icon in a command, skipped by screen readers and the search. */
export function CommandItemIcon(props: ComponentProps<typeof CommandItemIconPrimitive>) {
  const rest = omit(props, "class");
  return (
    <CommandItemIconPrimitive
      class={(state) =>
        cn(
          "flex shrink-0 text-lime-70 [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4",
          stateClass(props.class, state),
        )
      }
      {...rest}
    />
  );
}

/** A command's text, with what the search matched marked. */
export function CommandItemText(props: ComponentProps<typeof CommandItemTextPrimitive>) {
  const rest = omit(props, "class");
  return (
    <CommandItemTextPrimitive
      class={(state) =>
        cn("min-w-0 truncate [&_mark]:bg-transparent [&_mark]:text-primary-text", stateClass(props.class, state))
      }
      {...rest}
    />
  );
}

/** The item's `shortcut`, formatted for the platform (or the keys given as `shortcut` here). */
export function CommandShortcut(props: ComponentProps<typeof CommandShortcutPrimitive>) {
  const rest = omit(props, "class");
  return (
    <CommandShortcutPrimitive
      class={(state) =>
        cn(
          "ml-auto rounded-[4px] border border-gray-27 bg-gray-15 px-[5px] py-[2px] font-mono text-[10px] leading-[1.4] whitespace-nowrap text-subtle-foreground group-data-highlighted/command-item:text-primary-text empty:hidden",
          stateClass(props.class, state),
        )
      }
      {...rest}
    />
  );
}
