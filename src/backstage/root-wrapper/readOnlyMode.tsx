import { createContext, useContext } from 'react';

export interface ReadOnlyMode {
  readOnly: boolean;
  setReadOnly(readOnly: boolean): void;
}

export const ReadOnlyModeContext = createContext<ReadOnlyMode>({
  readOnly: false,
  setReadOnly: () => {},
});

/** Available in every plugin of an app that installs the read-only mode module. */
export function useReadOnlyMode(): ReadOnlyMode {
  return useContext(ReadOnlyModeContext);
}
