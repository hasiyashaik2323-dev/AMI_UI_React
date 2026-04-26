// utils/selectUtils.js

/**
 * Returns the valid ID if found in the list, otherwise undefined.
 * Prevents dropdowns from displaying raw IDs during async resolution.
 */
export const getSafeValue = (list, id) =>
  Array.isArray(list) && list.some(item => item.ID === id) ? id : undefined;
