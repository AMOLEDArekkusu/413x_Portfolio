"use client";

import { useSyncExternalStore } from "react";

// Module-level store so every mounted consumer (desktop MenuBar,
// mobile MobileControlCenter) observes the same dark/light value —
// MenuBar stays mounted (just CSS-hidden) on mobile, so this isn't optional.
let _dark = false;
let _initialised = false;
const _listeners = new Set<() => void>();

function ensureInit() {
  if (_initialised) return;
  _initialised = true;
  // Only apply dark if the user has explicitly chosen dark before.
  // Never auto-apply based on OS preference.
  _dark = localStorage.getItem("theme") === "dark";
  document.documentElement.classList.toggle("dark", _dark);
}

function subscribe(onStoreChange: () => void) {
  _listeners.add(onStoreChange);
  return () => _listeners.delete(onStoreChange);
}

function getSnapshot() {
  ensureInit();
  return _dark;
}

function getServerSnapshot() {
  return false;
}

function setTheme(next: boolean) {
  _dark = next;
  document.documentElement.classList.toggle("dark", next);
  localStorage.setItem("theme", next ? "dark" : "light");
  _listeners.forEach((fn) => fn());
}

export function useTheme() {
  const dark = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  return { dark, toggle: () => setTheme(!_dark) };
}
