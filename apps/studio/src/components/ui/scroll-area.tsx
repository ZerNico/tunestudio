import {
  ScrollArea as ScrollAreaPrimitive,
  ScrollAreaContent,
  ScrollAreaCorner,
  ScrollAreaScrollbar,
  ScrollAreaThumb,
  ScrollAreaViewport,
} from "@ui-sdk/solid/scroll-area";
import { type ComponentProps, omit } from "solid-js";

import { cn, stateClass } from "~/lib/utils";

/** shadcn/ui ScrollArea on ui-sdk, with the studio's thin green-grey thumb. Give it a size; it fills with its viewport. */
export function ScrollArea(
  props: ComponentProps<typeof ScrollAreaPrimitive> & {
    viewportRef?: (element: HTMLDivElement) => void;
    viewportClass?: string;
  },
) {
  const rest = omit(props, "class", "children", "viewportRef", "viewportClass");
  return (
    <ScrollAreaPrimitive class={(state) => cn("min-h-0", stateClass(props.class, state))} {...rest}>
      <ScrollAreaViewport
        ref={props.viewportRef}
        class={cn(
          "size-full overscroll-contain rounded-[inherit] outline-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring",
          props.viewportClass,
        )}
      >
        <ScrollAreaContent>{props.children}</ScrollAreaContent>
      </ScrollAreaViewport>
      <ScrollBar />
      <ScrollAreaCorner />
    </ScrollAreaPrimitive>
  );
}

/** One scrollbar with its thumb; it shows while the pointer is over the area or it scrolls (`data-visible`). */
export function ScrollBar(props: ComponentProps<typeof ScrollAreaScrollbar>) {
  const rest = omit(props, "class", "orientation");
  return (
    <ScrollAreaScrollbar
      orientation={props.orientation ?? "vertical"}
      class={(state) =>
        cn(
          "touch-none p-px opacity-0 transition-opacity select-none data-visible:opacity-100 data-[orientation=horizontal]:h-2 data-[orientation=vertical]:w-2 motion-reduce:transition-none",
          stateClass(props.class, state),
        )
      }
      {...rest}
    >
      <ScrollAreaThumb class="rounded-full bg-sage-30-2 data-dragging:bg-sage-39 data-[orientation=horizontal]:h-full data-[orientation=vertical]:w-full" />
    </ScrollAreaScrollbar>
  );
}
