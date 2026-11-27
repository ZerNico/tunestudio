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
 * shadcn/ui Slider on ui-sdk: 3px track, lime range, light thumb. The value is a number, or an array for several
 * thumbs. ui-sdk centres a thumb on its value; each thumb is shifted by its `--slider-thumb-position` so it stays
 * inside the track at the ends (shadcn's edge alignment), and the indicator's end stays under it.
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
      class={(state) =>
        cn("data-[orientation=horizontal]:w-full data-[orientation=vertical]:h-full", stateClass(props.class, state))
      }
      {...rest}
    >
      <SliderControl class="flex w-full touch-none items-center py-1.5 select-none data-disabled:opacity-50 data-[orientation=vertical]:h-full data-[orientation=vertical]:min-h-40 data-[orientation=vertical]:w-auto data-[orientation=vertical]:flex-col">
        <SliderTrack class="grow rounded-full bg-slate-27 data-[orientation=horizontal]:h-[3px] data-[orientation=horizontal]:w-full data-[orientation=vertical]:h-full data-[orientation=vertical]:w-[3px]">
          <SliderIndicator class="rounded-full bg-primary" />
          {/* One thumb per position, kept as the values change (a new thumb per value would lose focus and drags). */}
          <For each={values().map((_, index) => index)}>
            {(_, index) => (
              <SliderThumb
                index={index()}
                aria-label={props.getAriaLabel?.(index())}
                class="block size-3 shrink-0 rounded-full border border-lime-89 bg-primary ring-primary/30 transition-[color,box-shadow] after:absolute after:-inset-2 hover:ring-3 has-focus-visible:ring-3 data-disabled:pointer-events-none data-disabled:opacity-50 data-dragging:ring-3 data-[orientation=horizontal]:[translate:calc(50%_-_var(--slider-thumb-position))_-50%]! data-[orientation=vertical]:[translate:-50%_var(--slider-thumb-position)]! motion-reduce:transition-none"
              />
            )}
          </For>
        </SliderTrack>
      </SliderControl>
    </SliderPrimitive>
  );
}
