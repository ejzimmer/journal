type Named = { name: string };

const compareNames = (first: Named, second: Named) =>
  first.name.localeCompare(second.name, undefined, { sensitivity: 'base' });

export function sortByName<T extends Named>(items: T[]) {
  return [...items].sort(compareNames);
}
