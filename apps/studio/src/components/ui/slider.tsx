import {
  Slider as SliderPrimitive,
  SliderControl,
  SliderIndicator,
  SliderThumb,
  SliderTrack,
} from "@ui-sdk/solid/slider";
import { For, omit, type ComponentProps } from "solid-js";

import { cn, stateClass } from "~/lib/utils";

export type SliderProps = ComponentProps<typeof SliderPrimitive> & {
  /** Accessible names for the thumbs (ui-sdk puts each on its thumb's range input). */
  getAriaLabel?: (index: number) => string;
};

/**
 * shadcn/ui Slider on ui-sdk: 3px track, lime range, light thumb. The value is a number, or an
 * array for several thumbs. The rail is padded by a thumb's radius around the track the thumbs move along, so the
 * thumbs stay inside the rail at the ends (like shadcn's edge alignment).
 */
export function Slider(props: SliderProps) {
  const rest = omit(props, "class", "getAriaLabel", "min", "max");
  const values = () => {
    const value = props.value ?? props.defaultValue;
    return Array.isArray(value) ? value : value === undefined ? [props.min ?? 0] : [value];
  };
  return (
    <SliderPrimitive
      min={props.min ?? 0}
      max={props.max ?? 100}
      class={(state) => cn("group/slider data-horizontal:w-full data-vertical:h-full", stateClass(props.class, state))}
      {...rest}
    >
      <SliderControl class="relative flex w-full items-center py-1.5 select-none data-disabled:opacity-50 data-vertical:h-full data-vertical:min-h-40 data-vertical:w-auto data-vertical:flex-col">
        <div class="relative grow rounded-full bg-slate-27 select-none group-data-horizontal/slider:h-[3px] group-data-horizontal/slider:w-full group-data-horizontal/slider:px-1.5 group-data-vertical/slider:h-full group-data-vertical/slider:w-[3px] group-data-vertical/slider:py-1.5">
          <SliderTrack class="size-full">
            {/* Reaches back over the rail's padding, so a single thumb's range starts at the rail's end. */}
            <SliderIndicator class="box-content rounded-full bg-primary select-none data-horizontal:-ms-1.5 data-horizontal:ps-1.5 data-vertical:-mb-1.5 data-vertical:pb-1.5" />
            {/* One thumb per position, kept as the values change (a new thumb per value would lose focus and drags). */}
            <For each={values().map((_, index) => index)}>
              {(_, index) => (
                <SliderThumb
                  index={index()}
                  aria-label={props.getAriaLabel?.(index())}
                  class="block size-3 shrink-0 rounded-full border border-lime-89 bg-primary ring-primary/30 transition-[color,box-shadow] select-none after:absolute after:-inset-2 hover:ring-3 active:ring-3 has-focus-visible:ring-3 data-disabled:pointer-events-none data-disabled:opacity-50"
                />
              )}
            </For>
          </SliderTrack>
        </div>
      </SliderControl>
    </SliderPrimitive>
  );
}
