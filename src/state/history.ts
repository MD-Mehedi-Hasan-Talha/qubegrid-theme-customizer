export interface History<T> {
  past: T[];
  present: T;
  future: T[];
  /** The last coalescable edit, used to merge rapid keystrokes into one entry. */
  lastEdit: { key: string; at: number } | null;
}

/**
 * Optional metadata on an edit. Edits with the same `coalesceKey` that arrive within
 * the coalescing window merge into one history entry. `at` is passed in (not read from
 * the clock) so the reducer stays pure.
 */
export interface HistoryMeta {
  coalesceKey: string;
  at: number;
}

export type HistoryControlAction<T> =
  | { type: "history/undo" }
  | { type: "history/redo" }
  | { type: "history/reset"; present: T };

export type HistoryAction<A, T> =
  (A & { meta?: HistoryMeta }) | HistoryControlAction<T>;

export interface HistoryOptions {
  /** Maximum number of undo steps kept. */
  limit?: number;
  /** Edits to the same key within this many milliseconds merge into one step. */
  coalesceMs?: number;
}

export const DEFAULT_HISTORY_LIMIT = 100;
export const DEFAULT_COALESCE_MS = 600;

export function createHistory<T>(present: T): History<T> {
  return { past: [], present, future: [], lastEdit: null };
}

function isControlAction<T>(action: {
  type: string;
}): action is HistoryControlAction<T> {
  return (
    action.type === "history/undo" ||
    action.type === "history/redo" ||
    action.type === "history/reset"
  );
}

/** Wraps a reducer so its state gains undo/redo with capped, coalesced history. */
export function withHistory<T, A extends { type: string }>(
  reducer: (state: T, action: A) => T,
  {
    limit = DEFAULT_HISTORY_LIMIT,
    coalesceMs = DEFAULT_COALESCE_MS,
  }: HistoryOptions = {},
) {
  return function historyReducer(
    state: History<T>,
    action: HistoryAction<A, T>,
  ): History<T> {
    if (isControlAction<T>(action)) {
      switch (action.type) {
        case "history/undo": {
          const previous = state.past.at(-1);
          if (state.past.length === 0) return state;
          return {
            past: state.past.slice(0, -1),
            present: previous as T,
            future: [state.present, ...state.future],
            lastEdit: null,
          };
        }
        case "history/redo": {
          const [next, ...rest] = state.future;
          if (state.future.length === 0) return state;
          return {
            past: [...state.past, state.present],
            present: next as T,
            future: rest,
            lastEdit: null,
          };
        }
        case "history/reset":
          return createHistory(action.present);
      }
    }

    const { meta } = action;
    const present = reducer(state.present, action);
    if (present === state.present) return state;

    const lastEdit = meta ? { key: meta.coalesceKey, at: meta.at } : null;
    const merges =
      meta !== undefined &&
      state.lastEdit !== null &&
      state.lastEdit.key === meta.coalesceKey &&
      meta.at - state.lastEdit.at <= coalesceMs;

    if (merges) {
      // The state before this burst of typing is already in `past`.
      return { past: state.past, present, future: [], lastEdit };
    }

    const past = [...state.past, state.present];
    return {
      past: past.length > limit ? past.slice(past.length - limit) : past,
      present,
      future: [],
      lastEdit,
    };
  };
}
