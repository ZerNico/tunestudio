import { Textarea as TextareaPrimitive } from "@ui-sdk/solid/textarea";
import { omit, type ComponentProps } from "solid-js";

import { cn, stateClass } from "~/lib/utils";

/**
 * ui-sdk Textarea in the Input's field well, for several lines of text. It grows with its text (`autoResize`, bounded
 * by `min-h-*`/`max-h-*`) unless `autoResize={false}`. Control it with `value` and `onValueChange`.
 */
export function Textarea(props: ComponentProps<typeof TextareaPrimitive>) {
  const rest = omit(props, "class", "autoResize");
  return (
    <TextareaPrimitive
      autoResize={props.autoResize ?? true}
      class={(state) =>
        cn(
          "min-h-16 w-full min-w-0 resize-none rounded-lg border border-input bg-field px-2.5 py-2 text-[12px] leading-[1.6] text-foreground transition-colors outline-none placeholder:text-muted-foreground hover:border-slate-36 focus:border-lime-59 data-disabled:pointer-events-none data-disabled:cursor-not-allowed data-disabled:opacity-50 motion-reduce:transition-none",
          stateClass(props.class, state),
        )
      }
      {...rest}
    />
  );
}
