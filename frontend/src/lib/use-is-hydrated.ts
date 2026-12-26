import { useSyncExternalStore } from "react";

const subscribeToNothing = () => () => undefined;

// False in the HTML of the server, which is all there is without JavaScript.
export function useIsHydrated(): boolean {
  return useSyncExternalStore(subscribeToNothing, () => true, () => false);
}
