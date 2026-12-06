import { createRavelryPersonalAuthHeader } from './ravelryCredentials';

const RAVELRY_API_URL = 'https://api.ravelry.com';

export async function callRavelry<T>(
  path: string,
  init: RequestInit = {},
): Promise<T> {
  const response = await fetch(`${RAVELRY_API_URL}${path}`, {
    ...init,
    headers: { ...createRavelryPersonalAuthHeader(), ...init.headers },
  });
  if (!response.ok) {
    throw new Error(
      `Ravelry ${path} failed with ${response.status}: ${await response.text()}`,
    );
  }
  return (await response.json()) as T;
}
