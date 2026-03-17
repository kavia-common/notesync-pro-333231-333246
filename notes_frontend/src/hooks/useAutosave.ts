"use client";

/**
 * useAutosave — Debounced autosave hook for note editing.
 *
 * Flow: AutosaveFlow
 * Entrypoint: useAutosave hook
 *
 * Contract:
 * - Input: saveFn (async function to persist), delay (ms), dependencies
 * - Output: { isSaving, lastSaved, error }
 * - Side effects: Calls saveFn after debounce period when dependencies change
 *
 * Invariants:
 * - saveFn is not called on initial mount
 * - Only the latest debounced call executes (previous timers are cleared)
 * - isSaving is true only while the async saveFn is executing
 */

import { useState, useEffect, useRef, useCallback } from "react";

interface AutosaveState {
  isSaving: boolean;
  lastSaved: Date | null;
  error: string | null;
}

// PUBLIC_INTERFACE
/**
 * Custom hook that auto-saves data after a debounce delay.
 *
 * @param saveFn - Async function that performs the save
 * @param delay - Debounce delay in milliseconds (default: 1500)
 * @param deps - Dependencies that trigger autosave when changed
 * @param enabled - Whether autosave is active (default: true)
 * @returns { isSaving, lastSaved, error }
 */
export function useAutosave(
  saveFn: () => Promise<void>,
  delay: number = 1500,
  deps: unknown[],
  enabled: boolean = true
): AutosaveState {
  const [isSaving, setIsSaving] = useState(false);
  const [lastSaved, setLastSaved] = useState<Date | null>(null);
  const [error, setError] = useState<string | null>(null);
  const isFirstRender = useRef(true);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const saveFnRef = useRef(saveFn);

  // Keep saveFn ref up to date without re-triggering effects
  saveFnRef.current = saveFn;

  const depsKey = JSON.stringify(deps);

  const executeSave = useCallback(async () => {
    setIsSaving(true);
    setError(null);
    try {
      await saveFnRef.current();
      setLastSaved(new Date());
    } catch (err: unknown) {
      const message =
        err && typeof err === "object" && "detail" in err
          ? (err as { detail: string }).detail
          : "Autosave failed";
      setError(message);
      console.error("[AutosaveFlow] Save failed:", message);
    } finally {
      setIsSaving(false);
    }
  }, []);

  useEffect(() => {
    // Skip the very first render to avoid saving initial state
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }

    if (!enabled) return;

    // Clear previous timer
    if (timerRef.current) {
      clearTimeout(timerRef.current);
    }

    timerRef.current = setTimeout(() => {
      executeSave();
    }, delay);

    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    };
  }, [depsKey, delay, enabled, executeSave]);

  return { isSaving, lastSaved, error };
}
