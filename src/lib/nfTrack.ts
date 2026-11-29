import { track as base, type EventName } from "@/lib/track";

/** Home 2027 analytics events (look_save, season_switch, …) go through the same local event log as the legacy ones. */
export function track(name: string, props: Record<string, string | number | boolean | undefined> = {}) {
  base(name as EventName, props);
}
