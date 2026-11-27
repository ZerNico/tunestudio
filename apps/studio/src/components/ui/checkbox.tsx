import { Checkbox as CheckboxPrimitive, CheckboxIndicator } from "@ui-sdk/solid/checkbox";
import { omit, type ComponentProps } from "solid-js";
import CheckIcon from "~icons/lucide/check";

import { cn, stateClass } from "~/lib/utils";

/** shadcn/ui Checkbox on ui-sdk. */
export function Checkbox(props: ComponentProps<typeof CheckboxPrimitive>) {
  const rest = omit(props, "class");
  return (
    <CheckboxPrimitive
      class={(state) =>
        cn(
          "peer relative flex size-3.5 shrink-0 items-center justify-center rounded-[4px] border border-input bg-field transition-colors outline-none after:absolute after:-inset-x-3 after:-inset-y-2 data-checked:border-primary data-checked:bg-primary data-checked:text-primary-foreground data-disabled:cursor-not-allowed data-disabled:opacity-50",
          stateClass(props.class, state),
        )
      }
      {...rest}
    >
      <CheckboxIndicator class="grid place-content-center text-current transition-none [&>svg]:size-3">
        <CheckIcon stroke-width={2.4} />
      </CheckboxIndicator>
    </CheckboxPrimitive>
  );
}
