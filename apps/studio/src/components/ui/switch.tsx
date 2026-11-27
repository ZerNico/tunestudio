import { Switch as SwitchPrimitive, SwitchThumb } from "@ui-sdk/solid/switch";
import { omit, type ComponentProps } from "solid-js";

import { cn, stateClass } from "~/lib/utils";

/** shadcn/ui Switch on ui-sdk, in two sizes. */
export function Switch(props: ComponentProps<typeof SwitchPrimitive> & { size?: "sm" | "default" }) {
  const rest = omit(props, "class", "size");
  return (
    <SwitchPrimitive
      data-size={props.size ?? "default"}
      class={(state) =>
        cn(
          "group/switch relative inline-flex shrink-0 items-center rounded-full border border-transparent transition-colors outline-none after:absolute after:-inset-x-3 after:-inset-y-2 data-checked:bg-primary data-disabled:cursor-not-allowed data-disabled:opacity-50 data-unchecked:bg-input data-[size=default]:h-[18px] data-[size=default]:w-8 data-[size=sm]:h-3.5 data-[size=sm]:w-6 motion-reduce:transition-none",
          stateClass(props.class, state),
        )
      }
      {...rest}
    >
      <SwitchThumb class="pointer-events-none block rounded-full bg-foreground transition-[translate,background-color] group-data-[size=default]/switch:size-4 group-data-[size=sm]/switch:size-3 data-checked:translate-x-[calc(100%-2px)] data-checked:bg-primary-foreground motion-reduce:transition-none" />
    </SwitchPrimitive>
  );
}
