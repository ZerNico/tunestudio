import { Label as LabelPrimitive } from "@ui-sdk/solid/label";
import { omit, type ComponentProps } from "solid-js";

import { cn, stateClass } from "~/lib/utils";

/**
 * ui-sdk Label: names the control it wraps, or any control by `for` (a switch, a slider), and a press reaches it.
 * Caption text first, then the control; `stacked` puts the caption above a full-width control.
 */
export function Label(props: ComponentProps<typeof LabelPrimitive> & { layout?: "inline" | "stacked" }) {
  const rest = omit(props, "class", "layout");
  return (
    <LabelPrimitive
      data-layout={props.layout ?? "inline"}
      class={(state) =>
        cn(
          "flex items-center gap-2 text-[10px] leading-none text-sage-68 data-[layout=stacked]:flex-col data-[layout=stacked]:items-stretch data-[layout=stacked]:gap-1.5",
          stateClass(props.class, state),
        )
      }
      {...rest}
    />
  );
}
