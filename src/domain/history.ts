export const HISTORY_LIMIT = 100;

/** Edits with the same key within this window become one undo step, such as a slider drag. */
export const HISTORY_MERGE_WINDOW_MS = 800;

export interface History<T> {
  past: readonly T[];
  present: T;
  future: readonly T[];
  lastEdit: { key: string; at: number } | null;
}

export function createHistory<T>(present: T): History<T> {
  return { past: [], present, future: [], lastEdit: null };
}

export function recordEdit<T>(
  history: History<T>,
  next: T,
  edit: { key: string; at: number },
): History<T> {
  if (next === history.present) {
    return history;
  }
  const continuesLastEdit =
    history.lastEdit !== null &&
    history.lastEdit.key === edit.key &&
    edit.at - history.lastEdit.at <= HISTORY_MERGE_WINDOW_MS;
  const past = continuesLastEdit
    ? history.past
    : [...history.past, history.present].slice(-HISTORY_LIMIT);
  return { past, present: next, future: [], lastEdit: edit };
}

export function undo<T>(history: History<T>): History<T> {
  const previous = history.past.at(-1);
  if (previous === undefined) {
    return history;
  }
  return {
    past: history.past.slice(0, -1),
    present: previous,
    future: [history.present, ...history.future],
    lastEdit: null,
  };
}

export function redo<T>(history: History<T>): History<T> {
  const next = history.future[0];
  if (next === undefined) {
    return history;
  }
  return {
    past: [...history.past, history.present],
    present: next,
    future: history.future.slice(1),
    lastEdit: null,
  };
}

/** Changes every step alike, for properties that undo must not touch, such as a name. */
export function mapHistory<T>(history: History<T>, change: (step: T) => T): History<T> {
  return {
    ...history,
    past: history.past.map(change),
    present: change(history.present),
    future: history.future.map(change),
  };
}
