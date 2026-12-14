import { describe, expect, it } from "vitest";
import { createHistory, withHistory } from "@/state/history";

type CounterAction = { type: "set"; value: number };
const counter = (state: number, action: CounterAction) => action.value;
const reducer = withHistory(counter, { limit: 3, coalesceMs: 600 });

const set = (value: number, meta?: { coalesceKey: string; at: number }) =>
  meta
    ? { type: "set" as const, value, meta }
    : { type: "set" as const, value };

describe("withHistory", () => {
  it("records edits and undoes/redoes them", () => {
    let h = createHistory(0);
    h = reducer(h, set(1));
    h = reducer(h, set(2));
    expect(h.past).toEqual([0, 1]);

    h = reducer(h, { type: "history/undo" });
    expect(h.present).toBe(1);
    expect(h.future).toEqual([2]);

    h = reducer(h, { type: "history/redo" });
    expect(h.present).toBe(2);
    expect(h.future).toEqual([]);
  });

  it("clears the future on a new edit", () => {
    let h = createHistory(0);
    h = reducer(h, set(1));
    h = reducer(h, { type: "history/undo" });
    h = reducer(h, set(5));
    expect(h.future).toEqual([]);
    expect(h.past).toEqual([0]);
  });

  it("does nothing when undo or redo has nothing to do", () => {
    const h = createHistory(0);
    expect(reducer(h, { type: "history/undo" })).toBe(h);
    expect(reducer(h, { type: "history/redo" })).toBe(h);
  });

  it("does not record an edit that leaves the state unchanged", () => {
    const h = createHistory(0);
    expect(reducer(h, set(0))).toBe(h);
  });

  it("merges edits to the same key within the window", () => {
    let h = createHistory(0);
    h = reducer(h, set(1, { coalesceKey: "hero.heading", at: 1000 }));
    h = reducer(h, set(2, { coalesceKey: "hero.heading", at: 1400 }));
    h = reducer(h, set(3, { coalesceKey: "hero.heading", at: 1900 }));
    expect(h.present).toBe(3);
    expect(h.past).toEqual([0]);

    h = reducer(h, { type: "history/undo" });
    expect(h.present).toBe(0);
  });

  it("starts a new entry after the window or on another key", () => {
    let h = createHistory(0);
    h = reducer(h, set(1, { coalesceKey: "a", at: 1000 }));
    h = reducer(h, set(2, { coalesceKey: "a", at: 1700 }));
    h = reducer(h, set(3, { coalesceKey: "b", at: 1800 }));
    expect(h.past).toEqual([0, 1, 2]);
  });

  it("does not merge across an undo", () => {
    let h = createHistory(0);
    h = reducer(h, set(1, { coalesceKey: "a", at: 1000 }));
    h = reducer(h, { type: "history/undo" });
    h = reducer(h, set(2, { coalesceKey: "a", at: 1100 }));
    expect(h.past).toEqual([0]);
    expect(h.present).toBe(2);
  });

  it("caps the past at the limit", () => {
    let h = createHistory(0);
    for (let i = 1; i <= 5; i++) h = reducer(h, set(i));
    expect(h.past).toEqual([2, 3, 4]);
  });

  it("resets to a new present", () => {
    let h = createHistory(0);
    h = reducer(h, set(1));
    h = reducer(h, { type: "history/reset", present: 9 });
    expect(h).toEqual(createHistory(9));
  });
});
