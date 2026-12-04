import { parseRoute } from './routes';
import { useLocationHash } from './useLocationHash';

export function useRoute() {
  return parseRoute(useLocationHash());
}
