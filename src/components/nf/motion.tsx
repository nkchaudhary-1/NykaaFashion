"use client";

/** Light haptic tick on supported phones (no-op elsewhere). Home 2027 keeps motion to what carries meaning; this is the only shared helper. */
export const tick = (pattern: number | number[] = 10) => {
  try { navigator.vibrate?.(pattern); } catch { /* unsupported */ }
};
