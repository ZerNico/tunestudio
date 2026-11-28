import { createAgent, registerTools } from "@ui-sdk/solid/agent";

import { askToConfirm } from "~/components/ui/alert-dialog";

/**
 * The renderer's one ui-sdk agent bridge: `snapshot`, `query` and `act` over the page's ui-sdk components. Created on
 * import, so it hears components as they're made. A step on something marked `data-agent-confirm` waits for the
 * person to agree in the confirm dialog (`ConfirmHost` must be on the page); the rest run.
 */
export const agent = createAgent({
  allow: (step, { signal }) =>
    step.confirm
      ? askToConfirm(
          {
            title: "Let the agent do this?",
            description: step.confirm,
            confirmLabel: "Allow",
            cancelLabel: "Don't allow",
          },
          { signal },
        )
      : true,
});

let unregister: (() => void) | undefined;

/**
 * Offers the bridge's tools to the browser's own agent (WebMCP; nothing happens without `document.modelContext`).
 * Their steps pass through the bridge's `allow` first, so the person is asked there, once. Returns the undo.
 */
export function startAgent() {
  unregister ??= registerTools(agent, { allow: () => true });
  return () => {
    unregister?.();
    unregister = undefined;
  };
}
