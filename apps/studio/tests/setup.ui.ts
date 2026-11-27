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

// ui-sdk's development warnings (a missing name, a misnested part) fail the test instead of only logging.
Reflect.set(globalThis, "__UI_SDK_STRICT__", true);

// jsdom lays nothing out and has no popover API, top layer or Web Animations, which ui-sdk's popups,
// sliders and lists use. These are ui-sdk's documented stubs, assigned rather than `??=` because
// jsdom has some of them without the parts that matter. Placement and dismissal are e2e's to check.
HTMLElement.prototype.showPopover = function () {};
HTMLElement.prototype.hidePopover = function () {};
Element.prototype.getAnimations = () => [];
Element.prototype.scrollIntoView = function () {};
Element.prototype.checkVisibility = () => true;
document.elementFromPoint = () => null;
document.elementsFromPoint = () => [];
globalThis.ResizeObserver ??= class ResizeObserver {
  observe() {}
  unobserve() {}
  disconnect() {}
};
document.head.append(
  Object.assign(document.createElement("style"), { textContent: "[popover] { display: block !important }" }),
);
