/**
 * Class strings shared by the DropdownMenu, ContextMenu and Select popups (shadcn base-nova, studio density).
 * ui-sdk keeps the browser's popover border, padding and background on menu and select content, so the popup
 * class sets its own. It fades and scales in from `--transform-origin`, sliding in from the side it opens on,
 * between ui-sdk's `data-starting-style` and `data-ending-style`.
 */
export const menuPopupClass =
  "max-h-(--available-height) min-w-[184px] origin-(--transform-origin) overflow-x-hidden overflow-y-auto rounded-lg border border-popover-border bg-popover p-1 text-[11px] text-popover-foreground shadow-[0_12px_40px_#000a] outline-none scrollbar-thin transition-[opacity,scale,translate] duration-100 data-ending-style:scale-95 data-ending-style:opacity-0 data-starting-style:scale-95 data-starting-style:opacity-0 data-[side=bottom]:data-starting-style:-translate-y-2 data-[side=left]:data-starting-style:translate-x-2 data-[side=right]:data-starting-style:-translate-x-2 data-[side=top]:data-starting-style:translate-y-2 motion-reduce:transition-none";
const itemBase =
  "relative flex cursor-default items-center gap-2 rounded-md px-2 py-[6px] outline-hidden select-none data-disabled:pointer-events-none data-disabled:opacity-40 data-highlighted:bg-sage-23 data-highlighted:text-white [&_svg]:pointer-events-none [&_svg]:shrink-0";
export const menuItemClass = `group/menu-item ${itemBase} data-destructive:text-destructive data-destructive:data-highlighted:bg-stone-19 [&_svg]:text-lime-70 [&_svg:not([class*='size-'])]:size-3.5 data-destructive:[&_svg]:text-destructive`;
/** Checkbox and radio items: the tick sits by the name, so rows without one keep no column free for it. */
export const menuCheckItemClass = `group/menu-item ${itemBase}`;
export const menuIndicatorClass = "flex text-primary [&_svg]:size-3";
export const menuLabelClass = "px-2 py-1 text-[9px] font-[650] tracking-[1.2px] text-popover-muted uppercase";
export const menuSeparatorClass = "-mx-1 my-1 h-px bg-popover-line";
/** Keys at the item's end, after its tick too. */
export const menuShortcutClass =
  "order-last ml-auto pl-4 font-mono text-[9px] tracking-wide text-popover-muted group-data-highlighted/menu-item:text-primary-text";
