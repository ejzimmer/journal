type Listener = () => void;

let isUpdateReady = false;
const listeners = new Set<Listener>();

export function markUpdateReady() {
  isUpdateReady = true;
  listeners.forEach((listener) => listener());
}

export function getIsUpdateReady() {
  return isUpdateReady;
}

export function subscribe(listener: Listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}
