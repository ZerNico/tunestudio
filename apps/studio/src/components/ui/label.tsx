import { Label as LabelPrimitive } from "@ui-sdk/solid/label";
import { omit, type ComponentProps } from "solid-js";

import { cn, stateClass } from "~/lib/utils";

/**
 * ui-sdk Label: names the control it wraps, or any control by `for` (a switch, a slider), and a press reaches it. A
 * text field's caption above it is a `FieldLabel` (`field.tsx`).
 */
export function Label(props: ComponentProps<typeof LabelPrimitive>) {
  const rest = omit(props, "class");
  return (
    <LabelPrimitive
      class={(state) =>
        cn("flex items-center gap-2 text-[10px] leading-none text-sage-68", stateClass(props.class, state))
      }
      {...rest}
    />
  );
}
