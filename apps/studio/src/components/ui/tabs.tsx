import {
  TabsIndicator,
  TabsList as TabsListPrimitive,
  TabsPanel,
  Tabs as TabsPrimitive,
  TabsTab,
} from "@ui-sdk/solid/tabs";
import { cva, type VariantProps } from "class-variance-authority";
import { omit, Show, type ComponentProps } from "solid-js";

import { cn, stateClass } from "~/lib/utils";

/** shadcn/ui Tabs on ui-sdk. The value is `null` while no tab is selected. */
export function Tabs(props: ComponentProps<typeof TabsPrimitive>) {
  const rest = omit(props, "class", "orientation");
  return (
    <TabsPrimitive
      orientation={props.orientation ?? "horizontal"}
      class={(state) =>
        cn("group/tabs flex gap-2 data-[orientation=horizontal]:flex-col", stateClass(props.class, state))
      }
      {...rest}
    />
  );
}

export const tabsListVariants = cva(
  "group/tabs-list relative inline-flex w-fit items-center justify-center rounded-[7px] p-0.5 text-muted-foreground data-[orientation=horizontal]:h-[30px] data-[orientation=vertical]:h-fit data-[orientation=vertical]:flex-col",
  {
    variants: {
      variant: { default: "border border-segment-border bg-segment", line: "gap-1 rounded-none bg-transparent" },
    },
    defaultVariants: { variant: "default" },
  },
);

/** The row of tabs: `default` is a segmented well, `line` underlines the selected tab with a sliding indicator. */
export function TabsList(props: ComponentProps<typeof TabsListPrimitive> & VariantProps<typeof tabsListVariants>) {
  const rest = omit(props, "class", "variant", "children");
  return (
    <TabsListPrimitive
      data-variant={props.variant ?? "default"}
      class={(state) => cn(tabsListVariants({ variant: props.variant }), stateClass(props.class, state))}
      {...rest}
    >
      {props.children}
      <Show when={props.variant === "line"}>
        <TabsIndicator class="absolute bottom-[-3px] left-(--active-tab-left) h-0.5 w-(--active-tab-width) bg-primary transition-[left,width] duration-200 data-[activation-direction=none]:transition-none motion-reduce:transition-none" />
      </Show>
    </TabsListPrimitive>
  );
}

/** A tab (ui-sdk's `TabsTab`). */
export function TabsTrigger(props: ComponentProps<typeof TabsTab>) {
  const rest = omit(props, "class");
  return (
    <TabsTab
      class={(state) =>
        cn(
          "relative inline-flex h-full flex-1 items-center justify-center gap-1.5 rounded-[5px] border border-transparent px-[9px] text-[11px] whitespace-nowrap text-sage-63 transition-colors hover:text-foreground data-disabled:pointer-events-none data-disabled:opacity-50 data-[orientation=vertical]:w-full data-[orientation=vertical]:justify-start motion-reduce:transition-none [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-3.5",
          "group-data-[variant=default]/tabs-list:data-[selected]:bg-sage-23-2 group-data-[variant=default]/tabs-list:data-[selected]:text-primary-text group-data-[variant=default]/tabs-list:data-[selected]:shadow-[inset_0_0_0_1px_#405040] group-data-[variant=line]/tabs-list:data-[selected]:text-foreground",
          stateClass(props.class, state),
        )
      }
      {...rest}
    />
  );
}

/** A tab's panel (ui-sdk's `TabsPanel`). */
export function TabsContent(props: ComponentProps<typeof TabsPanel>) {
  const rest = omit(props, "class");
  return <TabsPanel class={(state) => cn("flex-1 outline-none", stateClass(props.class, state))} {...rest} />;
}
