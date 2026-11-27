import { Separator as SeparatorPrimitive } from "@ui-sdk/solid/separator";
import { omit, type ComponentProps } from "solid-js";

import { cn, stateClass } from "~/lib/utils";

/** shadcn/ui Separator on ui-sdk. */
export function Separator(props: ComponentProps<typeof SeparatorPrimitive>) {
  const rest = omit(props, "class", "orientation");
  return (
    <SeparatorPrimitive
      orientation={props.orientation ?? "horizontal"}
      class={(state) =>
        cn(
          "shrink-0 bg-border data-[orientation=horizontal]:h-px data-[orientation=horizontal]:w-full data-[orientation=vertical]:w-px data-[orientation=vertical]:self-stretch",
          stateClass(props.class, state),
        )
      }
      {...rest}
    />
  );
}
