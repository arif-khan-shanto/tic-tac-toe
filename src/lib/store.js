import { INITIAL_STATE, reduce, restoreState } from "./state.js";

// A tiny external store, so the game survives a page refresh. It is read with
// useSyncExternalStore, which renders INITIAL_STATE on the server.

const STORAGE_KEY = "tic-tac-toe";

const listeners = new Set();
let state = null;

function load() {
  try {
    return restoreState(JSON.parse(localStorage.getItem(STORAGE_KEY)));
  } catch {
    return INITIAL_STATE; // Storage blocked or unreadable.
  }
}

function save() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Storage blocked or full: the game still works, it just isn't saved.
  }
}

export function getState() {
  state ??= load();
  return state;
}

export function getServerState() {
  return INITIAL_STATE;
}

export function subscribe(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function dispatch(action) {
  const next = reduce(getState(), action);
  if (next !== state) {
    state = next;
    save();
    listeners.forEach((listener) => listener());
  }
  return state;
}
