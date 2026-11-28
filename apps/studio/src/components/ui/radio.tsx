import { Radio as RadioPrimitive } from "@ui-sdk/solid/radio";
import { type ComponentProps, omit } from "solid-js";

import { cn, stateClass } from "~/lib/utils";

/** ui-sdk's radio group: one value, one tab stop, arrow keys between its radios. Name it with `aria-label`. */
export { RadioGroup } from "@ui-sdk/solid/radio";

/**
 * A radio drawn as a square picture tile (a cover to pick), ringed in lime while checked. Put its name in the tile as
 * text (`sr-only` beside a picture): agents name a group's radios by their text. Read-only looks disabled.
 */
export function RadioTile(props: ComponentProps<typeof RadioPrimitive>) {
  const rest = omit(props, "class");
  return (
    <RadioPrimitive
      class={(state) =>
        cn(
          "relative flex aspect-square w-full min-w-0 cursor-pointer items-center justify-center overflow-hidden rounded-lg bg-popover-well ring-offset-2 ring-offset-popover transition-shadow outline-none hover:ring-1 hover:ring-sage-38 focus-visible:ring-2 focus-visible:ring-ring data-checked:ring-2 data-checked:ring-primary data-disabled:pointer-events-none data-disabled:opacity-60 data-readonly:pointer-events-none data-readonly:opacity-60",
          stateClass(props.class, state),
        )
      }
      {...rest}
    />
  );
}
