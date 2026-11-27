import "@testing-library/jest-dom/vitest";
import { cleanup } from "@solidjs/testing-library";
import { afterEach } from "vitest";

// Without `globals: true`, the testing library can't register its own auto-cleanup, so
// renders would leak into the next test's queries.
afterEach(cleanup);

// jsdom has no PointerEvent, but ui-sdk dispatches and listens for them. MouseEvent is
// shape-compatible for everything the components read.
if (typeof globalThis.PointerEvent === "undefined") {
  globalThis.PointerEvent = class PointerEvent extends MouseEvent {} as never;
}

// jsdom lays nothing out and has no ResizeObserver; ui-sdk's popups and sliders observe sizes.
if (typeof globalThis.ResizeObserver === "undefined") {
  globalThis.ResizeObserver = class ResizeObserver {
    observe() {}
    unobserve() {}
    disconnect() {}
  };
}

// jsdom has no popover API, top layer or Web Animations; ui-sdk's popups use all three. These stubs
// (from ui-sdk's testing docs) let popups render and be queried, without native popup behaviour.
HTMLElement.prototype.showPopover ??= function () {};
HTMLElement.prototype.hidePopover ??= function () {};
Element.prototype.getAnimations ??= () => [];
document.head.append(
  Object.assign(document.createElement("style"), { textContent: "[popover] { display: block !important }" }),
);
