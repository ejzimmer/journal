import { useSyncExternalStore } from 'react';

function subscribeToHashChange(onChange: () => void) {
  window.addEventListener('hashchange', onChange);
  return () => window.removeEventListener('hashchange', onChange);
}

function readLocationHash() {
  return window.location.hash;
}

export function useLocationHash() {
  return useSyncExternalStore(subscribeToHashChange, readLocationHash);
}
