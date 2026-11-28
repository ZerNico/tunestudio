import type { JSX } from "@solidjs/web";
import { For, Show } from "solid-js";
import CheckIcon from "~icons/lucide/check";
import TriangleAlertIcon from "~icons/lucide/triangle-alert";

import { Button } from "~/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuItemIcon,
  DropdownMenuTrigger,
} from "~/components/ui/dropdown-menu";
import { Tooltip, TooltipContent, TooltipTrigger } from "~/components/ui/tooltip";
import type { ChartProblem } from "~/lib/editor/checks";
import { formatTime } from "~/lib/editor/view";

/** The pill while nothing is wrong. */
function CleanPill(props: JSX.HTMLAttributes<HTMLSpanElement>) {
  return (
    <span
      {...props}
      class="flex h-[22px] items-center gap-1 rounded-[11px] border border-sage-23-2 px-1.5 font-mono text-[10px] text-lime-64 [&>svg]:size-3.5"
    >
      <CheckIcon />
    </span>
  );
}

/**
 * The chart's problems in the title bar: a check mark while there are none, else a warning with how many, opening a
 * list of them by time; choosing one shows it (`onShow`).
 */
export function ProblemsMenu(props: { problems: readonly ChartProblem[]; onShow: (problem: ChartProblem) => void }) {
  const count = () => props.problems.length;
  return (
    <Show
      when={count() > 0}
      fallback={
        <Tooltip>
          <TooltipTrigger
            render={(triggerProps: JSX.HTMLAttributes<HTMLSpanElement>) => (
              <CleanPill {...triggerProps} aria-label="No problems found" data-testid="problems" />
            )}
          />
          <TooltipContent>No problems found</TooltipContent>
        </Tooltip>
      }
    >
      <DropdownMenu>
        <DropdownMenuTrigger
          render={(triggerProps) => (
            <Button
              variant="warning"
              size="pill"
              {...triggerProps}
              aria-label={`${count()} ${count() === 1 ? "problem" : "problems"}`}
              data-testid="problems"
            >
              <TriangleAlertIcon />
              {count()}
            </Button>
          )}
        />
        <DropdownMenuContent class="min-w-[260px]" data-testid="problems-menu">
          <For each={props.problems} keyed={(problem) => problem.key}>
            {(problem) => (
              <DropdownMenuItem
                onSelect={() => {
                  props.onShow(problem());
                }}
                data-testid="problem"
              >
                <DropdownMenuItemIcon>
                  <TriangleAlertIcon class="text-warning!" />
                </DropdownMenuItemIcon>
                <span class="flex-1">{problem().message}</span>{" "}
                <span class="font-mono text-[10px] text-muted-foreground tabular-nums">
                  {formatTime(problem().start)}
                </span>
              </DropdownMenuItem>
            )}
          </For>
        </DropdownMenuContent>
      </DropdownMenu>
    </Show>
  );
}
