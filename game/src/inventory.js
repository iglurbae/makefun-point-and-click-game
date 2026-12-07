// The inventory strip: what Wren carries, in order, and which item is in hand.
// Items are ids from config.js ITEMS; the strip draws them, this file only keeps them.

import { START_INVENTORY } from './config.js';

export function createInventory() {
  const items = [...START_INVENTORY];
  let selected = null;

  return {
    list() { return items; },
    has(id) { return items.indexOf(id) !== -1; },
    add(id) {
      if (!this.has(id)) items.push(id);
    },
    remove(id) {
      const at = items.indexOf(id);
      if (at !== -1) items.splice(at, 1);
      if (selected === id) selected = null;
    },
    get selected() { return selected; },
    select(id) { selected = this.has(id) ? id : null; },
    deselect() { selected = null; },
    toggle(id) { selected = selected === id ? null : (this.has(id) ? id : null); },
    count() { return items.length; },
  };
}
