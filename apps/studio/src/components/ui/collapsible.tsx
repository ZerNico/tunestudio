import {
  Collapsible as CollapsiblePrimitive,
  CollapsiblePanel,
  CollapsibleTrigger as CollapsibleTriggerPrimitive,
} from "@ui-sdk/solid/collapsible";
import type { ComponentProps } from "solid-js";

/** shadcn/ui Collapsible on ui-sdk. Style open state with `data-open` / `data-closed` (also on the trigger). */
export function Collapsible(props: ComponentProps<typeof CollapsiblePrimitive>) {
  return <CollapsiblePrimitive {...props} />;
}
/** The button that shows and hides the panel. */
export function CollapsibleTrigger(props: ComponentProps<typeof CollapsibleTriggerPrimitive>) {
  return <CollapsibleTriggerPrimitive {...props} />;
}
/** The content that shows while open (ui-sdk's CollapsiblePanel). */
export function CollapsibleContent(props: ComponentProps<typeof CollapsiblePanel>) {
  return <CollapsiblePanel {...props} />;
}
