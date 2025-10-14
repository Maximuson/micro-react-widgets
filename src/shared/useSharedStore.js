import { useSelector } from '@xstate/store/react';

export function useSharedStore(selector) {
  const store = window.sharedStore;
  if (!store) throw new Error('Shared store is not initialized');
  return useSelector(store, selector);
}
