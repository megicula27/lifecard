import { useSyncExternalStore } from "react";

const subscribe = () => () => {};

/** Today's date as YYYY-MM-DD in the browser; undefined during server rendering. */
export function useToday(): string | undefined {
  return useSyncExternalStore(
    subscribe,
    () => new Date().toISOString().slice(0, 10),
    () => undefined,
  );
}
