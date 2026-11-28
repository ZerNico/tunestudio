import type { JSX } from "@solidjs/web";
import { InputClear, InputGroup as InputGroupPrimitive, Input as InputPrimitive } from "@ui-sdk/solid/input";
import { cva, type VariantProps } from "class-variance-authority";
import { omit, type ComponentProps } from "solid-js";
import XIcon from "~icons/lucide/x";

import { cn, stateClass } from "~/lib/utils";

import { buttonVariants } from "./button";
import { createDraft, type DraftProps } from "./input";

/**
 * ui-sdk InputGroup in the field well: an input with addons (icons, hints, a clear button) on either side. A press on
 * an addon's text or icon focuses the input; the well takes the input's focus ring and invalid state.
 */
export const inputGroupVariants = cva(
  "group/input-group relative flex w-full min-w-0 items-center rounded-lg border border-input bg-field text-foreground transition-colors hover:border-slate-36 has-[input:focus-visible]:border-lime-59 has-[input:focus-visible]:shadow-[0_0_0_3px_#b5e7771a] has-[input[aria-invalid=true]]:border-destructive data-disabled:opacity-50 motion-reduce:transition-none",
  {
    variants: {
      size: {
        default: "h-7 text-[11px]",
        lg: "h-9 text-[12px]",
      },
    },
    defaultVariants: { size: "default" },
  },
);

export type InputGroupProps = ComponentProps<typeof InputGroupPrimitive> & VariantProps<typeof inputGroupVariants>;

/** The well around an `InputGroupInput` and its `InputGroupAddon`s. */
export function InputGroup(props: InputGroupProps) {
  const rest = omit(props, "class", "size");
  return (
    <InputGroupPrimitive
      class={(state) => cn(inputGroupVariants({ size: props.size }), stateClass(props.class, state))}
      {...rest}
    />
  );
}

/**
 * The group's ui-sdk Input, holding its value like `Input`: follow typing with `onValueChange` (typing, the clear
 * button, an agent) or keep the text when it is done with `onCommit`.
 */
export function InputGroupInput(
  props: Omit<
    ComponentProps<typeof InputPrimitive>,
    "value" | "defaultValue" | "onValueChange" | "onKeyDown" | "onBlur"
  > &
    DraftProps,
) {
  const rest = omit(props, "class", "value", "onValueChange", "onCommit", "onKeyDown", "onBlur");
  const draft = createDraft(props);
  return (
    <InputPrimitive
      class={(state) =>
        cn(
          // Search fields get their own clear button (`InputGroupClear`), so Chromium's is hidden.
          "h-full w-full min-w-0 flex-1 border-0 bg-transparent px-2.5 text-inherit outline-none placeholder:text-muted-foreground data-disabled:cursor-not-allowed [&::-webkit-search-cancel-button]:appearance-none",
          stateClass(props.class, state),
        )
      }
      {...rest}
      value={draft.value()}
      onValueChange={draft.onValueChange}
      onKeyDown={draft.onKeyDown}
      onBlur={draft.onBlur}
    />
  );
}

/** Icons, hints or buttons beside the input, at the `start` or `end` of the well. */
export function InputGroupAddon(props: JSX.HTMLAttributes<HTMLDivElement> & { align?: "start" | "end" }) {
  const rest = omit(props, "class", "align");
  return (
    <div
      data-slot="input-group-addon"
      data-align={props.align ?? "start"}
      class={cn(
        "flex shrink-0 items-center gap-1.5 text-sage-63 select-none data-[align=end]:pr-1 data-[align=start]:pl-2.5 [&>svg:not([class*='size-'])]:size-3.5",
        props.class as string,
      )}
      {...rest}
    />
  );
}

/**
 * ui-sdk's clear button, shown while the input has text: it empties it and focuses it. Put it in an end addon and name
 * it with `aria-label`.
 */
export function InputGroupClear(props: ComponentProps<typeof InputClear>) {
  const rest = omit(props, "class");
  return (
    <InputClear
      class={(state) => cn(buttonVariants({ variant: "ghost", size: "icon-xs" }), stateClass(props.class, state))}
      {...rest}
    >
      <XIcon />
    </InputClear>
  );
}
