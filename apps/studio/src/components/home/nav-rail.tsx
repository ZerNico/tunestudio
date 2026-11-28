import type { JSX } from "@solidjs/web";
import { For } from "solid-js";
import ClockIcon from "~icons/lucide/clock";
import HouseIcon from "~icons/lucide/house";
import SettingsIcon from "~icons/lucide/settings";

import { Button } from "~/components/ui/button";

export type RailItem = "home" | "recent" | "settings";

type Item = { id: RailItem; label: string; icon: (props: JSX.SvgSVGAttributes<SVGSVGElement>) => JSX.Element };

const ITEMS: Item[] = [
  { id: "home", label: "Home", icon: HouseIcon },
  { id: "recent", label: "Recent", icon: ClockIcon },
];

/** Pinned to the bottom of the rail. */
const SETTINGS: Item = { id: "settings", label: "Settings", icon: SettingsIcon };

/** Adobe-style left rail: Home and Recent (which scrolls to its list) on the start screen, and Settings. */
export function NavRail(props: { active: RailItem; onSelect: (item: RailItem) => void }) {
  const Item = (item: Item) => (
    <Button
      variant="rail"
      size="rail"
      aria-current={props.active === item.id ? "page" : undefined}
      onClick={() => props.onSelect(item.id)}
      data-testid={`rail-${item.id}`}
    >
      <item.icon />
      {item.label}
    </Button>
  );
  return (
    <nav
      aria-label="Main"
      class="flex w-(--rail-w) shrink-0 flex-col items-center gap-1 border-r border-sidebar-border bg-sidebar py-3"
    >
      <For each={ITEMS}>{(item) => Item(item)}</For>
      <div class="mt-auto">{Item(SETTINGS)}</div>
    </nav>
  );
}
