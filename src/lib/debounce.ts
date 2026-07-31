export interface Debounced<Args extends unknown[]> {
  (...args: Args): void;
  /** Drops any pending call — use when the caller tears down before it fires. */
  cancel: () => void;
}

/** Trailing debounce: delays `fn` until `ms` has passed with no new calls. */
export function debounce<Args extends unknown[]>(
  fn: (...args: Args) => void,
  ms: number,
): Debounced<Args> {
  let timer: ReturnType<typeof setTimeout> | null = null;

  const debounced = (...args: Args) => {
    if (timer) clearTimeout(timer);
    timer = setTimeout(() => {
      timer = null;
      fn(...args);
    }, ms);
  };

  return Object.assign(debounced, {
    cancel: () => {
      if (timer) clearTimeout(timer);
      timer = null;
    },
  });
}
