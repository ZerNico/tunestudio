import type { ChangeDetails } from "@ui-sdk/core";
import { Input as InputPrimitive, type InputValueChangeReason } from "@ui-sdk/solid/input";
import { cva, type VariantProps } from "class-variance-authority";
import { createSignal, flush, omit, type ComponentProps } from "solid-js";

import { cn, stateClass } from "~/lib/utils";

/** shadcn/ui Input: dark field well, lime focus border. */
export const inputVariants = cva(
  "w-full min-w-0 rounded-lg border border-input bg-field text-foreground transition-colors outline-none placeholder:text-muted-foreground hover:border-slate-36 focus:border-lime-59 disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive motion-reduce:transition-none",
  {
    variants: {
      size: {
        default: "h-7 px-2 py-[5px] text-[11px]",
        lg: "h-9 px-2.5 text-[12px]",
        bare: "h-auto border-0 bg-transparent p-0 hover:border-0 focus:border-0",
        /** Typed in place over the editor (a syllable, a line's lyrics), sized by its caller. */
        inline:
          "h-auto rounded-[3px] border-ring px-1 font-sans text-[12px] transition-none hover:border-ring focus:border-ring",
      },
    },
    defaultVariants: { size: "default" },
  },
);

type InputEvent<E extends Event> = E & { currentTarget: HTMLInputElement; target: Element };

/** The text props `createDraft` takes over: the stored value, live changes, and the commit. */
export interface DraftProps {
  /** The stored value. Typing edits a draft of it; the draft follows it whenever it changes. */
  value?: string;
  /** Every change to the draft: typing, the clear button, an agent. */
  onValueChange?: (value: string, details: ChangeDetails<InputValueChangeReason>) => void;
  /**
   * Keeps the text: Enter or leaving the field after changing it, or an agent setting it. Afterwards the field shows
   * `value` again, so text the caller refused or tidied goes back to what is stored.
   */
  onCommit?: (text: string) => void;
  onKeyDown?: (event: InputEvent<KeyboardEvent>) => void;
  onBlur?: (event: InputEvent<FocusEvent>) => void;
}

/**
 * A text field's draft of a stored value, for ui-sdk's controlled Input: typing changes the draft, and `onCommit`
 * keeps it the way a native `change` would (Enter, or blur after an edit). An agent's change has no keys or blur,
 * so it commits at once.
 */
export function createDraft(props: DraftProps) {
  const [draft, setDraft] = createSignal(() => props.value ?? "");
  const commit = (text: string) => {
    if (!props.onCommit || text === (props.value ?? "")) return;
    props.onCommit(text);
    // The caller's edit applies first, then the field shows what was stored.
    flush();
    setDraft(props.value ?? "");
    flush();
  };
  return {
    value: draft,
    onValueChange: (text: string, details: ChangeDetails<InputValueChangeReason>) => {
      props.onValueChange?.(text, details);
      setDraft(text);
      // After ui-sdk has written the agent's text, or it would overwrite the stored value shown.
      if (details.source === "agent") void Promise.resolve(text).then(commit);
    },
    onKeyDown: (event: InputEvent<KeyboardEvent>) => {
      if (event.key === "Enter" && !event.isComposing) commit(event.currentTarget.value);
      props.onKeyDown?.(event);
    },
    onBlur: (event: InputEvent<FocusEvent>) => {
      // A field taken away (its dialog closed on Esc) keeps nothing, as a native `change` wouldn't.
      if (event.currentTarget.isConnected) commit(event.currentTarget.value);
      props.onBlur?.(event);
    },
  };
}

export type InputProps = Omit<
  ComponentProps<typeof InputPrimitive>,
  "size" | "value" | "defaultValue" | "onValueChange" | "onKeyDown" | "onBlur"
> &
  DraftProps &
  VariantProps<typeof inputVariants>;

/**
 * A ui-sdk Input in the studio's well. `value` is what is stored: follow typing with `onValueChange`, or keep the
 * text when it is done with `onCommit` (Enter, leaving the field, or an agent's change).
 */
export function Input(props: InputProps) {
  const rest = omit(props, "class", "size", "value", "onValueChange", "onCommit", "onKeyDown", "onBlur");
  const draft = createDraft(props);
  return (
    <InputPrimitive
      class={(state) => cn(inputVariants({ size: props.size }), stateClass(props.class, state))}
      {...rest}
      value={draft.value()}
      onValueChange={draft.onValueChange}
      onKeyDown={draft.onKeyDown}
      onBlur={draft.onBlur}
    />
  );
}
