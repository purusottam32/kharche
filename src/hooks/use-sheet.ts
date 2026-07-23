import { useState } from 'react';

export interface SheetController {
  /** Pass as the sheet's React key — bumps per open so form state mounts fresh. */
  key: number;
  visible: boolean;
  open: () => void;
  close: () => void;
}

/**
 * Controls an entry sheet. Remounting via `key` resets form state on every
 * open without effect-driven resets (and keeps the close animation intact).
 */
export function useSheet(): SheetController {
  const [key, setKey] = useState(0);
  const [visible, setVisible] = useState(false);

  return {
    key,
    visible,
    open: () => {
      setKey((k) => k + 1);
      setVisible(true);
    },
    close: () => setVisible(false),
  };
}
