import type { JSX } from "@solidjs/web";
import { cva, type VariantProps } from "class-variance-authority";
import { omit } from "solid-js";

import { cn } from "~/lib/utils";

/**
 * shadcn/ui Input: dark field well, lime focus border. A native `<input>`, not ui-sdk's `Input`: given `value`, ui-sdk
 * keeps the field on it and puts back anything typed that `onValueChange` didn't take, and `defaultValue` stops
 * following the value once the field is edited. The editor binds `value` one way and commits on `change` (song
 * details, timing, names), which needs a native input's uncontrolled typing.
 */
export const inputVariants = cva(
  "w-full min-w-0 rounded-lg border border-input bg-field text-foreground transition-colors outline-none placeholder:text-muted-foreground hover:border-slate-36 focus:border-lime-59 disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive motion-reduce:transition-none",
  {
    variants: {
      size: {
        default: "h-7 px-2 py-[5px] text-[11px]",
        lg: "h-9 px-2.5 text-[12px]",
        bare: "h-auto border-0 bg-transparent p-0 hover:border-0 focus:border-0",
      },
    },
    defaultVariants: { size: "default" },
  },
);

export type InputProps = Omit<JSX.InputHTMLAttributes<HTMLInputElement>, "size"> & VariantProps<typeof inputVariants>;

/** A text field in the studio's well; `value` is one-way, so read the typed text in `onInput` or `onChange`. */
export function Input(props: InputProps) {
  const rest = omit(props, "class", "size");
  return <input data-slot="input" class={cn(inputVariants({ size: props.size }), props.class as string)} {...rest} />;
}
