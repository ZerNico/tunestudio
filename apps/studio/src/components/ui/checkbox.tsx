import { Checkbox as CheckboxPrimitive, CheckboxIndicator } from "@ui-sdk/solid/checkbox";
import { omit, type ComponentProps } from "solid-js";
import CheckIcon from "~icons/lucide/check";
import MinusIcon from "~icons/lucide/minus";

import { cn, stateClass } from "~/lib/utils";

/** shadcn/ui Checkbox on ui-sdk: a check while checked, a dash while indeterminate. */
export function Checkbox(props: ComponentProps<typeof CheckboxPrimitive>) {
  const rest = omit(props, "class");
  return (
    <CheckboxPrimitive
      class={(state) =>
        cn(
          "relative flex size-3.5 shrink-0 items-center justify-center rounded-[4px] border border-input bg-field transition-colors outline-none after:absolute after:-inset-x-3 after:-inset-y-2 data-checked:border-primary data-checked:bg-primary data-checked:text-primary-foreground data-disabled:cursor-not-allowed data-disabled:opacity-50 data-indeterminate:border-primary data-indeterminate:bg-primary data-indeterminate:text-primary-foreground motion-reduce:transition-none",
          stateClass(props.class, state),
        )
      }
      {...rest}
    >
      <CheckboxIndicator class="grid place-content-center text-current [&>svg]:size-3">
        {(state) => (state.indeterminate ? <MinusIcon stroke-width={2.4} /> : <CheckIcon stroke-width={2.4} />)}
      </CheckboxIndicator>
    </CheckboxPrimitive>
  );
}
