import type { JSX } from "@solidjs/web";
import { ToggleGroup as ToggleGroupPrimitive, Toggle as TogglePrimitive } from "@ui-sdk/solid/toggle";
import type { VariantProps } from "class-variance-authority";
import { createContext, omit, useContext, type ComponentProps } from "solid-js";

import { cn, stateClass } from "~/lib/utils";

import { toggleVariants } from "./toggle";

type GroupContext = VariantProps<typeof toggleVariants> & { spacing?: number };
const ToggleGroupContext = createContext<GroupContext>({ size: "default", variant: "default", spacing: 2 });

export type ToggleGroupProps = Omit<ComponentProps<typeof ToggleGroupPrimitive>, "children"> &
  VariantProps<typeof toggleVariants> & {
    /** The gap between toggles in Tailwind spacing units; 0 joins them into one bar. */
    spacing?: number;
    children?: JSX.Element;
  };

/**
 * shadcn/ui ToggleGroup on ui-sdk: its value is always an array of the pressed items' values. For one choice among a
 * few options, use `SegmentedControl` (a radio group) instead, except in a `Toolbar`: a radio group doesn't join its
 * arrow keys, so there it is a group with `deselectable={false}` (and `variant="segment"` for the same look).
 */
export function ToggleGroup(props: ToggleGroupProps) {
  const rest = omit(props, "class", "variant", "size", "spacing", "orientation", "children", "style");
  const context: GroupContext = {
    get variant() {
      return props.variant;
    },
    get size() {
      return props.size;
    },
    get spacing() {
      return props.spacing ?? (props.variant === "segment" ? 0.5 : 2);
    },
  };
  return (
    <ToggleGroupPrimitive
      data-spacing={props.spacing ?? (props.variant === "segment" ? 0.5 : 2)}
      orientation={props.orientation ?? "horizontal"}
      style={{ "--gap": String(props.spacing ?? (props.variant === "segment" ? 0.5 : 2)) }}
      class={(state) =>
        cn(
          "group/toggle-group flex w-fit flex-row items-center gap-[--spacing(var(--gap))] rounded-lg data-[orientation=vertical]:flex-col data-[orientation=vertical]:items-stretch",
          // A row of segments sits in a field well, like a `SegmentedControl`.
          props.variant === "segment" && "border border-popover-line bg-field p-0.5",
          stateClass(props.class, state),
        )
      }
      {...rest}
    >
      <ToggleGroupContext value={context}>{props.children}</ToggleGroupContext>
    </ToggleGroupPrimitive>
  );
}

export type ToggleGroupItemProps = ComponentProps<typeof TogglePrimitive> & VariantProps<typeof toggleVariants>;

/** A toggle in a `ToggleGroup`, styled by the group's variant and size. */
export function ToggleGroupItem(props: ToggleGroupItemProps) {
  const context = useContext(ToggleGroupContext);
  const rest = omit(props, "class", "variant", "size");
  return (
    <TogglePrimitive
      class={(state) =>
        cn(
          "shrink-0 group-data-[spacing=0]/toggle-group:rounded-none group-data-[spacing=0]/toggle-group:px-2 focus:z-10 focus-visible:z-10 group-data-[spacing=0]/toggle-group:data-[orientation=horizontal]:first:rounded-l-lg group-data-[spacing=0]/toggle-group:data-[orientation=horizontal]:last:rounded-r-lg",
          toggleVariants({ variant: context.variant || props.variant, size: context.size || props.size }),
          stateClass(props.class, state),
        )
      }
      {...rest}
    />
  );
}
