import { useEffect, useRef } from "react";

type AfterPress = Readonly<{ run: (task: () => void) => void; cancel: () => void }>;

// Runs a task at once or, while the mouse or the finger is pressing, after the click. If the
// page moved in between, the button would no longer be under the pointer and miss the click.
export function useAfterPress(): AfterPress {
  const isPressing = useRef(false);
  const pendingTask = useRef<(() => void) | undefined>(undefined);

  useEffect(() => {
    function press(): void {
      isPressing.current = true;
    }
    function release(): void {
      isPressing.current = false;
      // The click event comes right after the release.
      setTimeout(() => {
        if (isPressing.current) return;
        const task = pendingTask.current;
        pendingTask.current = undefined;
        task?.();
      });
    }

    // Touch screens also send the mouse events, just before they move the focus.
    const controller = new AbortController();
    const options = { capture: true, signal: controller.signal };
    window.addEventListener("mousedown", press, options);
    for (const type of ["mouseup", "dragend", "contextmenu"]) {
      window.addEventListener(type, release, options);
    }
    return () => controller.abort();
  }, []);

  return {
    run(task) {
      if (isPressing.current) pendingTask.current = task;
      else task();
    },
    cancel() {
      pendingTask.current = undefined;
    },
  };
}
