import {
  FieldDescription as FieldDescriptionPrimitive,
  FieldError as FieldErrorPrimitive,
  FieldLabel as FieldLabelPrimitive,
  Field as FieldPrimitive,
} from "@ui-sdk/solid/field";
import { omit, type ComponentProps } from "solid-js";

import { cn, stateClass } from "~/lib/utils";

/**
 * ui-sdk Field: connects the `Input`, `Textarea` or `Select` inside it to its `FieldLabel` (above it),
 * `FieldDescription` and `FieldError`. `invalid` shows a problem the app found.
 */
export function Field(props: ComponentProps<typeof FieldPrimitive>) {
  const rest = omit(props, "class");
  return <FieldPrimitive class={(state) => cn("flex flex-col gap-1.5", stateClass(props.class, state))} {...rest} />;
}

/** A field's caption, above its control. */
export function FieldLabel(props: ComponentProps<typeof FieldLabelPrimitive>) {
  const rest = omit(props, "class");
  return (
    <FieldLabelPrimitive
      class={(state) => cn("text-[10px] leading-none text-sage-68", stateClass(props.class, state))}
      {...rest}
    />
  );
}

/** A hint below a field's control, read out with it. */
export function FieldDescription(props: ComponentProps<typeof FieldDescriptionPrimitive>) {
  const rest = omit(props, "class");
  return (
    <FieldDescriptionPrimitive
      class={(state) => cn("m-0 text-[10.5px] text-popover-muted", stateClass(props.class, state))}
      {...rest}
    />
  );
}

/** What's wrong with a field's value, read out with its control while the field is invalid. */
export function FieldError(props: ComponentProps<typeof FieldErrorPrimitive>) {
  const rest = omit(props, "class");
  return (
    <FieldErrorPrimitive
      class={(state) => cn("m-0 text-[11px] text-destructive", stateClass(props.class, state))}
      {...rest}
    />
  );
}
