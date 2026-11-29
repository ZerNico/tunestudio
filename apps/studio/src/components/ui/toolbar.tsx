import type { JSX } from "@solidjs/web";
import { isFocusFromKeyboard } from "@ui-sdk/core";
import {
  ToolbarButton as ToolbarButtonPrimitive,
  Toolbar as ToolbarPrimitive,
  ToolbarSeparator as ToolbarSeparatorPrimitive,
} from "@ui-sdk/solid/toolbar";
import type { VariantProps } from "class-variance-authority";
import { createContext, createSignal, omit, Show, useContext, type ComponentProps } from "solid-js";

import { cn, stateClass } from "~/lib/utils";

import { Button, type buttonVariants } from "./button";

const InToolbar = createContext(false);

const ROVING_KEYS = new Set(["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Home", "End"]);

export type ToolbarProps = Omit<ComponentProps<typeof ToolbarPrimitive>, "children"> & {
  children?: JSX.Element;
  /**
   * After a click on one of its items, leave the arrow keys, Home and End to the page (the editor nudges notes with
   * them) and mark the toolbar `data-pointer-focus`; tabbing in gives them back to the toolbar.
   */
  pageKeysAfterClick?: boolean;
};

/** A ui-sdk Toolbar: one tab stop, arrow keys between its buttons, toggle groups and select triggers. */
export function Toolbar(props: ToolbarProps) {
  const [pointerFocus, setPointerFocus] = createSignal(false);
  const rest = omit(props, "class", "children", "pageKeysAfterClick");
  const keysToPage = () => props.pageKeysAfterClick === true && pointerFocus();
  return (
    <ToolbarPrimitive
      class={(state) => cn("flex items-center gap-1", stateClass(props.class, state))}
      data-pointer-focus={keysToPage() ? "" : undefined}
      onFocusIn={() => setPointerFocus(!isFocusFromKeyboard())}
      onKeyDown={(event: KeyboardEvent) => {
        // Skips the toolbar's own focus move; the event still reaches the page's listeners.
        if (keysToPage() && ROVING_KEYS.has(event.key)) event.preventDefault();
      }}
      {...rest}
    >
      <InToolbar value={true}>{props.children}</InToolbar>
    </ToolbarPrimitive>
  );
}

export type ToolbarButtonProps = Omit<
  ComponentProps<typeof ToolbarButtonPrimitive>,
  "class" | "style" | "children" | "type"
> &
  VariantProps<typeof buttonVariants> & { class?: string; children?: JSX.Element };

/**
 * A toolbar item drawn as our `Button` (or as what `render` returns, like a `SelectTrigger`). Outside a `Toolbar` it is
 * a plain `Button`, so shared controls like `IconButton` work in both places.
 */
export function ToolbarButton(props: ToolbarButtonProps) {
  const inToolbar = useContext(InToolbar);
  const rest = omit(props, "class", "variant", "size", "render");
  return (
    <Show
      when={inToolbar}
      fallback={<Button {...rest} class={props.class} variant={props.variant} size={props.size} />}
    >
      <ToolbarButtonPrimitive
        {...rest}
        render={
          props.render ??
          ((itemProps) => <Button {...itemProps} class={props.class} variant={props.variant} size={props.size} />)
        }
      />
    </Show>
  );
}

/** A vertical line between sets of toolbar items. */
export function ToolbarSeparator(props: ComponentProps<typeof ToolbarSeparatorPrimitive>) {
  const rest = omit(props, "class");
  return (
    <ToolbarSeparatorPrimitive
      class={(state) => cn("mx-1 h-4 w-px shrink-0 bg-bar-border", stateClass(props.class, state))}
      {...rest}
    />
  );
}
