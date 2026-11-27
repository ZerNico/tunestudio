import { Progress, ProgressIndicator, ProgressTrack } from "@ui-sdk/solid/progress";

import { cn } from "~/lib/utils";

/**
 * A thin progress bar on ui-sdk's Progress (a download, a separation, a chart being made). Without a `value` it shows
 * it's working but can't say how far. Call sites only add layout (its width; full width by default).
 */
export function ProgressBar(props: { label: string; value: number | undefined; max?: number; class?: string }) {
  return (
    <Progress
      aria-label={props.label}
      max={props.max ?? 100}
      value={props.value ?? null}
      class={cn("w-full", props.class)}
    >
      <ProgressTrack class="h-1.5 w-full overflow-hidden rounded-full bg-sage-22">
        <ProgressIndicator class="h-full rounded-full bg-primary transition-[width] duration-150 motion-reduce:transition-none" />
      </ProgressTrack>
    </Progress>
  );
}
