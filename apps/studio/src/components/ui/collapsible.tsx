import { CollapsiblePanel } from "@ui-sdk/solid/collapsible";
import { omit, type ComponentProps } from "solid-js";

import { cn, stateClass } from "~/lib/utils";

/** ui-sdk's Collapsible and its trigger, as they are. Style open state with `data-open` / `data-closed`. */
export { Collapsible, CollapsibleTrigger } from "@ui-sdk/solid/collapsible";

/** The content that shows while open (ui-sdk's CollapsiblePanel), sliding its height open and closed. */
export function CollapsibleContent(props: ComponentProps<typeof CollapsiblePanel>) {
  const rest = omit(props, "class");
  return (
    <CollapsiblePanel
      class={(state) =>
        cn(
          "h-(--collapsible-panel-height) overflow-hidden transition-[height] duration-200 ease-out data-ending-style:h-0 data-starting-style:h-0 motion-reduce:transition-none",
          stateClass(props.class, state),
        )
      }
      {...rest}
    />
  );
}
