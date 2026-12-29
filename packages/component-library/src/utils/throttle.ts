/**
 * Calls the function at most once per time frame. The last call is never lost: when it comes
 * within the time frame, it runs at the end of it.
 */
export function throttle<T extends (...args: any[]) => void>(
  func: T,
  timeFrame: number,
): (...args: Parameters<T>) => void {
  let lastTime = 0;
  let timeout: ReturnType<typeof setTimeout> | undefined;

  return function (this: any, ...args: Parameters<T>) {
    const run = () => {
      lastTime = Date.now();
      func.apply(this, args);
    };
    const remainingTime = lastTime + timeFrame - Date.now();

    clearTimeout(timeout);

    if (remainingTime <= 0) {
      run();
    } else {
      timeout = setTimeout(run, remainingTime);
    }
  };
}
